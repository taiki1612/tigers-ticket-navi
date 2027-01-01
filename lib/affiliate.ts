/**
 * lib/affiliate.ts
 *
 * アフィリエイト連携（球場周辺のホテル予約検索など）のURL管理モジュール
 * 各球場の affiliateUrl に楽天アフィリエイトの専用リンクを設定します。
 * 未作成の球場は空欄（''）にしておくことで、画面側のホテル検索ボタンが自動で非表示になります。
 */

export const AFFILIATE_CONFIG = {
  hotelServiceName: '楽天トラベル',
};

export interface StadiumHotelConfig {
  stadiumId: string;
  stadiumName: string;
  /** 楽天アフィリエイトURL（未作成の場合は空欄 ''） */
  affiliateUrl: string;
  areaText: string;
  isVisitorRecommend?: boolean;
}

export const STADIUM_HOTEL_MAP: Record<string, StadiumHotelConfig> = {
  // ── セ・リーグ本拠地 ＋ 京セラドーム大阪（リンク設定済み） ────────
  koshien: {
    stadiumId: 'koshien',
    stadiumName: '阪神甲子園球場',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Fosaka%2FB-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '甲子園・西宮・尼崎・梅田周辺',
  },
  kyosera: {
    stadiumId: 'kyosera',
    stadiumName: '京セラドーム大阪',
    affiliateUrl:
      'https://af.moshimo.com/af/c/click?a_id=6029724&p_id=55&pc_id=55&pl_id=624&url=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fhotellist%2FJapan-Osaka-Osaka%3Ff_nen1%3D2027%26f_tuki1%3D3%26f_hi1%3D26%26f_nen2%3D2027%26f_tuki2%3D3%26f_hi2%3D27%26f_otona_su%3D2%26f_heya_su%3D1',
    areaText: 'ドーム前・大正・難波・心斎橋周辺',
  },
  tokyo: {
    stadiumId: 'tokyo',
    stadiumName: '東京ドーム',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Ftokyo%2Ftokyo-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '水道橋・後楽園・御茶ノ水周辺',
    isVisitorRecommend: true,
  },
  jingu: {
    stadiumId: 'jingu',
    stadiumName: '明治神宮野球場',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Ftokyo%2Ftokyo-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '外苑前・青山・新宿・渋谷周辺',
    isVisitorRecommend: true,
  },
  yokohama: {
    stadiumId: 'yokohama',
    stadiumName: '横浜スタジアム',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Fkanagawa%2Fyokohama-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '関内・桜木町・みなとみらい周辺',
    isVisitorRecommend: true,
  },
  mazda: {
    stadiumId: 'mazda',
    stadiumName: 'マツダスタジアム',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Fhiroshima%2Fhiroshima-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '広島駅・八丁堀周辺',
    isVisitorRecommend: true,
  },
  nagoya: {
    stadiumId: 'nagoya',
    stadiumName: 'バンテリンドームナゴヤ',
    affiliateUrl:
      'https://hb.afl.rakuten.co.jp/hgc/5ac1288b.4c900342.5ac1288c.813848ac/?pc=https%3A%2F%2Fsearch.travel.rakuten.co.jp%2Fds%2Fyado%2Faichi%2FA-low&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9',
    areaText: '大曽根・栄・名古屋駅周辺',
    isVisitorRecommend: true,
  },

  // ── パ・リーグ本拠地（リンク未作成のため空欄） ────────────────────
  zozo: {
    stadiumId: 'zozo',
    stadiumName: 'ZOZOマリンスタジアム',
    affiliateUrl: '',
    areaText: '海浜幕張・幕張本郷周辺',
    isVisitorRecommend: true,
  },
  paypayd: {
    stadiumId: 'paypayd',
    stadiumName: 'みずほPayPayドーム福岡',
    affiliateUrl: '',
    areaText: '天神・博多・百道周辺',
    isVisitorRecommend: true,
  },
  rakuten: {
    stadiumId: 'rakuten',
    stadiumName: '楽天モバイルパーク宮城',
    affiliateUrl: '',
    areaText: '仙台駅・宮城野原周辺',
    isVisitorRecommend: true,
  },
  escon: {
    stadiumId: 'escon',
    stadiumName: 'エスコンフィールド北海道',
    affiliateUrl: '',
    areaText: '北広島・新札幌・札幌駅周辺',
    isVisitorRecommend: true,
  },
  seibu: {
    stadiumId: 'seibu',
    stadiumName: 'ベルーナドーム',
    affiliateUrl: '',
    areaText: '所沢・池袋周辺',
    isVisitorRecommend: true,
  },

  // ── 地方球場（リンク未作成のため空欄） ────────────────────────────
  kurashiki: {
    stadiumId: 'kurashiki',
    stadiumName: '倉敷マスカットスタジアム',
    affiliateUrl: '',
    areaText: '倉敷駅・中庄・岡山周辺',
    isVisitorRecommend: true,
  },
  kobe: {
    stadiumId: 'kobe',
    stadiumName: 'ほっともっとフィールド神戸',
    affiliateUrl: '',
    areaText: '総合運動公園・三宮・新長田周辺',
    isVisitorRecommend: false,
  },
  amagasaki: {
    stadiumId: 'amagasaki',
    stadiumName: '日鉄鋼板 ＳＧＬスタジアム 尼崎',
    affiliateUrl: '',
    areaText: '大物・尼崎・梅田周辺',
    isVisitorRecommend: false,
  },
  okinawa: {
    stadiumId: 'okinawa',
    stadiumName: '沖縄セルラースタジアム那覇',
    affiliateUrl: '',
    areaText: '奥武山公園・旭橋・那覇市街',
    isVisitorRecommend: true,
  },
  shizuoka: {
    stadiumId: 'shizuoka',
    stadiumName: '静岡草薙球場',
    affiliateUrl: '',
    areaText: '草薙・静岡駅・清水周辺',
    isVisitorRecommend: true,
  },
  matsuyama: {
    stadiumId: 'matsuyama',
    stadiumName: '松山坊っちゃんスタジアム',
    affiliateUrl: '',
    areaText: '市坪・松山市駅・道後周辺',
    isVisitorRecommend: true,
  },
  niigata: {
    stadiumId: 'niigata',
    stadiumName: 'HARD OFF ECOスタジアム新潟',
    affiliateUrl: '',
    areaText: '新潟駅・万代・鳥屋野潟周辺',
    isVisitorRecommend: true,
  },
  urasoe: {
    stadiumId: 'urasoe',
    stadiumName: 'ANA BALL PARK 浦添',
    affiliateUrl: '',
    areaText: '浦添・那覇・おもろまち周辺',
    isVisitorRecommend: true,
  },
  ginowan: {
    stadiumId: 'ginowan',
    stadiumName: 'ユニオンですからスタジアム宜野湾',
    affiliateUrl: '',
    areaText: '宜野湾・北谷・那覇周辺',
    isVisitorRecommend: true,
  },
  nago: {
    stadiumId: 'nago',
    stadiumName: 'Enagicスタジアム名護',
    affiliateUrl: '',
    areaText: '名護・恩納村周辺',
    isVisitorRecommend: true,
  },
  naruto: {
    stadiumId: 'naruto',
    stadiumName: 'オロナミンC球場（鳴門）',
    affiliateUrl: '',
    areaText: '鳴門・徳島駅周辺',
    isVisitorRecommend: true,
  },
};

