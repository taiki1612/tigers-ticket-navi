-- ============================================================
-- 地方球場マスタ追加（オープン戦・公式戦・地方遠征対応）
-- ============================================================

INSERT INTO stadiums (id, name, short_name) VALUES
  ('kurashiki',  '倉敷マスカットスタジアム',          '倉敷'),
  ('kobe',       'ほっともっとフィールド神戸',        'ほっと神戸'),
  ('amagasaki',  '日鉄鋼板 ＳＧＬスタジアム 尼崎',    'SGL尼崎'),
  ('okinawa',    '沖縄セルラースタジアム那覇',        '那覇'),
  ('shizuoka',   '静岡草薙球場',                      '静岡'),
  ('matsuyama',  '松山坊っちゃんスタジアム',          '松山'),
  ('niigata',    'HARD OFF ECOスタジアム新潟',        '新潟'),
  ('akita',      'こまちスタジアム',                  '秋田'),
  ('gifu',       '長良川球場',                        '岐阜'),
  ('toyama',     '富山市民球場アルペンスタジアム',    '富山'),
  ('kanazawa',   '石川県立野球場',                    '金沢'),
  ('fukushima',  '福島県営あづま球場',                '福島'),
  ('nagano',     '長野オリンピックスタジアム',        '長野'),
  ('kagoshima',  '平和リース球場',                    '鹿児島'),
  ('miyazaki',   'ひなたサンマリンスタジアム宮崎',    '宮崎'),
  ('kitakyushu', '北九州市民球場',                    '北九州'),
  ('urasoe',     'ANA BALL PARK 浦添',                '浦添'),
  ('ginowan',    'ユニオンですからスタジアム宜野湾',  '宜野湾'),
  ('nago',       'Enagicスタジアム名護',              '名護'),
  ('naruto',     'オロナミンC球場（鳴門）',           '鳴門')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name;
