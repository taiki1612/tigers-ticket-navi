-- ============================================================
-- game_results テーブル追加マイグレーション（冪等版）
-- 既に実行済みでも安全に再実行できます
-- ============================================================

-- テーブル作成（存在する場合はスキップ）
CREATE TABLE IF NOT EXISTS game_results (
  game_id          VARCHAR(30) PRIMARY KEY REFERENCES games(id) ON DELETE CASCADE,
  home_score       INT,
  visitor_score    INT,
  -- 'scheduled' | 'in_progress' | 'final' | 'postponed' | 'cancelled'
  status           VARCHAR(20) NOT NULL DEFAULT 'scheduled',
  current_inning   INT,
  is_top_inning    BOOLEAN,
  detail_url       TEXT,
  fetched_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS 有効化（既に有効でも安全）
ALTER TABLE game_results ENABLE ROW LEVEL SECURITY;

-- ポリシー作成（既存があれば一旦削除してから再作成）
DROP POLICY IF EXISTS "Allow public read for game_results" ON game_results;
CREATE POLICY "Allow public read for game_results"
  ON game_results FOR SELECT USING (true);

-- updated_at 自動更新関数（既存があれば置き換え）
CREATE OR REPLACE FUNCTION update_game_results_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- トリガー（既存があれば削除して再作成）
DROP TRIGGER IF EXISTS game_results_updated_at ON game_results;
CREATE TRIGGER game_results_updated_at
  BEFORE UPDATE ON game_results
  FOR EACH ROW EXECUTE FUNCTION update_game_results_updated_at();
