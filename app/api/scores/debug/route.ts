/**
 * app/api/scores/debug/route.ts
 *
 * GET /api/scores/debug
 *   → DBの試合データとスコアデータの状態を年別に診断して返す
 *   → 開発・デバッグ用のエンドポイント（本番では削除推奨）
 */

import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function GET() {
  const now = new Date();

  // ── games テーブルの年別件数 ──────────────────────────────
  const { data: gameYears } = await supabase
    .from('games')
    .select('game_date')
    .order('game_date');

  const yearStats: Record<string, { games: number; results: number }> = {};
  for (const g of gameYears ?? []) {
    const year = g.game_date.slice(0, 4);
    if (!yearStats[year]) yearStats[year] = { games: 0, results: 0 };
    yearStats[year].games++;
  }

  // ── game_results テーブルの年別件数 ──────────────────────
  const { data: resultRows } = await supabase
    .from('game_results')
    .select('game_id, status');

  // game_id から年を抽出（例: T-2026-0401-001 → 2026）
  for (const r of resultRows ?? []) {
    const match = r.game_id.match(/(\d{4})/);
    if (match) {
      const year = match[1];
      if (!yearStats[year]) yearStats[year] = { games: 0, results: 0 };
      yearStats[year].results++;
    }
  }

  // ── 今月・今年のデータ存在チェック ───────────────────────
  const thisYear  = now.getFullYear();
  const thisMonth = now.getMonth() + 1;
  const monthPad  = String(thisMonth).padStart(2, '0');
  const dateFrom  = `${thisYear}-${monthPad}-01`;
  const dateTo    = thisMonth === 12
    ? `${thisYear + 1}-01-01`
    : `${thisYear}-${String(thisMonth + 1).padStart(2, '0')}-01`;

  const { data: thisMonthGames, count: thisMonthCount } = await supabase
    .from('games')
    .select('id', { count: 'exact' })
    .gte('game_date', dateFrom)
    .lt('game_date', dateTo);

  const { count: thisMonthResults } = await supabase
    .from('game_results')
    .select('game_id', { count: 'exact' })
    .in('game_id', (thisMonthGames ?? []).map((g: { id: string }) => g.id));

  return NextResponse.json({
    serverTime: now.toISOString(),
    currentYear: thisYear,
    currentMonth: thisMonth,
    summary: {
      thisMonth: {
        label: `${thisYear}年${thisMonth}月`,
        games: thisMonthCount ?? 0,
        results: thisMonthResults ?? 0,
        hasData: (thisMonthCount ?? 0) > 0,
        status:
          (thisMonthCount ?? 0) === 0
            ? '❌ games テーブルに今月のデータなし → schedule_2026.sql を実行してください'
            : (thisMonthResults ?? 0) === 0
              ? '⚠️ 日程あり・スコアなし → POST /api/scores/refresh を実行してください'
              : '✅ 正常（日程・スコアともにあり）',
      },
    },
    yearBreakdown: yearStats,
  });
}
