-- ============================================================
-- クライマックスシリーズ用：未定球団（TBD）マスタ追加
-- ============================================================

INSERT INTO teams (id, name, short_name, ticket_site_name, ticket_url)
VALUES (
  'TBD',
  'ファーストステージ勝者',
  '未定',
  '阪神甲子園チケット',
  'https://hanshin.co.jp/koshientiket/'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  ticket_site_name = EXCLUDED.ticket_site_name,
  ticket_url = EXCLUDED.ticket_url;

-- 確認クエリ
SELECT * FROM teams WHERE id = 'TBD';
