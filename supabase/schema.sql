-- ============================================================
-- TIGERS TICKET NAVI - Supabase Schema
-- ============================================================

-- 1. 球団マスタ
CREATE TABLE IF NOT EXISTS teams (
  id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  short_name VARCHAR(20) NOT NULL,
  ticket_site_name VARCHAR(50),
  ticket_url TEXT
);

-- 2. 球場マスタ
CREATE TABLE IF NOT EXISTS stadiums (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  short_name VARCHAR(20) NOT NULL
);

-- 3. チケット発売日マスタ
CREATE TABLE IF NOT EXISTS ticket_sales (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(50) NOT NULL,
  sale_date TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 4. 試合テーブル
CREATE TABLE IF NOT EXISTS games (
  id VARCHAR(30) PRIMARY KEY,
  game_date DATE NOT NULL,
  game_time TIME NOT NULL,
  home_team_id VARCHAR(10) REFERENCES teams(id),
  visitor_team_id VARCHAR(10) REFERENCES teams(id),
  stadium_id VARCHAR(20) REFERENCES stadiums(id),
  sale_id VARCHAR(20) REFERENCES ticket_sales(id)
);

-- ============================================================
-- RLS（Row Level Security）
-- ============================================================
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE stadiums ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Allow public read for stadiums" ON stadiums FOR SELECT USING (true);
CREATE POLICY "Allow public read for ticket_sales" ON ticket_sales FOR SELECT USING (true);
CREATE POLICY "Allow public read for games" ON games FOR SELECT USING (true);

-- ============================================================
-- サンプルデータ（阪神タイガース 2025シーズン想定）
-- ============================================================

-- 球団データ
INSERT INTO teams (id, name, short_name, ticket_site_name, ticket_url) VALUES
  ('T',  '阪神タイガース',       '阪神',        '甲チケ',                                'https://www.koshien-qr.com/'),
  ('G',  '読売ジャイアンツ',     '巨人',        'GIANTS OFFICIAL TICKET（案内ページ）',  'https://www.giants.jp/ticket/first-team/'),
  ('D',  '中日ドラゴンズ',       '中日',        'ドラチケ',                              'https://dragons-ticket.jp/'),
  ('DB', '横浜DeNAベイスターズ', 'DeNA',        'ベイチケ',                              'https://ticketsales.baystars.co.jp/'),
  ('S',  '東京ヤクルトスワローズ','ヤクルト',   'スワチケ',                              'https://ticket.yakult-swallows.co.jp/'),
  ('C',  '広島東洋カープ',       '広島',        'カープ公式オンラインチケット',          'https://www.carp.co.jp/ticket/regular-season/purchase-online'),
  ('L',  '埼玉西武ライオンズ',   '西武',        'ライオンズチケット',                    'https://ticket.seibulions.jp/'),
  ('H',  '福岡ソフトバンクホークス','ソフトバンク','タカチケット',                       'https://ticket.softbankhawks.co.jp/'),
  ('E',  '東北楽天ゴールデンイーグルス','楽天', 'イーグルスチケット（Eチケ）',           'https://eagles.tstar.jp/'),
  ('F',  '北海道日本ハムファイターズ','日本ハム','Fチケ',                                'https://ticket.fighters.co.jp/'),
  ('M',  '千葉ロッテマリーンズ', 'ロッテ',      'Mチケットオンライン',                   'https://m-ticket.marines.co.jp/'),
  ('Bu', 'オリックス・バファローズ','オリックス','オリチケ',                             'https://buffaloes.cnplayguide.com/')
ON CONFLICT (id) DO NOTHING;

-- 球場データ
INSERT INTO stadiums (id, name, short_name) VALUES
  ('koshien',  '阪神甲子園球場',          '甲子園'),
  ('kyosera',  '京セラドーム大阪',        '京セラD'),
  ('tokyo',    '東京ドーム',              '東京D'),
  ('jingu',    '明治神宮野球場',          '神宮'),
  ('yokohama', '横浜スタジアム',          'ハマスタ'),
  ('mazda',    'マツダスタジアム',        'マツダ'),
  ('nagoya',   'バンテリンドームナゴヤ',  'バンテリン'),
  ('zozo',     'ZOZOマリンスタジアム',   'ZOZOマリン'),
  ('paypayd',  'みずほPayPayドーム福岡',  'ペイペイD'),
  ('rakuten',  '楽天モバイルパーク宮城',  '楽天M宮城'),
  ('escon',    'エスコンフィールド北海道','エスコン'),
  ('seibu',    'ベルーナドーム',          'ベルーナD')
ON CONFLICT (id) DO NOTHING;

-- チケット発売日データ（例: 2025年）
INSERT INTO ticket_sales (id, title, sale_date) VALUES
  ('sale_1stleg',   '前半戦一般発売',         '2025-03-08 10:00:00+09'),
  ('sale_2ndleg',   '後半戦一般発売',         '2025-06-14 10:00:00+09'),
  ('sale_cs',       'CSチケット発売',         '2025-09-20 10:00:00+09'),
  ('sale_koshien1', '甲子園第1弾発売',        '2025-02-22 10:00:00+09'),
  ('sale_koshien2', '甲子園追加発売',         '2025-05-10 10:00:00+09')
ON CONFLICT (id) DO NOTHING;

-- 試合データ（2025シーズン阪神関連 サンプル）
INSERT INTO games (id, game_date, game_time, home_team_id, visitor_team_id, stadium_id, sale_id) VALUES
  ('T-2025-0329-001', '2025-03-29', '14:00', 'T', 'G',  'koshien',  'sale_koshien1'),
  ('T-2025-0330-001', '2025-03-30', '14:00', 'T', 'G',  'koshien',  'sale_koshien1'),
  ('T-2025-0401-001', '2025-04-01', '18:00', 'G', 'T',  'tokyo',    'sale_1stleg'),
  ('T-2025-0402-001', '2025-04-02', '18:00', 'G', 'T',  'tokyo',    'sale_1stleg'),
  ('T-2025-0404-001', '2025-04-04', '18:00', 'T', 'D',  'koshien',  'sale_koshien1'),
  ('T-2025-0405-001', '2025-04-05', '14:00', 'T', 'D',  'koshien',  'sale_koshien1'),
  ('T-2025-0408-001', '2025-04-08', '18:00', 'T', 'S',  'koshien',  'sale_koshien1'),
  ('T-2025-0409-001', '2025-04-09', '18:00', 'T', 'S',  'koshien',  'sale_koshien1'),
  ('T-2025-0411-001', '2025-04-11', '18:00', 'S', 'T',  'jingu',    'sale_1stleg'),
  ('T-2025-0412-001', '2025-04-12', '14:00', 'S', 'T',  'jingu',    'sale_1stleg'),
  ('T-2025-0415-001', '2025-04-15', '18:00', 'T', 'DB', 'koshien',  'sale_koshien1'),
  ('T-2025-0416-001', '2025-04-16', '18:00', 'T', 'DB', 'koshien',  'sale_koshien1'),
  ('T-2025-0418-001', '2025-04-18', '18:00', 'DB','T',  'yokohama', 'sale_1stleg'),
  ('T-2025-0419-001', '2025-04-19', '13:00', 'DB','T',  'yokohama', 'sale_1stleg'),
  ('T-2025-0422-001', '2025-04-22', '18:00', 'T', 'C',  'koshien',  'sale_koshien1'),
  ('T-2025-0423-001', '2025-04-23', '18:00', 'T', 'C',  'koshien',  'sale_koshien1'),
  ('T-2025-0425-001', '2025-04-25', '18:00', 'C', 'T',  'mazda',    'sale_1stleg'),
  ('T-2025-0426-001', '2025-04-26', '14:00', 'C', 'T',  'mazda',    'sale_1stleg'),
  ('T-2025-0429-001', '2025-04-29', '14:00', 'T', 'H',  'koshien',  'sale_koshien1'),
  ('T-2025-0430-001', '2025-04-30', '14:00', 'T', 'H',  'koshien',  'sale_koshien1'),
  ('T-2025-0502-001', '2025-05-02', '18:00', 'T', 'L',  'koshien',  'sale_koshien2'),
  ('T-2025-0503-001', '2025-05-03', '14:00', 'T', 'L',  'koshien',  'sale_koshien2'),
  ('T-2025-0506-001', '2025-05-06', '18:00', 'H', 'T',  'paypayd',  'sale_1stleg'),
  ('T-2025-0507-001', '2025-05-07', '18:00', 'H', 'T',  'paypayd',  'sale_1stleg'),
  ('T-2025-0509-001', '2025-05-09', '18:00', 'T', 'G',  'koshien',  'sale_koshien2'),
  ('T-2025-0510-001', '2025-05-10', '14:00', 'T', 'G',  'koshien',  'sale_koshien2'),
  ('T-2025-0513-001', '2025-05-13', '18:00', 'T', 'C',  'koshien',  'sale_koshien2'),
  ('T-2025-0514-001', '2025-05-14', '18:00', 'T', 'C',  'koshien',  'sale_koshien2'),
  ('T-2025-0516-001', '2025-05-16', '18:00', 'D', 'T',  'nagoya',   'sale_1stleg'),
  ('T-2025-0517-001', '2025-05-17', '14:00', 'D', 'T',  'nagoya',   'sale_1stleg'),
  ('T-2025-0520-001', '2025-05-20', '18:00', 'T', 'DB', 'koshien',  'sale_koshien2'),
  ('T-2025-0521-001', '2025-05-21', '18:00', 'T', 'DB', 'koshien',  'sale_koshien2'),
  ('T-2025-0523-001', '2025-05-23', '18:00', 'T', 'S',  'koshien',  'sale_koshien2'),
  ('T-2025-0524-001', '2025-05-24', '14:00', 'T', 'S',  'koshien',  'sale_koshien2'),
  ('T-2025-0527-001', '2025-05-27', '18:00', 'T', 'E',  'koshien',  'sale_koshien2'),
  ('T-2025-0528-001', '2025-05-28', '18:00', 'T', 'E',  'koshien',  'sale_koshien2'),
  ('T-2025-0530-001', '2025-05-30', '18:00', 'E', 'T',  'rakuten',  'sale_1stleg'),
  ('T-2025-0531-001', '2025-05-31', '14:00', 'E', 'T',  'rakuten',  'sale_1stleg'),
  ('T-2025-0603-001', '2025-06-03', '18:00', 'T', 'D',  'koshien',  'sale_koshien2'),
  ('T-2025-0604-001', '2025-06-04', '18:00', 'T', 'D',  'koshien',  'sale_koshien2'),
  ('T-2025-0606-001', '2025-06-06', '18:00', 'T', 'G',  'koshien',  'sale_koshien2'),
  ('T-2025-0607-001', '2025-06-07', '14:00', 'T', 'G',  'koshien',  'sale_koshien2'),
  ('T-2025-0620-001', '2025-06-20', '18:00', 'T', 'F',  'koshien',  'sale_2ndleg'),
  ('T-2025-0621-001', '2025-06-21', '14:00', 'T', 'F',  'koshien',  'sale_2ndleg'),
  ('T-2025-0624-001', '2025-06-24', '18:00', 'Bu','T',  'kyosera',  'sale_2ndleg'),
  ('T-2025-0625-001', '2025-06-25', '18:00', 'Bu','T',  'kyosera',  'sale_2ndleg'),
  ('T-2025-0627-001', '2025-06-27', '18:00', 'T', 'M',  'koshien',  'sale_2ndleg'),
  ('T-2025-0628-001', '2025-06-28', '14:00', 'T', 'M',  'koshien',  'sale_2ndleg'),
  ('T-2025-0701-001', '2025-07-01', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0702-001', '2025-07-02', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0704-001', '2025-07-04', '18:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0705-001', '2025-07-05', '14:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0708-001', '2025-07-08', '18:00', 'C', 'T',  'mazda',    'sale_2ndleg'),
  ('T-2025-0709-001', '2025-07-09', '18:00', 'C', 'T',  'mazda',    'sale_2ndleg'),
  ('T-2025-0711-001', '2025-07-11', '18:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0712-001', '2025-07-12', '14:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0715-001', '2025-07-15', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0716-001', '2025-07-16', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0718-001', '2025-07-18', '18:00', 'G', 'T',  'tokyo',    'sale_2ndleg'),
  ('T-2025-0719-001', '2025-07-19', '14:00', 'G', 'T',  'tokyo',    'sale_2ndleg'),
  ('T-2025-0722-001', '2025-07-22', '18:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0723-001', '2025-07-23', '14:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0801-001', '2025-08-01', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0802-001', '2025-08-02', '14:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0805-001', '2025-08-05', '18:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0806-001', '2025-08-06', '18:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0808-001', '2025-08-08', '18:00', 'DB','T',  'yokohama', 'sale_2ndleg'),
  ('T-2025-0809-001', '2025-08-09', '18:00', 'DB','T',  'yokohama', 'sale_2ndleg'),
  ('T-2025-0812-001', '2025-08-12', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0813-001', '2025-08-13', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0816-001', '2025-08-16', '14:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0817-001', '2025-08-17', '14:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0819-001', '2025-08-19', '18:00', 'S', 'T',  'jingu',    'sale_2ndleg'),
  ('T-2025-0820-001', '2025-08-20', '18:00', 'S', 'T',  'jingu',    'sale_2ndleg'),
  ('T-2025-0822-001', '2025-08-22', '18:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0823-001', '2025-08-23', '14:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0826-001', '2025-08-26', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0827-001', '2025-08-27', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0829-001', '2025-08-29', '18:00', 'D', 'T',  'nagoya',   'sale_2ndleg'),
  ('T-2025-0830-001', '2025-08-30', '14:00', 'D', 'T',  'nagoya',   'sale_2ndleg'),
  ('T-2025-0902-001', '2025-09-02', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0903-001', '2025-09-03', '18:00', 'T', 'G',  'koshien',  'sale_2ndleg'),
  ('T-2025-0905-001', '2025-09-05', '18:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0906-001', '2025-09-06', '14:00', 'T', 'C',  'koshien',  'sale_2ndleg'),
  ('T-2025-0909-001', '2025-09-09', '18:00', 'G', 'T',  'tokyo',    'sale_2ndleg'),
  ('T-2025-0910-001', '2025-09-10', '18:00', 'G', 'T',  'tokyo',    'sale_2ndleg'),
  ('T-2025-0912-001', '2025-09-12', '18:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0913-001', '2025-09-13', '14:00', 'T', 'DB', 'koshien',  'sale_2ndleg'),
  ('T-2025-0916-001', '2025-09-16', '18:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0917-001', '2025-09-17', '18:00', 'T', 'D',  'koshien',  'sale_2ndleg'),
  ('T-2025-0919-001', '2025-09-19', '18:00', 'C', 'T',  'mazda',    'sale_2ndleg'),
  ('T-2025-0920-001', '2025-09-20', '14:00', 'C', 'T',  'mazda',    'sale_2ndleg'),
  ('T-2025-0923-001', '2025-09-23', '14:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0924-001', '2025-09-24', '18:00', 'T', 'S',  'koshien',  'sale_2ndleg'),
  ('T-2025-0926-001', '2025-09-26', '18:00', 'DB','T',  'yokohama', 'sale_2ndleg'),
  ('T-2025-0927-001', '2025-09-27', '14:00', 'DB','T',  'yokohama', 'sale_2ndleg')
ON CONFLICT (id) DO NOTHING;
