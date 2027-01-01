/**
 * lib/stadium-maps.ts
 *
 * 球場IDごとの Googleマップ（ピン留め表示）URL生成ヘルパー
 * Google Maps URLs 公式フォーマット（https://www.google.com/maps/search/?api=1&query=...）を使用。
 */

const STADIUM_MAP_QUERY: Record<string, string> = {
  // 本拠地・セ・リーグ
  koshien: '阪神甲子園球場',
  kyosera: '京セラドーム大阪',
  tokyo: '東京ドーム',
  jingu: '明治神宮野球場',
  yokohama: '横浜スタジアム',
  mazda: 'MAZDA Zoom-Zoom スタジアム広島',
  nagoya: 'バンテリンドーム ナゴヤ',

  // パ・リーグ
  zozo: 'ZOZOマリンスタジアム',
  paypayd: 'みずほPayPayドーム福岡',
  rakuten: '楽天モバイルパーク宮城',
  escon: 'エスコンフィールドHOKKAIDO',
  seibu: 'ベルーナドーム',

  // 地方球場・キャンプ地
  kurashiki: '倉敷マスカットスタジアム',
  kobe: 'ほっともっとフィールド神戸',
  amagasaki: '日鉄鋼板 ＳＧＬスタジアム 尼崎',
  okinawa: '沖縄セルラースタジアム那覇',
  shizuoka: '静岡草薙球場',
  matsuyama: '松山坊っちゃんスタジアム',
  niigata: 'HARD OFF ECOスタジアム新潟',
  urasoe: 'ANA BALL PARK 浦添',
  ginowan: 'ユニオンですからスタジアム宜野湾',
  nago: 'Enagicスタジアム名護',
  naruto: '鳴門・大塚スポーツパーク オロナミンC球場',
};

/**
 * 球場IDと球場名から Googleマップで該当球場がピン表示されるURLを返す
 */
export function getStadiumGoogleMapsUrl(
  stadiumId: string,
  fallbackName: string
): string {
  const query = STADIUM_MAP_QUERY[stadiumId] ?? fallbackName;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
