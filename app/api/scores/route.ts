/**
 * app/api/scores/route.ts
 *
 * GET /api/scores?year=2025&month=9
 *   → game_results テーブルから指定月のスコアデータを返す
 *
 * 公開エンドポイント（読み取り専用）
 *
 * 【エラー方針】
 *  - game_results テーブル未作成 → 200 + results:[] + warning を返す
 *  - games テーブル接続失敗    → 500（Supabase 設定ミス）
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { GameResult } from '@/lib/supabase-admin';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const year  = Number(searchParams.get('year')  ?? new Date().getFullYear());
  const month = Number(searchParams.get('month') ?? new Date().getMonth() + 1);

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    return NextResponse.json(
      { error: 'year・month パラメータが不正です' },
      { status: 400 }
    );
  }

  // 対象月の game_date 範囲
  const monthPad = String(month).padStart(2, '0');
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear  = month === 12 ? year + 1 : year;
  const dateFrom  = `${year}-${monthPad}-01`;
  const dateTo    = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  // ── その月の game_id 一覧を取得 ──────────────────────────────
  const { data: gameRows, error: gameError } = await supabase
    .from('games')
    .select('id')
    .gte('game_date', dateFrom)
    .lt('game_date', dateTo);

  if (gameError) {
    // games テーブルへの接続失敗は設定ミスなので 500
    console.error('[api/scores] games テーブル取得エラー:', gameError);
    return NextResponse.json(
      {
        error: `games テーブル取得エラー: ${gameError.message}`,
        hint: 'NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を .env.local で確認してください。',
      },
      { status: 500 }
    );
  }

  const gameIds = (gameRows ?? []).map((g: { id: string }) => g.id);
  if (gameIds.length === 0) {
    return NextResponse.json({ results: [] });
  }

  // ── game_results テーブルから一括取得 ─────────────────────────
  const { data: results, error: resultError } = await supabase
    .from('game_results')
    .select('*')
    .in('game_id', gameIds);

  if (resultError) {
    // テーブル未作成・権限エラーの場合は 200 + 空配列 + warning で返す
    // （フロントエンドがクラッシュしないよう graceful degradation）
    const isTableMissing =
      resultError.code === '42P01' || // undefined_table
      resultError.message?.includes('does not exist') ||
      resultError.message?.includes('relation') ||
      resultError.message?.includes('game_results');

    console.warn('[api/scores] game_results 取得エラー:', resultError.code, resultError.message);

    return NextResponse.json(
      {
        results: [],
        warning: isTableMissing
          ? 'game_results テーブルが未作成です。supabase/add_game_results.sql を Supabase SQL Editor で実行してください。'
          : `スコアデータ取得エラー: ${resultError.message}`,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  const typedResults = (results ?? []) as GameResult[];

  // 管理者更新・定期更新の直後に最新スコアが確実に表示されるよう、
  // ブラウザにはキャッシュさせない（データ量が小さいため負荷は問題にならない）
  return NextResponse.json(
    { results: typedResults },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
