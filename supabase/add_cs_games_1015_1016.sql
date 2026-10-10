-- ============================================================
-- 2026年10月15日・16日 クライマックスシリーズ・ファイナルステージ日程追加
-- ============================================================

INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id)
VALUES
  ('T-2026-1015-001', '2026-10-15', '18:00:00', 'T', 'TBD', 'koshien', 'sale_2026_cs'),
  ('T-2026-1016-001', '2026-10-16', '18:00:00', 'T', 'TBD', 'koshien', 'sale_2026_cs')
ON CONFLICT (id) DO UPDATE SET
  game_date = EXCLUDED.game_date,
  game_time = EXCLUDED.game_time,
  home_team_id = EXCLUDED.home_team_id,
  visitor_team_id = EXCLUDED.visitor_team_id,
  stadium_id = EXCLUDED.stadium_id,
  sale_id = EXCLUDED.sale_id;

-- 確認クエリ
SELECT
  g.id,
  g.game_date,
  g.game_time,
  ht.short_name AS home,
  vt.name AS visitor,
  s.short_name AS stadium,
  ts.title AS ticket_sale
FROM games g
JOIN teams ht ON ht.id = g.home_team_id
JOIN teams vt ON vt.id = g.visitor_team_id
JOIN stadiums s ON s.id = g.stadium_id
LEFT JOIN ticket_sales ts ON ts.id = g.sale_id
WHERE g.game_date IN ('2026-10-15', '2026-10-16');
