-- ============================================================
-- 球団の略称（short_name）を日本語表示に統一
-- ============================================================

UPDATE teams SET short_name = 'ヤクルト'     WHERE id = 'S';
UPDATE teams SET short_name = '日本ハム'     WHERE id = 'F';
UPDATE teams SET short_name = 'ロッテ'       WHERE id = 'M';
UPDATE teams SET short_name = '西武'         WHERE id = 'L';
UPDATE teams SET short_name = '楽天'         WHERE id = 'E';
UPDATE teams SET short_name = 'ソフトバンク' WHERE id = 'H';
UPDATE teams SET short_name = 'オリックス'   WHERE id = 'Bu';
