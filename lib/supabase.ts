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
  isPrimary?: boolean;
}

const HANSHIN_ID = 'T';

/** ローチケの汎用チケットリンク（球場等で可変） */
const LAWSON_TICKET_URL = 'https://l-tike.com/baseball/';

/** 甲子園チケット公式 */
const KOSHIEN_TICKET_URL = 'https://hanshin.co.jp/koshientiket/';

function buildTicketLinks(game: GameRaw): TicketLink[] {
  const links: TicketLink[] = [];
  const isHome = game.home_team_id === HANSHIN_ID;

  if (isHome) {
    // ホーム試合: 甲子園チケット or 京セラ（オリックスとの主催試合）
    links.push({
      label: '阪神チケット（公式）',
      url: KOSHIEN_TICKET_URL,
      isPrimary: true,
    });
  } else {
    // アウェイ試合: 相手球団チケット
    const opponentTeam = game.home_team;
    if (opponentTeam.ticket_url) {
      links.push({
        label: `${opponentTeam.ticket_site_name ?? opponentTeam.name}（公式）`,
        url: opponentTeam.ticket_url,
        isPrimary: true,
      });
    }
  }

  // ローソンチケット（共通）
  links.push({
    label: 'ローチケ',
    url: LAWSON_TICKET_URL,
  });

  return links;
}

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
