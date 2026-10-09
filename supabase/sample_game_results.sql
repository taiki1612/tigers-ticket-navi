-- ============================================================
-- game_results 動的サンプル投入 SQL（冪等・汎用版）
-- ※ games テーブルに存在するIDだけを使うため外部キーエラーなし
-- ※ 何度実行しても安全（TRUNCATE → INSERT）
--
-- 使い方:
--   Supabase SQL Editor にこのファイルの内容を貼り付けて実行
--   → 全試合に擬似スコアが入り、アプリに勝敗・スコアが表示されます
-- ============================================================

-- 前提チェック
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM games LIMIT 1) THEN
    RAISE EXCEPTION '❌ games テーブルが空です。先に supabase/schema.sql を実行してください。';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'game_results') THEN
    RAISE EXCEPTION '❌ game_results テーブルが存在しません。先に supabase/add_game_results.sql を実行してください。';
  END IF;
  RAISE NOTICE '✅ 前提チェック通過。game_results を投入します（%件の試合）。',
    (SELECT COUNT(*) FROM games);
END $$;

-- 既存データをリセット
TRUNCATE game_results;

-- ============================================================
-- 全試合に試合結果を挿入（games テーブルの実際のIDを使用）
-- ============================================================
INSERT INTO game_results (game_id, home_score, visitor_score, status)
SELECT
  g.id,
  -- ホームスコア（野球らしい 0〜9 点分布）
  CASE
    WHEN seq % 11 = 0 THEN draw_score          -- 約9% が引き分け
    WHEN seq % 4  = 0 THEN (floor(random() * 3))::int           -- 低得点（0-2）
    WHEN seq % 5  = 0 THEN (floor(random() * 4) + 5)::int       -- 高得点（5-8）
    ELSE (floor(random() * 4) + 2)::int                          -- 中得点（2-5）
  END AS home_score,
  CASE
    WHEN seq % 11 = 0 THEN draw_score          -- 引き分け（同スコア）
    WHEN seq % 4  = 0 THEN (floor(random() * 4) + 2)::int
    WHEN seq % 5  = 0 THEN (floor(random() * 3))::int
    ELSE (floor(random() * 3))::int
  END AS visitor_score,
  'final' AS status
FROM (
  SELECT
    id,
    game_date,
    row_number() OVER (ORDER BY game_date, game_time) AS seq,
    -- 引き分けスコアを事前計算（1〜3点）
    (floor(random() * 3) + 1)::int AS draw_score
  FROM games
) g
ON CONFLICT (game_id) DO UPDATE
  SET home_score    = EXCLUDED.home_score,
      visitor_score = EXCLUDED.visitor_score,
      status        = EXCLUDED.status,
      updated_at    = NOW();

-- ============================================================
-- 結果確認（阪神視点の勝敗サマリー）
-- ============================================================
WITH results AS (
  SELECT
    gr.game_id,
    g.game_date,
    ht.short_name                           AS home_team,
    gr.home_score,
    gr.visitor_score,
    vt.short_name                           AS visitor_team,
    CASE g.home_team_id WHEN 'T' THEN '🏠HOME' ELSE '✈AWAY' END AS home_away,
    CASE
      WHEN g.home_team_id = 'T' AND gr.home_score > gr.visitor_score THEN '○ 勝利'
      WHEN g.home_team_id = 'T' AND gr.home_score < gr.visitor_score THEN '● 敗戦'
      WHEN g.visitor_team_id = 'T' AND gr.visitor_score > gr.home_score THEN '○ 勝利'
      WHEN g.visitor_team_id = 'T' AND gr.visitor_score < gr.home_score THEN '● 敗戦'
      ELSE '△ 引分'
    END AS tigers_result
  FROM game_results gr
  JOIN games  g  ON g.id  = gr.game_id
  JOIN teams  ht ON ht.id = g.home_team_id
  JOIN teams  vt ON vt.id = g.visitor_team_id
)
SELECT
  (SELECT COUNT(*) FROM results WHERE tigers_result = '○ 勝利') AS 勝利,
  (SELECT COUNT(*) FROM results WHERE tigers_result = '● 敗戦') AS 敗戦,
  (SELECT COUNT(*) FROM results WHERE tigers_result = '△ 引分') AS 引分,
  (SELECT COUNT(*) FROM results)                                  AS 合計試合数;
