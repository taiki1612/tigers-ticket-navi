#!/usr/bin/env python3
"""
scripts/import_csv.py

Gemini等が出力した日本語CSV（チケット販売情報・試合日程）を読み込み、
表記ゆれを吸収してSupabase用のIDに変換し、一括登録（Upsert）するスクリプト。
標準ライブラリのみで動作するため、追加のpip installは不要です。

使い方:
  # 登録せずに変換結果だけテスト確認（ドライラン）
  python scripts/import_csv.py --sales templates/ticket_sales_template.csv --games templates/games_template.csv --dry-run

  # 本番登録（どちらか片方だけの指定も可能）
  python scripts/import_csv.py --sales templates/ticket_sales_template.csv --games templates/games_template.csv
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

# ============================================================
# マスタ変換テーブル（表記ゆれ吸収）
# ============================================================

TEAM_MAP: dict[str, str] = {
    "T": "T", "阪神": "T", "タイガース": "T", "阪神タイガース": "T",
    "G": "G", "巨人": "G", "ジャイアンツ": "G", "読売": "G", "読売ジャイアンツ": "G",
    "D": "D", "中日": "D", "ドラゴンズ": "D", "中日ドラゴンズ": "D",
    "DB": "DB", "DeNA": "DB", "横浜": "DB", "ベイスターズ": "DB", "横浜DeNA": "DB", "横浜DeNAベイスターズ": "DB",
    "S": "S", "ヤクルト": "S", "スワローズ": "S", "東京ヤクルト": "S", "東京ヤクルトスワローズ": "S",
    "C": "C", "広島": "C", "カープ": "C", "広島東洋": "C", "広島東洋カープ": "C",
    "L": "L", "西武": "L", "ライオンズ": "L", "埼玉西武": "L", "埼玉西武ライオンズ": "L",
    "H": "H", "ソフトバンク": "H", "ホークス": "H", "福岡ソフトバンク": "H", "福岡ソフトバンクホークス": "H",
    "E": "E", "楽天": "E", "イーグルス": "E", "東北楽天": "E", "東北楽天ゴールデンイーグルス": "E",
    "F": "F", "日本ハム": "F", "日ハム": "F", "ファイターズ": "F", "北海道日本ハム": "F", "北海道日本ハムファイターズ": "F",
    "M": "M", "ロッテ": "M", "マリーンズ": "M", "千葉ロッテ": "M", "千葉ロッテマリーンズ": "M",
    "Bu": "Bu", "B": "Bu", "オリックス": "Bu", "バファローズ": "Bu", "オリックス・バファローズ": "Bu",
    "TBD": "TBD", "未定": "TBD", "ファーストステージ勝者": "TBD", "ファーストS勝者": "TBD",
}

STADIUM_MAP: dict[str, str] = {
    "koshien": "koshien", "甲子園": "koshien", "阪神甲子園": "koshien", "阪神甲子園球場": "koshien",
    "kyosera": "kyosera", "京セラ": "kyosera", "京セラD": "kyosera", "京セラドーム": "kyosera", "京セラドーム大阪": "kyosera",
    "tokyo": "tokyo", "東京D": "tokyo", "東京ドーム": "tokyo",
    "jingu": "jingu", "神宮": "jingu", "神宮球場": "jingu", "明治神宮野球場": "jingu",
    "yokohama": "yokohama", "横浜": "yokohama", "ハマスタ": "yokohama", "横浜スタジアム": "yokohama",
    "mazda": "mazda", "マツダ": "mazda", "マツダスタジアム": "mazda", "広島": "mazda",
    "nagoya": "nagoya", "バンテリン": "nagoya", "バンテリンドーム": "nagoya", "バンテリンドームナゴヤ": "nagoya", "ナゴヤドーム": "nagoya",
    "zozo": "zozo", "ZOZO": "zozo", "ZOZOマリン": "zozo", "ZOZOマリンスタジアム": "zozo",
    "paypayd": "paypayd", "PayPay": "paypayd", "PayPayD": "paypayd", "ペイペイD": "paypayd", "みずほPayPay": "paypayd", "みずほPayPayドーム": "paypayd", "みずほPayPayドーム福岡": "paypayd",
    "rakuten": "rakuten", "楽天": "rakuten", "楽天M宮城": "rakuten", "楽天モバイル": "rakuten", "楽天モバイルパーク宮城": "rakuten",
    "escon": "escon", "エスコン": "escon", "エスコンF": "escon", "エスコンフィールド": "escon", "エスコンフィールドHOKKAIDO": "escon", "エスコンフィールド北海道": "escon",
    "seibu": "seibu", "ベルーナ": "seibu", "ベルーナD": "seibu", "ベルーナドーム": "seibu", "西武ドーム": "seibu",
}

# ============================================================
# ユーティリティ
# ============================================================

def load_env(env_path: Path) -> dict[str, str]:
    env: dict[str, str] = {}
    if not env_path.exists():
        return env
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def read_csv_rows(file_path: Path) -> list[dict[str, str]]:
    """UTF-8 (BOMあり/なし) または Shift-JIS (cp932) のCSVを読み込む"""
    for encoding in ("utf-8-sig", "utf-8", "cp932"):
        try:
            with file_path.open("r", encoding=encoding, newline="") as f:
                reader = csv.DictReader(f)
                rows = []
                for row in reader:
                    cleaned = {
                        (k.strip() if k else ""): (v.strip() if v else "")
                        for k, v in row.items()
                        if k is not None
                    }
                    if any(cleaned.values()):
                        rows.append(cleaned)
                return rows
        except UnicodeDecodeError:
            continue
    raise ValueError(f"文字コードを判別できませんでした: {file_path}")


def pick(row: dict[str, str], candidates: list[str]) -> str:
    """複数の候補列名から最初に見つかった値を返す（表記ゆれ吸収）"""
    for key in candidates:
        if key in row and row[key] != "":
            return row[key]
    return ""


def normalize_date(raw: str) -> str:
    """'2027-03-26' / '2027/3/26' / '2027年3月26日(金)' 等を 'YYYY-MM-DD' に変換"""
    s = raw.strip()
    m = re.match(r"^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?(?:\s*[（(][日月火水木金土祝・]+[）)])?$", s)
    if not m:
        raise ValueError(f"日付形式が不正です: '{raw}' (例: 2027-03-26)")
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    return f"{y:04d}-{mo:02d}-{d:02d}"


def normalize_time(raw: str, default: str = "18:00:00") -> str:
    """'18:00' や '9:30' を 'HH:MM:00' に変換"""
    s = raw.strip()
    if not s or s in ("未定", "TBD", "-"):
        return default
    m = re.match(r"^(\d{1,2}):(\d{2})(?::(\d{2}))?$", s)
    if not m:
        raise ValueError(f"時刻形式が不正です: '{raw}' (例: 18:00)")
    h, mi = int(m.group(1)), int(m.group(2))
    sec = int(m.group(3)) if m.group(3) else 0
    return f"{h:02d}:{mi:02d}:{sec:02d}"


TEAM_KEYWORDS: list[tuple[str, str]] = [
    ("阪神", "T"), ("タイガース", "T"),
    ("巨人", "G"), ("ジャイアンツ", "G"), ("読売", "G"),
    ("中日", "D"), ("ドラゴンズ", "D"),
    ("dena", "DB"), ("横浜", "DB"), ("ベイスターズ", "DB"),
    ("ヤクルト", "S"), ("スワローズ", "S"),
    ("広島", "C"), ("カープ", "C"),
    ("西武", "L"), ("ライオンズ", "L"),
    ("ソフトバンク", "H"), ("ホークス", "H"),
    ("楽天", "E"), ("イーグルス", "E"),
    ("日本ハム", "F"), ("日ハム", "F"), ("ファイターズ", "F"),
    ("ロッテ", "M"), ("マリーンズ", "M"),
    ("オリックス", "Bu"), ("バファローズ", "Bu"),
    ("未定", "TBD"), ("勝者", "TBD"), ("tbd", "TBD"),
]

STADIUM_KEYWORDS: list[tuple[str, str]] = [
    ("甲子園", "koshien"), ("koshien", "koshien"),
    ("京セラ", "kyosera"), ("kyocera", "kyosera"), ("kyosera", "kyosera"),
    ("東京ドーム", "tokyo"), ("東京d", "tokyo"), ("tokyo", "tokyo"),
    ("神宮", "jingu"), ("jingu", "jingu"),
    ("横浜", "yokohama"), ("ハマスタ", "yokohama"), ("yokohama", "yokohama"),
    ("マツダ", "mazda"), ("zoom", "mazda"), ("mazda", "mazda"),
    ("バンテリン", "nagoya"), ("ナゴヤドーム", "nagoya"), ("nagoya", "nagoya"),
    ("zozo", "zozo"), ("マリン", "zozo"),
    ("paypay", "paypayd"), ("ペイペイ", "paypayd"), ("福岡ドーム", "paypayd"),
    ("楽天モバイル", "rakuten"), ("楽天生命", "rakuten"), ("楽天m", "rakuten"), ("宮城球場", "rakuten"),
    ("エスコン", "escon"), ("escon", "escon"),
    ("ベルーナ", "seibu"), ("西武ドーム", "seibu"), ("belluna", "seibu"),
    # 地方球場
    ("倉敷", "kurashiki"), ("マスカット", "kurashiki"), ("kurashiki", "kurashiki"),
    ("ほっともっと", "kobe"), ("神戸", "kobe"), ("kobe", "kobe"),
    ("sgl", "amagasaki"), ("ｓｇｌ", "amagasaki"), ("尼崎", "amagasaki"), ("日鉄鋼板", "amagasaki"), ("amagasaki", "amagasaki"),
    ("沖縄", "okinawa"), ("セルラー", "okinawa"), ("那覇", "okinawa"),
    ("静岡", "shizuoka"), ("草薙", "shizuoka"),
    ("松山", "matsuyama"), ("坊っちゃん", "matsuyama"),
    ("新潟", "niigata"), ("ecoスタジアム", "niigata"),
    ("秋田", "akita"), ("こまち", "akita"),
    ("岐阜", "gifu"), ("長良川", "gifu"),
    ("富山", "toyama"), ("アルペン", "toyama"),
    ("金沢", "kanazawa"), ("石川", "kanazawa"),
    ("福島", "fukushima"), ("あづま", "fukushima"),
    ("長野", "nagano"),
    ("鹿児島", "kagoshima"), ("平和リース", "kagoshima"), ("鴨池", "kagoshima"),
    ("宮崎", "miyazaki"), ("サンマリン", "miyazaki"),
    ("北九州", "kitakyushu"),
    ("浦添", "urasoe"), ("urasoe", "urasoe"),
    ("宜野湾", "ginowan"), ("ginowan", "ginowan"),
    ("名護", "nago"), ("nago", "nago"),
    ("鳴門", "naruto"), ("オロナミン", "naruto"), ("naruto", "naruto"),
]


def _compact(s: str) -> str:
    """全角・半角スペースと中黒を除去して小文字化する"""
    return re.sub(r"[\s　・]+", "", s).lower()


def resolve_team(raw: str) -> str:
    key = raw.strip()
    if key in TEAM_MAP:
        return TEAM_MAP[key]
    low = _compact(key)
    for k, v in TEAM_MAP.items():
        if _compact(k) == low:
            return v
    for kw, v in TEAM_KEYWORDS:
        if kw in low:
            return v
    raise ValueError(f"未知の球団名です: '{raw}'")


def resolve_stadium(raw: str) -> str:
    key = raw.strip()
    if key in STADIUM_MAP:
        return STADIUM_MAP[key]
    low = _compact(key)
    for k, v in STADIUM_MAP.items():
        if _compact(k) == low:
            return v
    for kw, v in STADIUM_KEYWORDS:
        if kw in low:
            return v
    raise ValueError(f"未知の球場名です: '{raw}' (地方球場の場合は stadiums テーブルへの追加が必要です)")


def make_sale_id(date_str: str, title: str) -> str:
    """発売IDが空欄の場合に安定した一意IDを生成する"""
    ymd = date_str.replace("-", "")
    digest = hashlib.md5(title.encode("utf-8")).hexdigest()[:6]
    return f"sale_{ymd}_{digest}"


# ============================================================
# Supabase REST API クライアント（標準ライブラリのみ）
# ============================================================

class SupabaseRest:
    def __init__(self, url: str, service_key: str) -> None:
        self.base_url = url.rstrip("/") + "/rest/v1"
        self.key = service_key

    def _request(self, method: str, path: str, body: Any = None, headers: dict[str, str] | None = None) -> Any:
        req_headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
        }
        if headers:
            req_headers.update(headers)

        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(f"{self.base_url}{path}", data=data, headers=req_headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"Supabase API Error ({e.code}): {err_body}") from e

    def fetch_ticket_sales(self) -> dict[str, str]:
        """既存の ticket_sales から {title: id} のマップを取得"""
        rows = self._request("GET", "/ticket_sales?select=id,title")
        return {r["title"]: r["id"] for r in (rows or [])}

    def fetch_all_games(self) -> list[dict[str, Any]]:
        """既存の games 一覧を取得（自動紐付け判定用）"""
        rows = self._request(
            "GET",
            "/games?select=id,game_date,home_team_id,visitor_team_id,stadium_id,sale_id&order=game_date.asc",
        )
        return rows or []

    def update_game_sale_ids(self, game_ids: list[str], sale_id: str) -> None:
        """指定した試合ID群の sale_id を一括更新する"""
        if not game_ids:
            return
        # URL長制限を避けるため50件ずつバッチ更新
        for i in range(0, len(game_ids), 50):
            chunk = game_ids[i : i + 50]
            id_list = ",".join(chunk)
            self._request(
                "PATCH",
                f"/games?id=in.({id_list})",
                body={"sale_id": sale_id},
                headers={"Prefer": "return=minimal"},
            )

    def upsert(self, table: str, records: list[dict[str, Any]]) -> None:
        if not records:
            return
        # 同一リクエスト内で同じ id が重複すると PostgreSQL 21000 エラーになるため統合する
        deduped = list({r["id"]: r for r in records}.values())
        self._request(
            "POST",
            f"/{table}?on_conflict=id",
            body=deduped,
            headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
        )


# ============================================================
# メイン処理
# ============================================================

def _split_multi(raw: str) -> list[str]:
    """カンマ・読点・スラッシュ区切りの複数指定を分割する"""
    if not raw.strip():
        return []
    return [p.strip() for p in re.split(r"[,、/／]+", raw) if p.strip()]


def parse_sales(
    csv_path: Path, existing_sales: dict[str, str]
) -> tuple[list[dict[str, Any]], dict[str, str], list[dict[str, Any]]]:
    rows = read_csv_rows(csv_path)
    records_by_id: dict[str, dict[str, Any]] = {}
    title_to_id = dict(existing_sales)
    match_rules: list[dict[str, Any]] = []

    for idx, row in enumerate(rows, start=2):
        title = pick(row, ["発売タイトル(必須)", "発売タイトル", "タイトル", "title"])
        date_raw = pick(row, ["発売開始日(YYYY-MM-DD)", "発売開始日", "発売日", "sale_date"])
        time_raw = pick(row, ["発売開始時刻(HH:MM)", "発売開始時刻", "開始時刻", "時刻"])
        sale_id = pick(row, ["発売ID(任意)", "発売ID", "id"])

        # 対象試合の自動紐付け条件（すべて任意）
        from_raw = pick(row, ["対象開始日(任意)", "対象開始日(YYYY-MM-DD)", "対象開始日", "開始日", "from", "start_date"])
        to_raw = pick(row, ["対象終了日(任意)", "対象終了日(YYYY-MM-DD)", "対象終了日", "終了日", "to", "end_date"])
        home_raw = pick(row, ["対象主催球団(任意)", "対象主催球団", "対象球団", "主催球団", "ホーム球団", "home_team"])
        stadium_raw = pick(row, ["対象球場(任意)", "対象球場", "対象球場名", "球場名", "球場", "stadium"])

        if not title or not date_raw:
            raise ValueError(f"{csv_path.name} {idx}行目: 発売タイトルと発売開始日は必須です")

        try:
            date_str = normalize_date(date_raw)
            time_str = normalize_time(time_raw, default="10:00:00")
        except ValueError as e:
            raise ValueError(f"{csv_path.name} {idx}行目 (発売開始日='{date_raw}', 発売開始時刻='{time_raw}'): {e} ※列のカンマがズレていないか確認してください") from e
        if not sale_id:
            sale_id = title_to_id.get(title) or make_sale_id(date_str, title)

        records_by_id[sale_id] = {
            "id": sale_id,
            "title": title,
            "sale_date": f"{date_str}T{time_str}+09:00",
        }
        title_to_id[title] = sale_id

        # いずれかの対象条件が指定されていれば自動紐付けルールを作成
        try:
            date_from = normalize_date(from_raw) if from_raw else None
            date_to = normalize_date(to_raw) if to_raw else None
        except ValueError as e:
            raise ValueError(f"{csv_path.name} {idx}行目 (対象開始日='{from_raw}', 対象終了日='{to_raw}'): {e}") from e
        home_ids = [resolve_team(t) for t in _split_multi(home_raw)]
        stadium_ids = [resolve_stadium(s) for s in _split_multi(stadium_raw)]

        if date_from or date_to or home_ids or stadium_ids:
            match_rules.append({
                "sale_id": sale_id,
                "title": title,
                "date_from": date_from,
                "date_to": date_to,
                "home_team_ids": home_ids,
                "stadium_ids": stadium_ids,
            })

    return list(records_by_id.values()), title_to_id, match_rules


def find_matching_games(rule: dict[str, Any], games: list[dict[str, Any]]) -> list[dict[str, Any]]:
    matched: list[dict[str, Any]] = []
    for g in games:
        g_date = g["game_date"]
        if rule["date_from"] and g_date < rule["date_from"]:
            continue
        if rule["date_to"] and g_date > rule["date_to"]:
            continue
        if rule["home_team_ids"] and g["home_team_id"] not in rule["home_team_ids"]:
            continue
        if rule["stadium_ids"] and g["stadium_id"] not in rule["stadium_ids"]:
            continue
        matched.append(g)
    return matched


def parse_games(csv_path: Path, title_to_id: dict[str, str]) -> list[dict[str, Any]]:
    rows = read_csv_rows(csv_path)
    records: list[dict[str, Any]] = []
    date_counter: dict[str, int] = {}

    for idx, row in enumerate(rows, start=2):
        date_raw = pick(row, ["試合日(YYYY-MM-DD)", "試合日", "日付", "game_date"])
        time_raw = pick(row, ["開始時刻(HH:MM)", "開始時刻", "時間", "game_time"])
        home_raw = pick(row, ["ホーム球団", "ホーム", "主催", "home_team", "home_team_id"])
        visitor_raw = pick(row, ["ビジター球団", "ビジター", "相手", "visitor_team", "visitor_team_id"])
        stadium_raw = pick(row, ["球場名", "球場", "stadium", "stadium_id"])
        sale_title = pick(row, ["チケット発売タイトル", "発売タイトル", "チケット枠", "sale_title", "sale_id"])

        if not (date_raw and home_raw and visitor_raw and stadium_raw):
            raise ValueError(f"{csv_path.name} {idx}行目: 試合日・ホーム・ビジター・球場名は必須です")

        date_str = normalize_date(date_raw)
        # 開始時刻が空欄・未定の場合は 00:00:00（画面上で「未定」表示）として保存する
        time_str = normalize_time(time_raw, default="00:00:00")
        home_id = resolve_team(home_raw)
        visitor_id = resolve_team(visitor_raw)
        stadium_id = resolve_stadium(stadium_raw)

        # 試合IDの生成（T-YYYY-MMDD-001）
        seq = date_counter.get(date_str, 0) + 1
        date_counter[date_str] = seq
        mmdd = date_str[5:].replace("-", "")
        year = date_str[:4]
        game_id = f"T-{year}-{mmdd}-{seq:03d}"

        # 発売IDの解決（「無観客」を含む場合は専用の無観客枠へ自動紐付け）
        sale_id: str | None = None
        if sale_title and sale_title not in ("未定", "未発表", "-", "なし"):
            if "無観客" in sale_title:
                sale_id = title_to_id.get("無観客開催") or "sale_no_spectators"
            elif sale_title in title_to_id:
                sale_id = title_to_id[sale_title]
            elif sale_title.startswith("sale_"):
                sale_id = sale_title
            else:
                raise ValueError(
                    f"{csv_path.name} {idx}行目: チケット発売タイトル '{sale_title}' が "
                    f"ticket_sales に見つかりません。先に販売日程CSVで登録してください。"
                )

        records.append({
            "id": game_id,
            "game_date": date_str,
            "game_time": time_str,
            "home_team_id": home_id,
            "visitor_team_id": visitor_id,
            "stadium_id": stadium_id,
            "sale_id": sale_id,
        })

    return records


def main() -> int:
    parser = argparse.ArgumentParser(description="CSVからSupabaseへ試合日程・販売日程を一括登録します")
    parser.add_argument("--sales", type=Path, help="チケット販売日程CSVのパス")
    parser.add_argument("--games", type=Path, help="試合日程CSVのパス")
    parser.add_argument("--dry-run", action="store_true", help="DBには書き込まず変換結果だけを表示する")
    args = parser.parse_args()

    if not args.sales and not args.games:
        parser.print_help()
        return 1

    project_root = Path(__file__).resolve().parent.parent
    env = load_env(project_root / ".env.local")
    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL") or env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("SUPABASE_SERVICE_ROLE_KEY")

    if not url or not key:
        print("❌ .env.local に NEXT_PUBLIC_SUPABASE_URL と SUPABASE_SERVICE_ROLE_KEY が見つかりません。", file=sys.stderr)
        return 1

    db = SupabaseRest(url, key)
    existing_sales = db.fetch_ticket_sales()

    sales_records: list[dict[str, Any]] = []
    match_rules: list[dict[str, Any]] = []
    if args.sales:
        if not args.sales.exists():
            print(f"❌ ファイルが見つかりません: {args.sales}", file=sys.stderr)
            return 1
        sales_records, existing_sales, match_rules = parse_sales(args.sales, existing_sales)
        print(f"📄 販売日程CSV: {len(sales_records)}件 読み込み完了 (自動紐付けルール: {len(match_rules)}件)")

    games_records: list[dict[str, Any]] = []
    if args.games:
        if not args.games.exists():
            print(f"❌ ファイルが見つかりません: {args.games}", file=sys.stderr)
            return 1
        games_records = parse_games(args.games, existing_sales)
        print(f"⚾ 試合日程CSV: {len(games_records)}件 読み込み完了")

    if args.dry_run:
        print("\n--- [DRY-RUN] 変換結果プレビュー ---")
        if sales_records:
            print("【ticket_sales】")
            print(json.dumps(sales_records, ensure_ascii=False, indent=2))
        if games_records:
            print("【games】")
            print(json.dumps(games_records[:10], ensure_ascii=False, indent=2))
            if len(games_records) > 10:
                print(f"... 他 {len(games_records) - 10} 件")
        if match_rules:
            # 既存DBの試合＋今回追加予定の試合を合わせてプレビュー判定
            merged_by_id = {g["id"]: g for g in db.fetch_all_games()}
            for g in games_records:
                merged_by_id[g["id"]] = g
            preview_games = sorted(merged_by_id.values(), key=lambda x: x["game_date"])

            print("\n【自動紐付けプレビュー】")
            for rule in match_rules:
                matched = find_matching_games(rule, preview_games)
                print(f"  🔗 {rule['title']} → {len(matched)}試合に一致")
                for mg in matched[:5]:
                    print(f"     - {mg['game_date']} ({mg['home_team_id']} vs {mg['visitor_team_id']} @ {mg['stadium_id']})")
                if len(matched) > 5:
                    print(f"     ... 他 {len(matched) - 5} 試合")
        print("✅ ドライラン完了（DBへの書き込みは行っていません）")
        return 0

    if sales_records:
        db.upsert("ticket_sales", sales_records)
        print(f"✅ ticket_sales に {len(sales_records)}件 を登録/更新しました")

    if games_records:
        db.upsert("games", games_records)
        print(f"✅ games に {len(games_records)}件 を登録/更新しました")

    if match_rules:
        latest_games = db.fetch_all_games()
        for rule in match_rules:
            matched = find_matching_games(rule, latest_games)
            ids = [mg["id"] for mg in matched]
            if ids:
                db.update_game_sale_ids(ids, rule["sale_id"])
                print(f"🔗 「{rule['title']}」を対象の {len(ids)}試合に自動紐付けしました")
            else:
                print(f"⚠ 「{rule['title']}」に一致する試合が見つかりませんでした（条件を確認してください）")

    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as err:
        print(f"❌ エラー: {err}", file=sys.stderr)
        sys.exit(1)
