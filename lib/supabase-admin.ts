/**
 * lib/supabase-admin.ts
 *
 * サービスロールキーを使うサーバーサイド専用クライアント。
 * Route Handler（app/api/*）からのみ import すること。
 * クライアントコンポーネント・page.tsx からは絶対に使用しないこと。
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  // ビルド時ではなく実行時に評価されるため、Route Handler呼び出しまで遅延される
  console.warn(
    '[supabase-admin] SUPABASE_SERVICE_ROLE_KEY が未設定です。' +
    '/.env.local に追加してください。'
  );
}

/** RLS をバイパスするサーバーサイド専用クライアント */
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey ?? '', {
  auth: { persistSession: false },
});

// =============================================
// game_results 型定義
// =============================================

export type GameStatus = 'scheduled' | 'in_progress' | 'final' | 'postponed' | 'cancelled';

export interface GameResult {
  game_id: string;
  home_score: number | null;
  visitor_score: number | null;
  status: GameStatus;
  current_inning: number | null;
  is_top_inning: boolean | null;
  detail_url: string | null;
  fetched_at: string;
  updated_at: string;
}

/** game_results テーブルへの upsert */
export async function upsertGameResults(results: Omit<GameResult, 'fetched_at' | 'updated_at'>[]) {
  const { error } = await supabaseAdmin
    .from('game_results')
    .upsert(results, { onConflict: 'game_id' });

  if (error) throw new Error(`game_results upsert エラー: ${error.message}`);
}

/** 指定した game_id リストの結果を一括取得 */
export async function fetchGameResultsByIds(gameIds: string[]): Promise<GameResult[]> {
  if (gameIds.length === 0) return [];

  const { data, error } = await supabaseAdmin
    .from('game_results')
    .select('*')
    .in('game_id', gameIds);

  if (error) throw new Error(`game_results 取得エラー: ${error.message}`);
  return (data ?? []) as GameResult[];
}
