/**
 * lib/affiliate.ts
 *
 * アフィリエイト連携（球場周辺のホテル予約検索など）のURL管理モジュール
 * 後からアフィリエイトIDやASP（A8、もしも、楽天アフィリエイト等）の
 * トラッキングコードに一括で差し替えられるようにURL生成を一元管理します。
 */

// ── 設定 ────────────────────────────────────────────────────────
export const AFFILIATE_CONFIG = {
  // 楽天アフィリエイトID（例: '12345678.abcdefgh.12345678.abcdefgh'）
  // 環境変数 NEXT_PUBLIC_RAKUTEN_AFFILIATE_ID があれば優先使用
  rakutenAffiliateId: process.env.NEXT_PUBLIC_RAKUTEN_AFFILIATE_ID || '',

  // サービス表示名
  hotelServiceName: '楽天トラベル',
};

// ── 球場ごとの宿泊検索定義 ──────────────────────────────────────
export interface StadiumHotelConfig {
  stadiumId: string;
  stadiumName: string;
  searchKeyword: string;
  areaText: string;
  isVisitorRecommend?: boolean; // 遠征として特におすすめか
}

export const STADIUM_HOTEL_MAP: Record<string, StadiumHotelConfig> = {
  koshien: {
    stadiumId: 'koshien',
    stadiumName: '阪神甲子園球場',
    searchKeyword: '阪神甲子園球場',
    areaText: '甲子園・西宮・尼崎・梅田周辺',
  },
  kyosera: {
    stadiumId: 'kyosera',
    stadiumName: '京セラドーム大阪',
    searchKeyword: '京セラドーム大阪',
    areaText: 'ドーム前・大正・難波・心斎橋周辺',
  },
  tokyo: {
    stadiumId: 'tokyo',
    stadiumName: '東京ドーム',
    searchKeyword: '東京ドーム',
    areaText: '水道橋・後楽園・御茶ノ水周辺',
    isVisitorRecommend: true,
  },
  jingu: {
    stadiumId: 'jingu',
    stadiumName: '明治神宮野球場',
    searchKeyword: '神宮球場',
    areaText: '外苑前・青山・新宿・渋谷周辺',
    isVisitorRecommend: true,
  },
  yokohama: {
    stadiumId: 'yokohama',
    stadiumName: '横浜スタジアム',
    searchKeyword: '横浜スタジアム',
    areaText: '関内・桜木町・みなとみらい周辺',
    isVisitorRecommend: true,
  },
  mazda: {
    stadiumId: 'mazda',
    stadiumName: 'マツダスタジアム',
    searchKeyword: 'マツダスタジアム',
    areaText: '広島駅・八丁堀周辺',
    isVisitorRecommend: true,
  },
  nagoya: {
    stadiumId: 'nagoya',
    stadiumName: 'バンテリンドームナゴヤ',
    searchKeyword: 'バンテリンドーム ナゴヤ',
    areaText: '大曽根・栄・名古屋駅周辺',
    isVisitorRecommend: true,
  },
  zozo: {
    stadiumId: 'zozo',
    stadiumName: 'ZOZOマリンスタジアム',
    searchKeyword: 'ZOZOマリンスタジアム',
    areaText: '海浜幕張・幕張本郷周辺',
    isVisitorRecommend: true,
  },
  paypayd: {
    stadiumId: 'paypayd',
    stadiumName: 'みずほPayPayドーム福岡',
    searchKeyword: 'みずほPayPayドーム',
    areaText: '天神・博多・百道周辺',
    isVisitorRecommend: true,
  },
  rakuten: {
    stadiumId: 'rakuten',
    stadiumName: '楽天モバイルパーク宮城',
    searchKeyword: '楽天モバイルパーク宮城',
    areaText: '仙台駅・宮城野原周辺',
    isVisitorRecommend: true,
  },
  escon: {
    stadiumId: 'escon',
    stadiumName: 'エスコンフィールド北海道',
    searchKeyword: 'エスコンフィールドHOKKAIDO',
    areaText: '北広島・新札幌・札幌駅周辺',
    isVisitorRecommend: true,
  },
  seibu: {
    stadiumId: 'seibu',
    stadiumName: 'ベルーナドーム',
    searchKeyword: 'ベルーナドーム',
    areaText: '所沢・池袋周辺',
    isVisitorRecommend: true,
  },
  kurashiki: {
    stadiumId: 'kurashiki',
    stadiumName: '倉敷マスカットスタジアム',
    searchKeyword: '倉敷駅',
    areaText: '倉敷駅・中庄・岡山周辺',
    isVisitorRecommend: true,
  },
  kobe: {
    stadiumId: 'kobe',
    stadiumName: 'ほっともっとフィールド神戸',
    searchKeyword: '三宮・神戸',
    areaText: '総合運動公園・三宮・新長田周辺',
    isVisitorRecommend: false,
  },
  okinawa: {
    stadiumId: 'okinawa',
    stadiumName: '沖縄セルラースタジアム那覇',
    searchKeyword: '那覇・国際通り',
    areaText: '奥武山公園・旭橋・那覇市街',
    isVisitorRecommend: true,
  },
  shizuoka: {
    stadiumId: 'shizuoka',
    stadiumName: '静岡草薙球場',
    searchKeyword: '静岡駅',
    areaText: '草薙・静岡駅・清水周辺',
    isVisitorRecommend: true,
  },
  matsuyama: {
    stadiumId: 'matsuyama',
    stadiumName: '松山坊っちゃんスタジアム',
    searchKeyword: '松山市駅・道後温泉',
    areaText: '市坪・松山市駅・道後周辺',
    isVisitorRecommend: true,
  },
  niigata: {
    stadiumId: 'niigata',
    stadiumName: 'HARD OFF ECOスタジアム新潟',
    searchKeyword: '新潟駅',
    areaText: '新潟駅・万代・鳥屋野潟周辺',
    isVisitorRecommend: true,
  },
};

