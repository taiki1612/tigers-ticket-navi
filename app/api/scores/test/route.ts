/**
 * app/api/scores/test/route.ts
 *
 * GET /api/scores/test?year=2026&month=10
 *
 * スクレイピングを「試し実行」して結果をそのまま返す診断エンドポイント。
 * DBへの保存は行わない。console.log でも詳細を出力する。
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { scrapeNPBMonth } from '@/lib/scraper';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const now   = new Date();
  const year  = parseInt(searchParams.get('year')  ?? String(now.getFullYear()), 10);
  const month = parseInt(searchParams.get('month') ?? String(now.getMonth() + 1), 10);

  const monthPad = String(month).padStart(2, '0');
  const targetUrl = `https://npb.jp/games/${year}/schedule_${monthPad}_detail.html`;

  console.log(`\n[test] ========== スクレイピングテスト開始 ==========`);
  console.log(`[test] 対象年月: ${year}年${month}月`);
  console.log(`[test] 対象URL:  ${targetUrl}`);

  // ── スクレイピング実行 ───────────────────────────────────────
  let scraped: Awaited<ReturnType<typeof scrapeNPBMonth>> = [];
  let scrapeError: string | null = null;

  try {
    scraped = await scrapeNPBMonth(year, month);
    console.log(`[test] スクレイピング件数: ${scraped.length}件`);
    scraped.forEach((r, i) => {
      console.log(
        `[test]   [${i + 1}] ${r.date}  home=${r.homeTeamId}(${r.homeScore ?? '?'}) ` +
        `vs visitor=${r.visitorTeamId}(${r.visitorScore ?? '?'})  status=${r.status}`
      );
    });
  } catch (e) {
    scrapeError = String(e);
    console.error(`[test] スクレイピングエラー:`, e);
  }

  // ── DBの games テーブルとのマッチング確認 ────────────────────
  const dateFrom = `${year}-${monthPad}-01`;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear  = month === 12 ? year + 1 : year;
  const dateTo    = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  const { data: dbGames } = await supabase
    .from('games')
    .select('id, game_date, home_team_id, visitor_team_id')
    .gte('game_date', dateFrom)
    .lt('game_date', dateTo);

  console.log(`\n[test] DBの試合件数（${year}/${month}月）: ${dbGames?.length ?? 0}件`);
  (dbGames ?? []).forEach((g) => {
    console.log(`[test]   DB: ${g.game_date}  home=${g.home_team_id}  visitor=${g.visitor_team_id}  id=${g.id}`);
  });

  // ── マッチング結果 ───────────────────────────────────────────
  const matchResults = scraped.map((r) => {
    const matched = (dbGames ?? []).find(
      (g) =>
        g.game_date      === r.date &&
        g.home_team_id   === r.homeTeamId &&
        g.visitor_team_id === r.visitorTeamId
    );
    const result = {
      scraped_date:          r.date,
      scraped_home:          r.homeTeamId,
      scraped_visitor:       r.visitorTeamId,
      scraped_home_score:    r.homeScore,
      scraped_visitor_score: r.visitorScore,
      scraped_status:        r.status,
      matched_game_id:       matched?.id ?? null,
      match_ok:              !!matched,
    };
    console.log(
      `[test] マッチ: ${r.date} ${r.homeTeamId} vs ${r.visitorTeamId} → ` +
      (matched ? `✅ ${matched.id}` : '❌ マッチなし')
    );
    return result;
  });

  // ── 現在DBに入っているスコアとの比較 ────────────────────────
  const { data: currentResults } = await supabase
    .from('game_results')
    .select('game_id, home_score, visitor_score, status, updated_at')
    .in('game_id', (dbGames ?? []).map((g) => g.id));

  console.log(`\n[test] 現在のgame_results件数: ${currentResults?.length ?? 0}件`);
  (currentResults ?? []).forEach((r) => {
    console.log(`[test]   DB result: ${r.game_id}  home=${r.home_score}  visitor=${r.visitor_score}  status=${r.status}`);
  });

  console.log(`[test] ========== テスト終了 ==========\n`);

  return NextResponse.json({
    meta: {
      year,
      month,
      targetUrl,
      scrapeError,
    },
    summary: {
      scraped_count:    scraped.length,
      db_games_count:   dbGames?.length ?? 0,
      matched_count:    matchResults.filter((r) => r.match_ok).length,
      unmatched_count:  matchResults.filter((r) => !r.match_ok).length,
      current_results_in_db: currentResults?.length ?? 0,
    },
    match_detail: matchResults,
    current_db_results: currentResults ?? [],
    instruction:
      matched_count_helper(matchResults.filter((r) => r.match_ok).length, scraped.length, dbGames?.length ?? 0),
  });
}

function matched_count_helper(matched: number, scraped: number, dbGames: number): string {
  if (scraped === 0) {
    return '❌ スクレイピング0件。NPBサイトの構造変更 or ネットワークエラーの可能性あり。';
  }
  if (dbGames === 0) {
    return '❌ DBの games テーブルにこの月のデータなし。schedule_2026.sql を実行してください。';
  }
  if (matched === 0) {
    return '⚠️ スクレイピングは成功したがDBとマッチしない。home_team_id/visitor_team_id の順序が違う可能性あり。';
  }
  if (matched < scraped) {
    return `⚠️ ${scraped}件中${matched}件マッチ。日程データが一部不足している可能性あり。`;
  }
  return `✅ 全${matched}件マッチ。POST /api/scores/refresh を実行するとDBに保存されます。`;
}
