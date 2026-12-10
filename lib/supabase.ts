import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase環境変数が設定されていません。' +
    '.env.local に NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を設定してください。'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// =============================================
// 型定義
// =============================================

export interface Team {
  id: string;
  name: string;
  short_name: string;
  ticket_site_name: string | null;
  ticket_url: string | null;
}

export interface Stadium {
  id: string;
  name: string;
  short_name: string;
}

export interface TicketSale {
  id: string;
  title: string;
  sale_date: string;
}

export interface GameRaw {
  id: string;
  game_date: string;
  game_time: string | null;
  home_team_id: string;
  visitor_team_id: string;
  stadium_id: string;
  sale_id: string | null;
  home_team: Team;
  visitor_team: Team;
  stadium: Stadium;
  ticket_sale: TicketSale | null;
}

/** アプリ内で使う正規化済み試合データ */
export interface Game {
  id: string;
  game_date: string;          // "YYYY-MM-DD"
  game_time: string | null;   // "HH:MM" | null（開始時間未定）
  is_home: boolean;           // 阪神がホームか
  opponent: Team;             // 対戦相手
  home_team: Team;
  visitor_team: Team;
  stadium: Stadium;
  ticket_sale: TicketSale | null;
  /** チケット購入リンク一覧 */
  ticket_links: TicketLink[];
}

export interface TicketLink {
  label: string;
  url: string;
  note?: string;
  isPrimary?: boolean;
}

/** ローチケの球団別チケットリンク（その他・未一致時のデフォルト含む） */
const DEFAULT_LAWSON_TICKET_URL = 'https://l-tike.com/sports/mevent/?mid=427644';

const TEAM_LAWSON_TICKET_URLS: Record<string, string> = {
  T:  'https://l-tike.com/sports/mevent/?mid=397869',
  G:  'https://l-tike.com/sports/mevent/?mid=397143',
  DB: 'https://l-tike.com/sports/mevent/?mid=397163',
  C:  'https://l-tike.com/sports/mevent/?mid=397169',
  S:  'https://l-tike.com/sports/mevent/?mid=395843',
  D:  'https://l-tike.com/sports/mevent/?mid=395872',
  H:  'https://l-tike.com/sports/mevent/?mid=398193',
  F:  'https://l-tike.com/sports/mevent/?mid=395494',
  M:  'https://l-tike.com/sports/mevent/?mid=395461',
  E:  'https://l-tike.com/sports/mevent/?mid=392707',
  Bu: 'https://l-tike.com/sports/mevent/?mid=394553',
  L:  'https://l-tike.com/sports/mevent/?mid=394606',
};

/** 球団ごとの公式チケット販売サイト一覧（複数サイト対応） */
const TEAM_TICKET_SITES: Record<string, Array<{ label: string; url: string; note: string }>> = {
  T: [
    {
      label: '甲チケ',
      url: 'https://www.koshien-qr.com/',
      note: '甲子園球場公式・Tigers iD（無料）またはFC会員で購入・座席選択可',
    },
    {
      label: '虎チケ',
      url: 'https://toraticket.pia.jp/',
      note: 'チケットぴあ提携・甲子園および京セラドーム大阪主催試合の一般販売',
    },
  ],
  G: [
    {
      label: 'GIANTS OFFICIAL TICKET（案内ページ）',
      url: 'https://www.giants.jp/ticket/first-team/',
      note: 'GIANTS ID（無料登録可）でマイページまたはGIANTS APPより購入',
    },
  ],
  DB: [
    {
      label: 'ベイチケ',
      url: 'https://ticketsales.baystars.co.jp/',
      note: '要DeNAアカウント（無料登録可）',
    },
  ],
  C: [
    {
      label: 'カープ公式オンラインチケット',
      url: 'https://www.carp.co.jp/ticket/regular-season/purchase-online',
      note: '要Carp ID（無料登録可）',
    },
  ],
  S: [
    {
      label: 'スワチケ',
      url: 'https://ticket.yakult-swallows.co.jp/',
      note: '一般販売メイン・要スワローズID（無料登録可）',
    },
    {
      label: '特別チケット販売サイト',
      url: 'https://swallows.pia.jp/',
      note: 'スペシャルシートや引換券等の販売・要スワローズID（無料登録可）',
    },
  ],
  D: [
    {
      label: 'ドラチケ',
      url: 'https://dragons-ticket.jp/',
      note: '要ドラゴンズID（無料登録可）またはFC会員番号',
    },
    {
      label: 'ドラチケQUICK',
      url: 'https://quick.pia.jp/dragons/',
      note: '一般発売日以降専用・会員登録不要（Apple Pay / Google Pay決済限定）',
    },
  ],
  H: [
    {
      label: 'タカチケット',
      url: 'https://ticket.softbankhawks.co.jp/',
      note: '要タカポイント会員（無料）またはクラブホークス会員',
    },
  ],
  F: [
    {
      label: 'Fチケ',
      url: 'https://ticket.fighters.co.jp/',
      note: '要F VILLAGEアカウント（無料）またはFAV会員',
    },
  ],
  M: [
    {
      label: 'Mチケットオンライン',
      url: 'https://m-ticket.marines.co.jp/',
      note: '要マリーンズID（無料登録可）',
    },
  ],
  E: [
    {
      label: 'イーグルスチケット（Eチケ）',
      url: 'https://eagles.tstar.jp/',
      note: '楽天公式チケット販売サイト',
    },
  ],
  Bu: [
    {
      label: 'オリチケ',
      url: 'https://buffaloes.cnplayguide.com/',
      note: '要BsCLUB会員（無料会員可）',
    },
  ],
  L: [
    {
      label: 'ライオンズチケット',
      url: 'https://ticket.seibulions.jp/',
      note: '西武公式オンラインチケットサイト',
    },
  ],
};

