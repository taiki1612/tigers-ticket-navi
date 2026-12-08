/**
 * lib/teams.ts
 *
 * 球団ごとのイメージカラー定義（主催チーム別のカレンダー色分け・バッジ・モーダル用）
 * app/globals.css の :root 変数（--team-*）と完全一致させています。
 */

export interface TeamTheme {
  id: string;
  label: string;
  /** 左端アクセントバーや主要アクセントに使う球団メインカラー */
  primary: string;
  /** バッジの背景色 */
  badgeBg: string;
  /** バッジの文字色（コントラストを確保） */
  badgeText: string;
  /** 淡いティント背景 */
  softBg: string;
  /** ダークモーダル上での見やすいアクセント文字色 */
  darkAccentText: string;
  /** ダークモーダル上でのタグ背景色 */
  darkTagBg: string;
  /** ダークモーダル上でのタグ枠線色 */
  darkTagBorder: string;
}

export const TEAM_THEMES: Record<string, TeamTheme> = {
  // ── セ・リーグ ──────────────────────────────────────────────
  T: {
    id: 'T',
    label: '阪神',
    primary: '#FFE201',
    badgeBg: '#FFE201',
    badgeText: '#171717',
    softBg: '#FEFCE8',
    darkAccentText: '#FFE201',
    darkTagBg: 'rgba(255, 226, 1, 0.14)',
    darkTagBorder: 'rgba(255, 226, 1, 0.5)',
  },
  G: {
    id: 'G',
    label: '巨人',
    primary: '#F97709',
    badgeBg: '#F97709',
    badgeText: '#FFFFFF',
    softBg: '#FFF7ED',
    darkAccentText: '#FB923C',
    darkTagBg: 'rgba(249, 119, 9, 0.16)',
    darkTagBorder: 'rgba(249, 119, 9, 0.5)',
  },
  C: {
    id: 'C',
    label: '広島',
    primary: '#FF0000',
    badgeBg: '#FF0000',
    badgeText: '#FFFFFF',
    softBg: '#FEF2F2',
    darkAccentText: '#F87171',
    darkTagBg: 'rgba(255, 0, 0, 0.16)',
    darkTagBorder: 'rgba(255, 0, 0, 0.45)',
  },
  D: {
    id: 'D',
    label: '中日',
    primary: '#1EB2E9',
    badgeBg: '#1EB2E9',
    badgeText: '#FFFFFF',
    softBg: '#F0F9FF',
    darkAccentText: '#38BDF8',
    darkTagBg: 'rgba(30, 178, 233, 0.18)',
    darkTagBorder: 'rgba(30, 178, 233, 0.5)',
  },
  DB: {
    id: 'DB',
    label: 'DeNA',
    primary: '#003F8E',
    badgeBg: '#003F8E',
    badgeText: '#FFFFFF',
    softBg: '#EFF6FF',
    darkAccentText: '#60A5FA',
    darkTagBg: 'rgba(0, 63, 142, 0.35)',
    darkTagBorder: 'rgba(96, 165, 250, 0.5)',
  },
  S: {
    id: 'S',
    label: 'ヤクルト',
    primary: '#98C145',
    badgeBg: '#98C145',
    badgeText: '#171717',
    softBg: '#F7FEE7',
    darkAccentText: '#A3E635',
    darkTagBg: 'rgba(152, 193, 69, 0.18)',
    darkTagBorder: 'rgba(152, 193, 69, 0.5)',
  },

  // ── パ・リーグ ──────────────────────────────────────────────
  H: {
    id: 'H',
    label: 'ソフトバンク',
    primary: '#FCC700',
    badgeBg: '#FCC700',
    badgeText: '#171717',
    softBg: '#FEFCE8',
    darkAccentText: '#FCC700',
    darkTagBg: 'rgba(252, 199, 0, 0.16)',
    darkTagBorder: 'rgba(252, 199, 0, 0.5)',
  },
  Bu: {
    id: 'Bu',
    label: 'オリックス',
    primary: '#A47B01',
    badgeBg: '#A47B01',
    badgeText: '#FFFFFF',
    softBg: '#FEFCE8',
    darkAccentText: '#EAB308',
    darkTagBg: 'rgba(164, 123, 1, 0.24)',
    darkTagBorder: 'rgba(234, 179, 8, 0.5)',
  },
  F: {
    id: 'F',
    label: '日本ハム',
    primary: '#01609A',
    badgeBg: '#01609A',
    badgeText: '#FFFFFF',
    softBg: '#F0F9FF',
    darkAccentText: '#38BDF8',
    darkTagBg: 'rgba(1, 96, 154, 0.32)',
    darkTagBorder: 'rgba(56, 189, 248, 0.5)',
  },
  M: {
    id: 'M',
    label: 'ロッテ',
    primary: '#F2E329',
    badgeBg: '#F2E329',
    badgeText: '#171717',
    softBg: '#FEFCE8',
    darkAccentText: '#F2E329',
    darkTagBg: 'rgba(242, 227, 41, 0.16)',
    darkTagBorder: 'rgba(242, 227, 41, 0.5)',
  },
  L: {
    id: 'L',
    label: '西武',
    primary: '#051E46',
    badgeBg: '#051E46',
    badgeText: '#FFFFFF',
    softBg: '#EFF6FF',
    darkAccentText: '#93C5FD',
    darkTagBg: 'rgba(5, 30, 70, 0.55)',
    darkTagBorder: 'rgba(147, 197, 253, 0.45)',
  },
  E: {
    id: 'E',
    label: '楽天',
    primary: '#870010',
    badgeBg: '#870010',
    badgeText: '#FFFFFF',
    softBg: '#FEF2F2',
    darkAccentText: '#FCA5A5',
    darkTagBg: 'rgba(135, 0, 16, 0.35)',
    darkTagBorder: 'rgba(248, 113, 113, 0.5)',
  },

  // ── その他・未定 ────────────────────────────────────────────
  TBD: {
    id: 'TBD',
    label: '未定',
    primary: '#64748B',
    badgeBg: '#475569',
    badgeText: '#FFFFFF',
    softBg: '#F8FAFC',
    darkAccentText: '#CBD5E1',
    darkTagBg: 'rgba(100, 116, 139, 0.22)',
    darkTagBorder: 'rgba(148, 163, 184, 0.4)',
  },
};

export const DEFAULT_TEAM_THEME: TeamTheme = TEAM_THEMES.TBD;

/** 球団IDからテーマカラー定義を取得する */
export function getTeamTheme(teamId: string | undefined | null): TeamTheme {
  if (!teamId) return DEFAULT_TEAM_THEME;
  return TEAM_THEMES[teamId] ?? DEFAULT_TEAM_THEME;
}

/** 凡例に表示するセ・リーグ遠征球団リスト */
export const CENTRAL_VISITOR_LEGEND_IDS = ['G', 'S', 'DB', 'D', 'C'] as const;
