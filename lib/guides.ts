import fs from 'node:fs';
import path from 'node:path';

export type GuideCategoryId = 'ticket' | 'home' | 'central' | 'pacific' | 'other';

export interface GuideHeading {
  id: string;
  text: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  excerpt: string;
  category: GuideCategoryId;
  categoryLabel: string;
  teamId: string;
  stadiumId?: string;
  region?: string;
  order: number;
}

export interface GuideArticle extends GuideMeta {
  /** H1および内部メモを除去済みのMarkdown本文 */
  content: string;
  /** 本文中の H2 見出し一覧（目次用） */
  headings: GuideHeading[];
}

export interface GuideCategoryInfo {
  id: GuideCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const GUIDE_CATEGORIES: GuideCategoryInfo[] = [
  {
    id: 'ticket',
    label: 'チケットガイド',
    shortLabel: 'チケット',
    description: '初めての方でも迷わない、公式ルートと発売日の確認手順',
  },
  {
    id: 'home',
    label: '本拠地ガイド',
    shortLabel: '本拠地',
    description: '甲子園・京セラドーム大阪など阪神主催球場の観戦ポイント',
  },
  {
    id: 'central',
    label: 'セ・リーグ遠征',
    shortLabel: 'セ・リーグ',
    description: '巨人・ヤクルト・DeNA・中日・広島のビジター遠征ガイド',
  },
  {
    id: 'pacific',
    label: 'パ・リーグ遠征（交流戦）',
    shortLabel: 'パ・リーグ',
    description: '2027年セ・パ交流戦で阪神が訪れるパ・リーグ球場ガイド',
  },
];

interface SlugPreset {
  category: GuideCategoryId;
  teamId: string;
  stadiumId?: string;
  region?: string;
  order: number;
}

const GUIDE_PRESETS: Record<string, SlugPreset> = {
  'article-01-how-to-buy-tickets': {
    category: 'ticket',
    teamId: 'T',
    region: 'チケット購入の基本',
    order: 10,
  },
  koshien_stadium_guide_2027: {
    category: 'home',
    teamId: 'T',
    stadiumId: 'koshien',
    region: '兵庫・西宮',
    order: 20,
  },
  kyocera_dome_osaka_guide_2027: {
    category: 'home',
    teamId: 'T',
    stadiumId: 'kyosera',
    region: '大阪・ドーム前',
    order: 21,
  },
  tokyo_dome_guide_2027: {
    category: 'central',
    teamId: 'G',
    stadiumId: 'tokyo',
    region: '東京・水道橋',
    order: 30,
  },
  jingu_stadium_guide_2027: {
    category: 'central',
    teamId: 'S',
    stadiumId: 'jingu',
    region: '東京・外苑前',
    order: 31,
  },
  yokohama_stadium_guide_2027: {
    category: 'central',
    teamId: 'DB',
    stadiumId: 'yokohama',
    region: '神奈川・関内',
    order: 32,
  },
  vantelin_dome_nagoya_guide_2027: {
    category: 'central',
    teamId: 'D',
    stadiumId: 'nagoya',
    region: '愛知・名古屋',
    order: 33,
  },
  mazda_stadium_hiroshima_guide_2027: {
    category: 'central',
    teamId: 'C',
    stadiumId: 'mazda',
    region: '広島・広島駅',
    order: 34,
  },
  escon_field_hokkaido_guide_2027: {
    category: 'pacific',
    teamId: 'F',
    stadiumId: 'escon',
    region: '北海道・北広島',
    order: 40,
  },
  rakuten_mobile_park_miyagi_guide_2027: {
    category: 'pacific',
    teamId: 'E',
    stadiumId: 'rakuten',
    region: '宮城・仙台',
    order: 41,
  },
  belluna_dome_guide_2027: {
    category: 'pacific',
    teamId: 'L',
    stadiumId: 'seibu',
    region: '埼玉・所沢',
    order: 42,
  },
};

const CATEGORY_LABEL_MAP: Record<GuideCategoryId, string> = {
  ticket: 'チケットガイド',
  home: '本拠地',
  central: 'セ・リーグ',
  pacific: 'パ・リーグ（交流戦）',
  other: '観戦ガイド',
};

const GUIDES_DIR = path.join(process.cwd(), 'content', 'guides');

/** Markdown 記号を除去してプレーンテキスト化する */
function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/^#+\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 下書き用の内部メモ（## 実装メモ 等）が含まれていた場合に安全に除去する
 */
function sanitizeRawMarkdown(raw: string): string {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const memoIndex = normalized.search(/\n---\s*\n+##\s*実装メモ|\n##\s*実装メモ/);
  if (memoIndex !== -1) {
    return normalized.slice(0, memoIndex).trim();
  }
  return normalized;
}

/** Markdown テキストからタイトル・概要・H2見出し一覧・本文を抽出する */
function parseGuideMarkdown(slug: string, rawInput: string): GuideArticle {
  const raw = sanitizeRawMarkdown(rawInput);
  const lines = raw.split('\n');

  let title = slug;
  let titleLineIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('# ')) {
      title = stripMarkdown(trimmed.slice(2));
      titleLineIndex = i;
      break;
    }
  }

