/**
 * lib/scraper.ts
 *
 * NPB公式サイト (npb.jp) の月別スケジュールページをスクレイピングして
 * 試合結果・速報スコアを取得するサーバーサイドモジュール。
 *
 * ── 対象URL ──────────────────────────────────────────────────
 *   月別日程: https://npb.jp/games/{year}/schedule_{MM}_detail.html
 *   当日速報: https://npb.jp/scores/{year}/
 *
 * ── 実際のHTML構造（2026年版・確認済み）────────────────────────
 *   <table> 内の <tbody> に各試合行が並ぶ:
 *
 *   <tr id="date1001">           ← id="date{MMDD}" で日付を特定
 *     <th rowspan="N">10/1（木）</th>  ← 最初のtrのみ。日付テキスト
 *     <td>
 *       <div class="team1">阪神</div>
 *       <a href="/scores/2026/1001/t-g-25/">  ← 試合中・終了時のみ存在
 *         <div class="score1">2</div>
 *         <div class="state">-</div>          ← 試合終了は "-"
 *         <div class="score2">2</div>
 *       </a>
 *       <div class="team2">巨人</div>
 *     </td>
 *     <td>
 *       <div class="place">甲子園</div>
 *       <div class="time">18:00</div>
 *     </td>
 *     <td><div class="pit">分：石井</div></td>
 *   </tr>
 *
 *   スコアが &nbsp; → 未来の試合（scheduled）
 *   <a>リンクなし → 未来の試合（scheduled）
 *   state が "試合終了" 等 → 試合終了（final）
 *   score が数値で state が "-" → 試合終了（final）
 *
 * ⚠️ NPBサイトのHTMLが変更された場合はセレクタの調整が必要です。
 */

import * as cheerio from 'cheerio';
import type { GameStatus } from './supabase-admin';

// ============================================================
// チーム名マッピング（NPBサイト表記 → DBのteam ID）
// ============================================================

const TEAM_ALIAS_MAP: Array<{ patterns: string[]; id: string }> = [
  { id: 'T',  patterns: ['阪神', 'タイガース'] },
  { id: 'G',  patterns: ['巨人', '読売', 'ジャイアンツ'] },
  { id: 'D',  patterns: ['中日', 'ドラゴンズ'] },
  { id: 'DB', patterns: ['ＤｅＮＡ', 'DeNA', 'ベイスターズ', 'Ｄｅ'] },
  { id: 'S',  patterns: ['ヤクルト', 'スワローズ'] },
  { id: 'C',  patterns: ['広島', 'カープ'] },
  { id: 'H',  patterns: ['ソフトバンク', 'ホークス'] },
  { id: 'L',  patterns: ['西武', 'ライオンズ'] },
  { id: 'E',  patterns: ['楽天', 'イーグルス'] },
  { id: 'F',  patterns: ['日本ハム', 'ファイターズ'] },
  { id: 'M',  patterns: ['ロッテ', 'マリーンズ'] },
  { id: 'Bu', patterns: ['オリックス', 'バファローズ'] },
];

/** テキストからチームIDを解決 */
function resolveTeamId(text: string): string | null {
  const t = text.trim();
  for (const { id, patterns } of TEAM_ALIAS_MAP) {
    if (patterns.some((p) => t.includes(p))) return id;
  }
  return null;
}

// ============================================================
// 型定義
// ============================================================

export interface ScrapedResult {
  /** "YYYY-MM-DD" */
  date: string;
  homeTeamId: string;
  visitorTeamId: string;
  homeScore: number | null;
  visitorScore: number | null;
  status: GameStatus;
  currentInning?: number;
  isTopInning?: boolean;
  sourceUrl: string;
}

// ============================================================
// メインスクレイパー（月別スケジュールページ）
// ============================================================

/**
 * NPB月別スケジュールページをスクレイピング。
 * URL例: https://npb.jp/games/2026/schedule_10_detail.html
 *
 * テーブル行（<tr id="dateMMDD">）を走査して試合情報を取得。
 */
