import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  Hotel,
  List,
  MapPin,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { GuideMarkdown } from '@/components/GuideMarkdown';
import {
  getAllGuideSlugs,
  getGuideBySlug,
  getRelatedGuides,
} from '@/lib/guides';
import { getTeamTheme } from '@/lib/teams';
import { getStadiumHotelLink } from '@/lib/affiliate';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return {
      title: '記事が見つかりません | 阪神チケットナビ',
    };
  }
  return {
    title: `${guide.title} | 阪神チケットナビ`,
    description: guide.excerpt,
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const theme = getTeamTheme(guide.teamId);
  const hotelInfo = guide.stadiumId ? getStadiumHotelLink(guide.stadiumId) : null;
  const relatedGuides = getRelatedGuides(guide.slug, 3);

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50/70">
      <SiteHeader activePath="/guide" />

      <main className="flex-1 mx-auto w-full max-w-4xl px-3 sm:px-6 py-6 sm:py-8">
        {/* パンくずリスト */}
        <nav
          aria-label="パンくずリスト"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link href="/" className="hover:text-neutral-950 transition-colors">
            ホーム
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          <Link href="/guide" className="hover:text-neutral-950 transition-colors">
            観戦・遠征ガイド
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          <span className="text-slate-700 font-bold truncate max-w-[220px] sm:max-w-md">
            {guide.title}
          </span>
        </nav>

        {/* 記事本体カード */}
        <article className="overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          {/* 球団カラーアクセントバー */}
          <div className="h-2 w-full" style={{ backgroundColor: theme.primary }} />

          {/* 記事ヘッダー */}
          <header className="px-5 sm:px-8 md:px-10 pt-6 sm:pt-8 pb-6 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-black leading-none"
                style={{
                  backgroundColor: theme.badgeBg,
                  color: theme.badgeText,
                }}
              >
                {guide.categoryLabel}
              </span>
              {guide.region && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  <MapPin className="h-3 w-3 text-slate-400" />
                  <span>{guide.region}</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-neutral-950 leading-snug tracking-tight">
              {guide.title}
            </h1>
          </header>

          {/* 記事ボディ */}
          <div className="px-5 sm:px-8 md:px-10 py-6 sm:py-8">
            {/* 目次 */}
            {guide.headings.length > 0 && (
              <nav
                aria-label="この記事の目次"
                className="mb-8 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5"
              >
                <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-900 mb-3">
                  <List className="h-4 w-4 text-neutral-700" />
                  <span>この記事の目次</span>
                </p>
                <ol className="space-y-1.5 text-sm">
                  {guide.headings.map((heading, idx) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="inline-flex items-baseline gap-2 text-slate-700 hover:text-neutral-950 font-semibold transition-colors"
                      >
                        <span className="text-xs font-black text-slate-400 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span className="underline decoration-slate-300 underline-offset-4 hover:decoration-[#FFE201] hover:decoration-2">
                          {heading.text}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Markdown 本文 */}
            <GuideMarkdown content={guide.content} headings={guide.headings} />

            {/* 球場周辺ホテル検索リンク（設定済み球場のみ表示） */}
            {hotelInfo && (
              <div className="mt-10 rounded-2xl bg-neutral-950 p-5 sm:p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-xs font-bold text-[#FFE201] flex items-center gap-1.5">
                    <Hotel className="h-4 w-4" />
                    <span>球場周辺の宿泊・ホテル検索</span>
                  </p>
                  {hotelInfo.isVisitorRecommend && (
                    <span className="text-[11px] font-bold text-amber-200 bg-amber-950/70 border border-amber-800/80 rounded-full px-2.5 py-0.5">
                      遠征応援におすすめ
                    </span>
                  )}
                </div>

                <a
                  href={hotelInfo.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-900 hover:border-[#FFE201] p-4 transition-all"
                >
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-black text-white group-hover:text-[#FFE201] transition-colors">
                      {hotelInfo.stadiumName}周辺のホテルを探す（{hotelInfo.serviceName}）
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      対象エリア目安：{hotelInfo.areaText}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FFE201] px-4 py-2 text-xs font-black text-neutral-950 group-hover:bg-yellow-300 transition-colors">
                    <span>空室・料金を見る</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </a>
              </div>
            )}

            {/* 記事末尾の回遊導線（一覧へ戻る + 試合日程カレンダーを見る） */}
            <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/guide"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-neutral-900 bg-white px-5 py-3.5 text-sm font-black text-neutral-950 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>記事一覧へ戻る</span>
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFE201] px-5 py-3.5 text-sm font-black text-neutral-950 hover:bg-yellow-300 transition-colors shadow-xs"
              >
                <CalendarDays className="h-4 w-4" />
                <span>試合日程カレンダーを見る</span>
              </Link>
            </div>
          </div>
        </article>

        {/* 関連ガイド */}
        {relatedGuides.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 text-base sm:text-lg font-black text-neutral-950">
              <span className="inline-block h-5 w-1.5 rounded-full bg-[#FFE201] ring-1 ring-neutral-900/15" />
              <span>あわせて読みたい観戦・遠征ガイド</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedGuides.map((rel) => {
                const relTheme = getTeamTheme(rel.teamId);
                return (
                  <Link
                    key={rel.slug}
                    href={`/guide/${rel.slug}`}
                    style={{ borderLeftColor: relTheme.primary }}
                    className="group flex flex-col justify-between rounded-xl bg-white border border-slate-200 border-l-4 p-4 hover:shadow-md transition-all"
                  >
                    <div>
                      <span
                        className="inline-block rounded px-2 py-0.5 text-[10px] font-black mb-2"
                        style={{
                          backgroundColor: relTheme.badgeBg,
                          color: relTheme.badgeText,
                        }}
                      >
                        {rel.categoryLabel}
                      </span>
                      <h3 className="text-sm font-black text-neutral-950 leading-snug group-hover:text-neutral-700">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-neutral-950">
                      <span>記事を読む</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
