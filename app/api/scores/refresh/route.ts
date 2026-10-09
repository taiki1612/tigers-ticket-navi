/**
 * app/api/scores/refresh/route.ts
 *
 * POST /api/scores/refresh
 *   → NPBサイトをスクレイピングして game_results テーブルを更新する
 *
 * 保護エンドポイント: リクエストヘッダー "x-refresh-secret" の値が
 * 環境変数 REFRESH_SECRET と一致する場合のみ実行。
 *
 * リクエストボディ（任意・省略するとサーバー現在日時の年月を使用）:
 * {
 *   "year": 2026,       // 省略時: new Date().getFullYear() (現在の年)
 *   "month": 10,        // 省略時: new Date().getMonth() + 1 (現在の月)
 *   "includeToday": true   // 当日速報も取得するか（省略時: true）
 * }
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { upsertGameResults, type GameResult } from '@/lib/supabase-admin';
import { scrapeNPBMonth, scrapeNPBToday, type ScrapedResult } from '@/lib/scraper';

export const runtime = 'nodejs';
// スクレイピングに時間がかかる場合があるため、タイムアウトを延長
export const maxDuration = 30;

const REFRESH_SECRET = process.env.REFRESH_SECRET;
const CRON_SECRET    = process.env.CRON_SECRET;

/**
 * 認証チェック
 * - 手動実行（管理者ボタン / PowerShell）: ヘッダー "x-refresh-secret" = REFRESH_SECRET
 * - Vercel Cron（定期実行）: ヘッダー "Authorization: Bearer <CRON_SECRET>"
 */
function isAuthorized(request: NextRequest): boolean {
  const secret = request.headers.get('x-refresh-secret');
  if (REFRESH_SECRET && secret === REFRESH_SECRET) return true;

  const auth = request.headers.get('authorization');
  if (CRON_SECRET && auth === `Bearer ${CRON_SECRET}`) return true;

  return false;
}

/** Vercel Cron は GET で呼び出すため、POST と同じ処理に委譲する */
export async function GET(request: NextRequest) {
  return POST(request);
}