  // H1行を本文から取り除く（ページ上部のヒーロー見出しとして独立描画するため）
  const bodyLines =
    titleLineIndex >= 0
      ? [...lines.slice(0, titleLineIndex), ...lines.slice(titleLineIndex + 1)]
      : lines;

  const content = bodyLines.join('\n').trim();

  // 冒頭の導入段落を抜粋として取得
  const paragraphs = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(
      (block) =>
        block.length > 0 &&
        !block.startsWith('#') &&
        !block.startsWith('|') &&
        !block.startsWith('-') &&
        !block.startsWith('---')
    );

  const rawExcerpt = paragraphs[0] ? stripMarkdown(paragraphs[0]) : '';
  const excerpt =
    rawExcerpt.length > 130 ? `${rawExcerpt.slice(0, 128)}…` : rawExcerpt;

  // H2見出し一覧を抽出（ページ内目次用）
  const headings: GuideHeading[] = [];
  content.split('\n').forEach((line) => {
    const match = line.trim().match(/^##\s+(.+)$/);
    if (match) {
      headings.push({
        id: `section-${headings.length + 1}`,
        text: stripMarkdown(match[1]),
      });
    }
  });

  const preset = GUIDE_PRESETS[slug] ?? {
    category: 'other' as GuideCategoryId,
    teamId: 'T',
    order: 99,
  };

  return {
    slug,
    title,
    excerpt,
    category: preset.category,
    categoryLabel: CATEGORY_LABEL_MAP[preset.category],
    teamId: preset.teamId,
    stadiumId: preset.stadiumId,
    region: preset.region,
    order: preset.order,
    content,
    headings,
  };
}

/** content/guides/ 内の全スラッグ一覧を取得する */
export function getAllGuideSlugs(): string[] {
  if (!fs.existsSync(GUIDES_DIR)) return [];
  return fs
    .readdirSync(GUIDES_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

/** 全記事のメタデータを表示順で取得する */
export function getAllGuides(): GuideMeta[] {
  return getAllGuideSlugs()
    .map((slug) => {
      const article = getGuideBySlug(slug);
      if (!article) return null;
      const { content: _content, headings: _headings, ...meta } = article;
      return meta;
    })
    .filter((item): item is GuideMeta => item !== null)
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

/** スラッグから記事詳細を取得する（存在しない場合は null） */
export function getGuideBySlug(slug: string): GuideArticle | null {
  // パストラバーサル防止
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) return null;
  const filePath = path.join(GUIDES_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  return parseGuideMarkdown(slug, raw);
}

/** 関連ガイドを最大 limit 件取得する */
export function getRelatedGuides(currentSlug: string, limit = 3): GuideMeta[] {
  const all = getAllGuides();
  const current = all.find((g) => g.slug === currentSlug);
  const others = all.filter((g) => g.slug !== currentSlug);

  if (!current) return others.slice(0, limit);

  // 同じカテゴリを優先し、さらにチケットガイド（未選択時）を混ぜる
  const sameCategory = others.filter((g) => g.category === current.category);
  const ticketGuide =
    current.category !== 'ticket'
      ? others.filter((g) => g.category === 'ticket')
      : [];
  const rest = others.filter(
    (g) => g.category !== current.category && g.category !== 'ticket'
  );

  return [...ticketGuide, ...sameCategory, ...rest].slice(0, limit);
}
