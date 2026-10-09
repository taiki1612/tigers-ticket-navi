-- ============================================================
-- 2026年10月 阪神タイガース試合日程 修正・追加SQL
-- （NPB公式サイトの実際のデータに基づいて修正）
--
-- スクレイピングで確認した実際の試合日程:
--   10/1  T(甲子園) vs G → DB登録済み ✅
--   10/3  C(マツダ) vs T → DB登録済み ✅
--   10/4  DB(横浜)  vs T → ❌ 未登録
--   10/5  DB(横浜)  vs T → ❌ 未登録
--   10/6  T(甲子園) vs C → ❌ 未登録
--   10/7  T(甲子園) vs C → ❌ 未登録
--   10/8  T(甲子園) vs S → ❌ 未登録
-- ============================================================

-- sale_2026_2nd が未登録の場合に備えて再挿入（安全）
INSERT INTO ticket_sales (id, title, sale_date)
VALUES ('sale_2026_2nd', '2026年後半戦 一般発売', '2026-06-05 10:00:00+09')
ON CONFLICT (id) DO NOTHING;

-- ── 既存データの修正（ON CONFLICT DO UPDATE で上書き） ──────────

-- 10/1: T(甲子園) vs G  ← 既存確認済みだが念のため正しいデータで上書き
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1001-001', '2026-10-01', '18:00', 'T', 'G', 'koshien', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-01',
  game_time       = '18:00',
  home_team_id    = 'T',
  visitor_team_id = 'G',
  stadium_id      = 'koshien';

-- 10/3: C(マツダ) vs T  ← T-2026-1002-001 が現在このデータで登録済み
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1003-001', '2026-10-03', '14:00', 'C', 'T', 'mazda', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-03',
  game_time       = '14:00',
  home_team_id    = 'C',
  visitor_team_id = 'T',
  stadium_id      = 'mazda';

-- ── 新規追加（NPB実データから判明した未登録の阪神戦） ───────────

-- 10/4: DB(横浜) vs T
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1004-001', '2026-10-04', '18:00', 'DB', 'T', 'yokohama', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-04',
  game_time       = '18:00',
  home_team_id    = 'DB',
  visitor_team_id = 'T',
  stadium_id      = 'yokohama';

-- 10/5: DB(横浜) vs T
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1005-001', '2026-10-05', '13:00', 'DB', 'T', 'yokohama', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-05',
  game_time       = '13:00',
  home_team_id    = 'DB',
  visitor_team_id = 'T',
  stadium_id      = 'yokohama';

-- 10/6: T(甲子園) vs C
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1006-001', '2026-10-06', '18:00', 'T', 'C', 'koshien', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-06',
  game_time       = '18:00',
  home_team_id    = 'T',
  visitor_team_id = 'C',
  stadium_id      = 'koshien';

-- 10/7: T(甲子園) vs C
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1007-001', '2026-10-07', '14:00', 'T', 'C', 'koshien', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-07',
  game_time       = '14:00',
  home_team_id    = 'T',
  visitor_team_id = 'C',
  stadium_id      = 'koshien';

-- 10/8: T(甲子園) vs S
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES ('T-2026-1008-001', '2026-10-08', '18:00', 'T', 'S', 'koshien', 'sale_2026_2nd')
ON CONFLICT (id) DO UPDATE SET
  game_date       = '2026-10-08',
  game_time       = '18:00',
  home_team_id    = 'T',
  visitor_team_id = 'S',
  stadium_id      = 'koshien';

-- ── 確認クエリ ────────────────────────────────────────────────
-- 登録されている10月の阪神戦を一覧表示
SELECT
  g.id,
  g.game_date,
  g.game_time,
  ht.short_name AS home,
  vt.short_name AS visitor,
  s.short_name  AS stadium
FROM games g
JOIN teams   ht ON ht.id = g.home_team_id
JOIN teams   vt ON vt.id = g.visitor_team_id
JOIN stadiums s ON s.id  = g.stadium_id
WHERE g.game_date >= '2026-10-01'
  AND g.game_date <= '2026-10-31'
  AND (g.home_team_id = 'T' OR g.visitor_team_id = 'T')
ORDER BY g.game_date;