export async function POST(request: NextRequest) {
  // ─── 認証チェック ────────────────────────────────────────────
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: '認証エラー: パスワード（シークレット）が不正です' },
      { status: 401 }
    );
  }

  // ─── パラメータ解析 ───────────────────────────────────────────
  let body: { year?: number; month?: number; includeToday?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    // ボディなしでも許容
  }

  const now = new Date();
  const year         = body.year  ?? now.getFullYear();
  const month        = body.month ?? now.getMonth() + 1;
  const includeToday = body.includeToday ?? true;

  // ─── スクレイピング実行 ───────────────────────────────────────
  const logs: string[] = [];
  let scraped: ScrapedResult[] = [];

  const monthPad  = String(month).padStart(2, '0');
  const targetUrl = `https://npb.jp/games/${year}/schedule_${monthPad}_detail.html`;
  logs.push(`対象URL: ${targetUrl}`);
  console.log(`\n[refresh] ========== スクレイピング開始 ==========`);
  console.log(`[refresh] 対象: ${year}年${month}月  URL: ${targetUrl}`);

  try {
    logs.push(`[${new Date().toISOString()}] ${year}年${month}月の月別スケジュール取得開始`);
    const monthResults = await scrapeNPBMonth(year, month);
    scraped.push(...monthResults);
    logs.push(`月別: ${monthResults.length}件取得`);
    console.log(`[refresh] スクレイピング件数: ${monthResults.length}件`);
    monthResults.forEach((r, i) => {
      console.log(
        `[refresh]   [${String(i + 1).padStart(2)}] ${r.date}` +
        `  home=${r.homeTeamId.padEnd(3)}(${r.homeScore ?? '-'})` +
        `  visitor=${r.visitorTeamId.padEnd(3)}(${r.visitorScore ?? '-'})` +
        `  status=${r.status}  url=${r.sourceUrl}`
      );
    });
  } catch (e) {
    logs.push(`月別スケジュール取得エラー: ${String(e)}`);
    console.error(`[refresh] スクレイピングエラー:`, e);
  }

  // 当日速報（リクエスト日 = 現在の月と一致する場合のみ）
  if (includeToday && year === now.getFullYear() && month === now.getMonth() + 1) {
    try {
      logs.push(`当日速報 (${now.getFullYear()}/${now.getMonth()+1}/${now.getDate()}) 取得開始`);
      const todayResults = await scrapeNPBToday(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate()
      );
      // 当日データを月別データにマージ（当日データを優先）
      const todayDates = new Set(todayResults.map((r) => r.date));
      scraped = [
        ...scraped.filter((r) => !todayDates.has(r.date)),
        ...todayResults,
      ];
      logs.push(`当日速報: ${todayResults.length}件取得`);
      console.log(`[refresh] 当日速報: ${todayResults.length}件`);
    } catch (e) {
      logs.push(`当日速報取得エラー: ${String(e)}`);
      console.error(`[refresh] 当日速報エラー:`, e);
    }
  }

  if (scraped.length === 0) {
    console.log(`[refresh] スクレイピング結果0件 → 終了`);
    return NextResponse.json({
      updated: 0,
      logs,
      message: 'スクレイピング結果が0件でした。NPBサイトの構造変更の可能性があります。',
    });
  }

  // ─── DB の games テーブルと照合してマッチング ─────────────────
  // monthPad はスクレイピング処理で既に定義済み
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear  = month === 12 ? year + 1 : year;
  const dateFrom  = `${year}-${monthPad}-01`;
  const dateTo    = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  console.log(`[refresh] DBから試合取得: ${dateFrom} ～ ${dateTo}`);

  const { data: dbGames, error: dbError } = await supabase
    .from('games')
    .select('id, game_date, home_team_id, visitor_team_id')
    .gte('game_date', dateFrom)
    .lt('game_date', dateTo);

  if (dbError) {
    return NextResponse.json(
      { error: `DB照合エラー: ${dbError.message}`, logs },
      { status: 500 }
    );
  }

  console.log(`[refresh] DB games件数: ${dbGames?.length ?? 0}件`);

  // ─── スクレイプ結果をDBのgame_idに紐付け ─────────────────────
  const toUpsert: Omit<GameResult, 'fetched_at' | 'updated_at'>[] = [];

  for (const scraped_result of scraped) {
    // 同日・同ホームチーム・同ビジターチームの試合を探す
    const matched = (dbGames ?? []).find(
      (g: { id: string; game_date: string; home_team_id: string; visitor_team_id: string }) =>
        g.game_date        === scraped_result.date &&
        g.home_team_id     === scraped_result.homeTeamId &&
        g.visitor_team_id  === scraped_result.visitorTeamId
    );

    if (!matched) {
      const msg =
        `⚠ マッチなし: ${scraped_result.date} ` +
        `home=${scraped_result.homeTeamId} vs visitor=${scraped_result.visitorTeamId}`;
      logs.push(msg);
      console.warn(`[refresh] ${msg}`);
      continue;
    }

    const entry = {
      game_id:        matched.id,
      home_score:     scraped_result.homeScore,
      visitor_score:  scraped_result.visitorScore,
      status:         scraped_result.status,
      current_inning: scraped_result.currentInning ?? null,
      is_top_inning:  scraped_result.isTopInning ?? null,
      detail_url:     scraped_result.sourceUrl,
    };
    toUpsert.push(entry);
    console.log(
      `[refresh] ✅ マッチ: ${matched.id}  home_score=${entry.home_score}  ` +
      `visitor_score=${entry.visitor_score}  status=${entry.status}`
    );
  }

  // ─── DB への upsert ──────────────────────────────────────────
  if (toUpsert.length > 0) {
    try {
      await upsertGameResults(toUpsert);
      const msg = `✅ ${toUpsert.length}件を game_results にupsertしました`;
      logs.push(msg);
      console.log(`[refresh] ${msg}`);
    } catch (e) {
      return NextResponse.json(
        { error: `DB upsert エラー: ${String(e)}`, logs },
        { status: 500 }
      );
    }
  } else {
    logs.push('⚠ upsert対象が0件でした（全てマッチなし）');
    console.warn('[refresh] upsert対象0件');
  }

  console.log(`[refresh] ========== 処理完了 ==========\n`);

  return NextResponse.json({
    updated: toUpsert.length,
    scraped: scraped.length,
    logs,
  });
}
