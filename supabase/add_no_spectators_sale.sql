-- ============================================================
-- 無観客開催用のチケット枠マスタ追加と、2027年3月甲子園オープン戦への紐付け
-- ============================================================

INSERT INTO ticket_sales (id, title, sale_date)
VALUES ('sale_no_spectators', '無観客開催', '2099-12-31 00:00:00+09')
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title;

UPDATE games
SET sale_id = 'sale_no_spectators'
WHERE id IN ('T-2027-0302-001', 'T-2027-0309-001', 'T-2027-0310-001');
