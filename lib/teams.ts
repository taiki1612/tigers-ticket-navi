/**
 * lib/teams.ts
 *
 * 球団ごとのイメージカラー定義（主催チーム別のカレンダー色分け・バッジ・モーダル用）
 */

export interface TeamTheme {
  id: string;
  label: string;
  /** 左端アクセントバーや主要アクセントに使う球団メインカラー */
  primary: string;
  /** バッジの背景色 */
  badgeBg: string;
  /** バッジの文字色 */
  badgeText: string;
  /** 淡いティント背景（必要に応じて使用） */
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
    primary: '#FFE100',
    badgeBg: '#FFE100',
    badgeText: '#171717',
    softBg: '#FEFCE8',
    darkAccentText: '#FDE047',
    darkTagBg: 'rgba(255, 225, 0, 0.14)',
    darkTagBorder: 'rgba(255, 225, 0, 0.45)',
  },
  G: {
    id: 'G',
    label: '巨人',
    primary: '#F97316',
    badgeBg: '#F97316',
    badgeText: '#FFFFFF',
    softBg: '#FFF7ED',
    darkAccentText: '#FB923C',
    darkTagBg: 'rgba(249, 115, 22, 0.16)',
    darkTagBorder: 'rgba(249, 115, 22, 0.45)',
  },
  S: {
    id: 'S',
    label: 'ヤクルト',
    primary: '#059669',
    badgeBg: '#1E3A8A',
    badgeText: '#FFFFFF',
    softBg: '#ECFDF5',
    darkAccentText: '#34D399',
    darkTagBg: 'rgba(5, 150, 105, 0.18)',
    darkTagBorder: 'rgba(5, 150, 105, 0.45)',
  },
  DB: {
    id: 'DB',
    label: 'DeNA',
    primary: '#2563EB',
    badgeBg: '#2563EB',
    badgeText: '#FFFFFF',
    softBg: '#EFF6FF',
    darkAccentText: '#60A5FA',
    darkTagBg: 'rgba(37, 99, 235, 0.18)',
    darkTagBorder: 'rgba(37, 99, 235, 0.45)',
  },
  D: {
    id: 'D',
    label: '中日',
    primary: '#0284C7',
    badgeBg: '#0284C7',
    badgeText: '#FFFFFF',
    softBg: '#F0F9FF',
    darkAccentText: '#38BDF8',
    darkTagBg: 'rgba(2, 132, 199, 0.18)',
    darkTagBorder: 'rgba(2, 132, 199, 0.45)',
  },
  C: {
    id: 'C',
    label: '広島',
    primary: '#DC2626',
    badgeBg: '#DC2626',
    badgeText: '#FFFFFF',
    softBg: '#FEF2F2',
    darkAccentText: '#F87171',
    darkTagBg: 'rgba(220, 38, 38, 0.18)',
    darkTagBorder: 'rgba(220, 38, 38, 0.45)',
  },

  // ── パ・リーグ ──────────────────────────────────────────────
  H: {
    id: 'H',
    label: 'ソフトバンク',
    primary: '#EAB308',
    badgeBg: '#CA8A04',
    badgeText: '#FFFFFF',
    softBg: '#FEFCE8',
    darkAccentText: '#FACC15',
    darkTagBg: 'rgba(234, 179, 8, 0.16)',
    darkTagBorder: 'rgba(234, 179, 8, 0.45)',
  },
  Bu: {
    id: 'Bu',
    label: 'オリックス',
    primary: '#1E3A8A',
    badgeBg: '#1E3A8A',
    badgeText: '#FFFFFF',
    softBg: '#EFF6FF',
    darkAccentText: '#93C5FD',
    darkTagBg: 'rgba(30, 58, 138, 0.28)',
    darkTagBorder: 'rgba(96, 165, 250, 0.45)',
  },
  M: {
    id: 'M',
    label: 'ロッテ',
    primary: '#18181B',
    badgeBg: '#18181B',
    badgeText: '#FFFFFF',
    softBg: '#F4F4F5',
    darkAccentText: '#E4E4E7',
    darkTagBg: 'rgba(113, 113, 122, 0.25)',
    darkTagBorder: 'rgba(161, 161, 170, 0.45)',
  },
  E: {
    id: 'E',
    label: '楽天',
    primary: '#991B1B',
    badgeBg: '#991B1B',
    badgeText: '#FFFFFF',
    softBg: '#FEF2F2',
    darkAccentText: '#FCA5A5',
    darkTagBg: 'rgba(153, 27, 27, 0.24)',
    darkTagBorder: 'rgba(248, 113, 113, 0.45)',
  },
  L: {
    id: 'L',
    label: '西武',
    primary: '#1D4ED8',
    badgeBg: '#1E40AF',
    badgeText: '#FFFFFF',
    softBg: '#EFF6FF',
    darkAccentText: '#93C5FD',
    darkTagBg: 'rgba(29, 78, 216, 0.22)',
    darkTagBorder: 'rgba(96, 165, 250, 0.45)',
  },
  F: {
    id: 'F',
    label: '日本ハム',
    primary: '#0369A1',
    badgeBg: '#0369A1',
    badgeText: '#FFFFFF',
    softBg: '#F0F9FF',
    darkAccentText: '#7DD3FC',
    darkTagBg: 'rgba(3, 105, 161, 0.22)',
    darkTagBorder: 'rgba(56, 189, 248, 0.45)',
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