/**
 * もしもアフィリエイト経由の楽天トラベル検索URLについて、
 * a_id / p_id / pc_id / pl_id はそのまま維持し、url= 内の宿泊日パラメータだけを
 * 「チェックイン＝試合日 / チェックアウト＝翌日 / 大人2名・1室」に差し替える。
 */
function applyGameDateToMoshimoRakutenUrl(
  baseUrl: string,
  gameDate?: string
): string {
  if (!gameDate || !baseUrl.startsWith('https://af.moshimo.com/af/c/click?')) {
    return baseUrl;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(gameDate.trim());
  if (!match) return baseUrl;

  const urlMarker = '&url=';
  const urlIndex = baseUrl.indexOf(urlMarker);
  if (urlIndex === -1) return baseUrl;

  const prefix = baseUrl.slice(0, urlIndex + urlMarker.length);
  const encodedRest = baseUrl.slice(urlIndex + urlMarker.length);
  const nextAmpIndex = encodedRest.indexOf('&');
  const encodedTarget =
    nextAmpIndex === -1 ? encodedRest : encodedRest.slice(0, nextAmpIndex);
  const suffix = nextAmpIndex === -1 ? '' : encodedRest.slice(nextAmpIndex);

  let decodedTarget: string;
  try {
    decodedTarget = decodeURIComponent(encodedTarget);
  } catch {
    return baseUrl;
  }

  if (!decodedTarget.includes('search.travel.rakuten.co.jp')) {
    return baseUrl;
  }

  const checkinYear = Number(match[1]);
  const checkinMonth = Number(match[2]);
  const checkinDay = Number(match[3]);

  const checkoutDate = new Date(
    Date.UTC(checkinYear, checkinMonth - 1, checkinDay + 1)
  );
  const checkoutYear = checkoutDate.getUTCFullYear();
  const checkoutMonth = checkoutDate.getUTCMonth() + 1;
  const checkoutDay = checkoutDate.getUTCDate();

  const targetBase = decodedTarget.split('?')[0];
  const dynamicTarget =
    `${targetBase}?f_nen1=${checkinYear}&f_tuki1=${checkinMonth}&f_hi1=${checkinDay}` +
    `&f_nen2=${checkoutYear}&f_tuki2=${checkoutMonth}&f_hi2=${checkoutDay}` +
    `&f_otona_su=2&f_heya_su=1`;

  return `${prefix}${encodeURIComponent(dynamicTarget)}${suffix}`;
}

/**
 * 球場IDに基づいてホテル予約リンク情報を取得する。
 * gameDate（"YYYY-MM-DD"）が渡された場合、もしも経由の楽天トラベルリンクの日付を
 * 「チェックイン＝試合日・チェックアウト＝翌日（大人2名・1室）」に動的設定する。
 * アフィリエイトURLが未設定（空欄）の球場では null を返す。
 */
export function getStadiumHotelLink(
  stadiumId: string,
  gameDate?: string
): {
  url: string;
  serviceName: string;
  stadiumName: string;
  areaText: string;
  isVisitorRecommend: boolean;
} | null {
  const config = STADIUM_HOTEL_MAP[stadiumId];
  if (!config || !config.affiliateUrl.trim()) {
    return null;
  }

  const url = applyGameDateToMoshimoRakutenUrl(
    config.affiliateUrl.trim(),
    gameDate
  );

  return {
    url,
    serviceName: AFFILIATE_CONFIG.hotelServiceName,
    stadiumName: config.stadiumName,
    areaText: config.areaText,
    isVisitorRecommend: Boolean(config.isVisitorRecommend),
  };
}