export async function scrapeNPBMonth(
  year: number,
  month: number
): Promise<ScrapedResult[]> {
  const monthPad = String(month).padStart(2, '0');
  const url = `https://npb.jp/games/${year}/schedule_${monthPad}_detail.html`;

  const html = await fetchHtml(url);
  const $ = cheerio.load(html);
  const results: ScrapedResult[] = [];

  // 現在の日付（"date1001" → "10/01" → "YYYY-MM-01" に変換するため）
  let currentDateStr = `${year}-${monthPad}-01`;

  // #schedule_detail 内の全 <tr> を走査
  $('#schedule_detail table tbody tr').each((_, tr) => {
    const $tr = $(tr);
    const trId = $tr.attr('id') ?? ''; // 例: "date1001"

    // ── 日付の更新 ─────────────────────────────────────────────
    // id="date{MMDD}" から日付を抽出（例: "date1001" → month=10, day=01）
    const dateIdMatch = trId.match(/^date(\d{2})(\d{2})$/);
    if (dateIdMatch) {
      const trMonth = dateIdMatch[1];
      const trDay   = dateIdMatch[2];
      // 年またぎ対応（例: 3月→2月が存在しないので month 符号で判断）
      const trYear  = trMonth === '01' && month === 12 ? year + 1 : year;
      currentDateStr = `${trYear}-${trMonth}-${trDay}`;
    }

    // ── 試合情報の抽出 ─────────────────────────────────────────
    const team1Text = $tr.find('.team1').text().trim();
    const team2Text = $tr.find('.team2').text().trim();

    if (!team1Text || !team2Text) return; // 試合情報のない行はスキップ

    const homeTeamId    = resolveTeamId(team1Text);
    const visitorTeamId = resolveTeamId(team2Text);

    if (!homeTeamId || !visitorTeamId) return; // 不明球団はスキップ

    // ── スコア取得 ─────────────────────────────────────────────
    // score1/score2 の内容が "&nbsp;" または空文字 → 未来の試合
    const score1Raw = $tr.find('.score1').text().trim();
    const score2Raw = $tr.find('.score2').text().trim();
    const stateText = $tr.find('.state').text().trim();

    const hasScore =
      score1Raw !== '' &&
      score1Raw !== '\u00a0' &&  // &nbsp;
      /^\d+$/.test(score1Raw) &&
      /^\d+$/.test(score2Raw);

    const homeScore    = hasScore ? parseInt(score1Raw, 10) : null;
    const visitorScore = hasScore ? parseInt(score2Raw, 10) : null;

    // ── ステータス判定 ─────────────────────────────────────────
    // ・<a> リンクが存在する → 試合結果ページがある → 試合開始済み
    // ・スコアが数値で state が "-" → 試合終了（final）
    // ・pit テキストが "勝：" "敗：" を含む → 試合終了（final）
    // ・pit テキストが "分：" を含む → 引き分け終了（final）
    // ・score が空 → 試合前（scheduled）
    const pitText      = $tr.find('.pit').text();
    const hasResultLink = $tr.find('td a[href*="/scores/"]').length > 0;

    let status: GameStatus = 'scheduled';
    if (pitText.includes('勝：') || pitText.includes('敗：') || pitText.includes('分：')) {
      status = 'final';
    } else if (hasScore && stateText === '-') {
      status = 'final';
    } else if (hasResultLink && hasScore) {
      status = 'in_progress';
    } else if (pitText.includes('中止') || stateText.includes('中止')) {
      status = 'postponed';
    }

    // ── イニング情報（速報中のみ）──────────────────────────────
    let currentInning: number | undefined;
    let isTopInning: boolean | undefined;
    if (status === 'in_progress') {
      const inningMatch = stateText.match(/(\d+)回(表|裏)/);
      if (inningMatch) {
        currentInning = parseInt(inningMatch[1], 10);
        isTopInning   = inningMatch[2] === '表';
      }
    }

    // ── 試合URLを取得 ──────────────────────────────────────────
    const relativeUrl = $tr.find('td a[href*="/scores/"]').attr('href') ?? '';
    const sourceUrl   = relativeUrl
      ? `https://npb.jp${relativeUrl}`
      : url;

    results.push({
      date:           currentDateStr,
      homeTeamId,
      visitorTeamId,
      homeScore,
      visitorScore,
      status,
      currentInning,
      isTopInning,
      sourceUrl,
    });
  });

  return deduplicateResults(results);
}