/**
 * 楽天アフィリエイト用ラッパーURL生成
 * アフィリエイトIDが設定されている場合はアフィリエイト転送リンクに変換、
 * 未設定の場合は直接楽天トラベルの検索ページを開く。
 */
export function wrapRakutenAffiliate(rawUrl: string): string {
  const affId = AFFILIATE_CONFIG.rakutenAffiliateId.trim();
  if (!affId) {
    return rawUrl;
  }
  // 楽天アフィリエイトの標準リダイレクトURL形式
  return `https://hb.afl.rakuten.co.jp/hgc/${affId}/?pc=${encodeURIComponent(rawUrl)}`;
}

/**
 * 球場IDおよび試合日に基づいてホテル検索情報を取得する
 */
export function getStadiumHotelLink(stadiumId: string, stadiumNameFallback?: string): {
  url: string;
  serviceName: string;
  stadiumName: string;
  areaText: string;
  isVisitorRecommend: boolean;
} {
  const config = STADIUM_HOTEL_MAP[stadiumId] || {
    stadiumId,
    stadiumName: stadiumNameFallback || '球場',
    searchKeyword: stadiumNameFallback || '野球場',
    areaText: '球場周辺',
    isVisitorRecommend: false,
  };

  // 楽天トラベルのキーワード空室検索URL
  const rawSearchUrl = `https://search.travel.rakuten.co.jp/ds/vacant/searchKeyword?f_query=${encodeURIComponent(
    config.searchKeyword
  )}`;

  const finalUrl = wrapRakutenAffiliate(rawSearchUrl);

  return {
    url: finalUrl,
    serviceName: AFFILIATE_CONFIG.hotelServiceName,
    stadiumName: config.stadiumName,
    areaText: config.areaText,
    isVisitorRecommend: Boolean(config.isVisitorRecommend),
  };
}