function buildTicketLinks(game: GameRaw): TicketLink[] {
  const links: TicketLink[] = [];
  const hostId = game.home_team_id;
  const officialSites = TEAM_TICKET_SITES[hostId];

  if (officialSites && officialSites.length > 0) {
    officialSites.forEach((site) => {
      links.push({
        label: site.label,
        url: site.url,
        note: site.note,
        isPrimary: true,
      });
    });
  } else if (game.home_team.ticket_url) {
    links.push({
      label: game.home_team.ticket_site_name ?? game.home_team.name,
      url: game.home_team.ticket_url,
      isPrimary: true,
    });
  }

  // ローソンチケット（主催球団ごとの専用URL、該当なしは「その他」URL）
  links.push({
    label: 'ローチケ',
    url: TEAM_LAWSON_TICKET_URLS[hostId] ?? DEFAULT_LAWSON_TICKET_URL,
  });

  return links;
}

const HANSHIN_ID = 'T';

/** Supabaseからすべての試合データを取得して正規化する */
export async function fetchGames(): Promise<Game[]> {
  const { data, error } = await supabase
    .from('games')
    .select(`
      id,
      game_date,
      game_time,
      home_team_id,
      visitor_team_id,
      stadium_id,
      sale_id,
      home_team:teams!games_home_team_id_fkey (id, name, short_name, ticket_site_name, ticket_url),
      visitor_team:teams!games_visitor_team_id_fkey (id, name, short_name, ticket_site_name, ticket_url),
      stadium:stadiums!games_stadium_id_fkey (id, name, short_name),
      ticket_sale:ticket_sales!games_sale_id_fkey (id, title, sale_date)
    `)
    .order('game_date', { ascending: true })
    .order('game_time', { ascending: true });

  if (error) {
    console.error('Supabase fetch error:', error);
    throw new Error(`試合データの取得に失敗しました: ${error.message}`);
  }

  if (!data) return [];

  return (data as unknown as GameRaw[]).map((raw) => {
    const isHome = raw.home_team_id === HANSHIN_ID;
    const opponent = isHome ? raw.visitor_team : raw.home_team;
    const rawTime = raw.game_time ? raw.game_time.slice(0, 5) : null;

    return {
      id: raw.id,
      game_date: raw.game_date,
      game_time: rawTime === '00:00' ? null : rawTime, // 00:00 / null は時間未定扱い
      is_home: isHome,
      opponent,
      home_team: raw.home_team,
      visitor_team: raw.visitor_team,
      stadium: raw.stadium,
      ticket_sale: raw.ticket_sale,
      ticket_links: buildTicketLinks(raw),
    };
  });
}