// ============================================================
// 当日速報スクレイパー
// ============================================================

/**
 * NPB当日スコアページ（ヘッダーの速報ボックス）をスクレイピング。
 * URL例: https://npb.jp/scores/2026/
 *
 * ヘッダーの .score_box から試合中・終了スコアを取得。
 */
export async function scrapeNPBToday(
  year: number,
  month: number,
  day: number
): Promise<ScrapedResult[]> {
  const mm      = String(month).padStart(2, '0');
  const dd      = String(day).padStart(2, '0');
  const dateStr = `${year}-${mm}-${dd}`;

  // 当日速報は月別 detail ページのヘッダースコアボックスから取得
  const monthUrl = `https://npb.jp/games/${year}/schedule_${mm}_detail.html`;

  try {
    const html = await fetchHtml(monthUrl);
    const $ = cheerio.load(html);
    const results: ScrapedResult[] = [];

    // ヘッダーの .score_box（当日の速報ボックス）を解析
    // 構造: <div class="score_box">
    //         <img alt="ヤクルト" class="logo_left">
    //         <img alt="巨人"    class="logo_right">
    //         <div class="score">5-1</div>
    //         <div class="state">（神宮）試合終了</div>
    //       </div>
    $('#header_score .score_box').each((_, box) => {
      const $box = $(box);

      // 日付ボックスはスキップ
      if ($box.hasClass('date') || $box.hasClass('detail')) return;

      const leftTeamAlt  = $box.find('.logo_left').attr('alt')  ?? '';
      const rightTeamAlt = $box.find('.logo_right').attr('alt') ?? '';
      const scoreText    = $box.find('.score').text().trim();
      const stateText    = $box.find('.state').text().trim();

      const leftTeamId  = resolveTeamId(leftTeamAlt);
      const rightTeamId = resolveTeamId(rightTeamAlt);

      if (!leftTeamId || !rightTeamId) return;

      // スコアパース（例: "5-1"）
      const scoreMatch = scoreText.match(/^(\d+)-(\d+)$/);
      const hasScore   = !!scoreMatch;

      // ステータス判定
      let status: GameStatus = 'in_progress';
      if (stateText.includes('試合終了')) status = 'final';
      else if (stateText.includes('中止'))  status = 'postponed';

      // ヘッダー速報では left=ビジター, right=ホーム
      const visitorTeamId = leftTeamId;
      const homeTeamId    = rightTeamId;
      const visitorScore  = hasScore ? parseInt(scoreMatch![1], 10) : null;
      const homeScore     = hasScore ? parseInt(scoreMatch![2], 10) : null;

      // リンクから詳細URL取得
      const relUrl    = $box.find('a').attr('href') ?? '';
      const sourceUrl = relUrl ? `https://npb.jp${relUrl}` : monthUrl;

      results.push({
        date: dateStr,
        homeTeamId,
        visitorTeamId,
        homeScore,
        visitorScore,
        status,
        sourceUrl,
      });
    });

    return deduplicateResults(results);
  } catch (e) {
    console.warn(`[scraper] 当日速報取得失敗 (${dateStr}):`, e);
    return [];
  }
}

// ============================================================
// 内部ユーティリティ
// ============================================================

/** スクレイプ結果の重複除去 */
function deduplicateResults(results: ScrapedResult[]): ScrapedResult[] {
  const seen = new Set<string>();
  return results.filter((r) => {
    const key = `${r.date}_${r.homeTeamId}_${r.visitorTeamId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** HTMLをフェッチ（User-Agent設定込み） */
async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'ja-JP,ja;q=0.9,en-US;q=0.8',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${url}`);
  }

  return res.text();
}
