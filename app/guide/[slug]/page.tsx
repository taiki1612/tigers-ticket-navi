import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  List,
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
    <div className="min-h-dvh flex flex-col bg-[#FAFAFA]">
      <SiteHeader activePath="/guide" />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
        {/* パンくずリスト */}
        <nav
          aria-label="パンくずリスト"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#71717A]"
        >
          <Link
            href="/"
            className="hover:text-[#09090B] transition-colors duration-150"
          >
            ホーム
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#D4D4D8] shrink-0" />
          <Link
            href="/guide"
            className="hover:text-[#09090B] transition-colors duration-150"
          >
            遠征ガイド
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#D4D4D8] shrink-0" />
          <span className="text-[#09090B] font-medium truncate max-w-[220px] sm:max-w-md">
            {guide.title}
          </span>
        </nav>

        {/* 記事本体カード */}
        <article className="overflow-hidden rounded-lg bg-white border border-[#E4E4E7] shadow-level-1">
          {/* 球団カラーアクセントライン */}
          <div className="h-1 w-full" style={{ backgroundColor: theme.primary }} />

          {/* 記事ヘッダー */}
          <header className="px-5 sm:px-8 pt-6 sm:pt-8 pb-6 border-b border-[#E4E4E7]">
            <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold leading-tight"
                style={{
                  backgroundColor: theme.badgeBg,
                  color: theme.badgeText,
                }}
              >
                {guide.categoryLabel}
              </span>
              {guide.region && (
                <span className="tabular-mono text-xs text-[#71717A]">
                  {guide.region}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.25] text-[#09090B]">
              {guide.title}
            </h1>
          </header>

          {/* 記事ボディ */}
          <div className="px-5 sm:px-8 py-6 sm:py-8">
            {/* 目次 */}
            {guide.headings.length > 0 && (
              <nav
                aria-label="この記事の目次"
                className="mb-8 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-5"
              >
                <p className="flex items-center gap-2 text-xs font-semibold text-[#09090B] mb-3">
                  <List className="h-4 w-4 text-[#52525B]" />
                  <span>この記事の目次</span>
                </p>
                <ol className="space-y-1.5 text-sm">
                  {guide.headings.map((heading, idx) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="inline-flex items-baseline gap-2.5 text-[#52525B] hover:text-[#09090B] transition-colors duration-150"
                      >
                        <span className="tabular-mono text-xs text-[#71717A]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="hover:underline underline-offset-4">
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
              <div className="mt-10 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#09090B]">
                    球場周辺の宿泊・ホテル検索
                  </p>
                  {hotelInfo.isVisitorRecommend && (
                    <span className="rounded-full bg-[#FEFCE8] border border-[#FDE047] px-2.5 py-0.5 text-[11px] font-medium text-[#09090B]">
                      遠征におすすめ
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#09090B]">
                      {hotelInfo.stadiumName}周辺のホテルを探す
                    </p>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      対象エリア目安：{hotelInfo.areaText}
                    </p>
                  </div>
                  <a
                    href={hotelInfo.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md bg-[#FFE201] text-[#0A0A0A] hover:bg-[#F5D800] border border-[#EAB308]/30 px-4 py-2.5 min-h-[44px] sm:min-h-[40px] text-sm font-semibold transition-colors duration-150"
                  >
                    <span>空室・料金を見る</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>

                <p className="text-[11px] text-[#71717A]">
                  PR・{hotelInfo.serviceName}
                </p>
              </div>
            )}

            {/* 記事末尾の回遊導線 */}
            <div className="mt-10 pt-6 border-t border-[#E4E4E7] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/guide"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-white text-[#09090B] border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:border-[#18181B] px-4 py-2.5 min-h-[44px] text-sm font-medium transition-colors duration-150"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>記事一覧へ戻る</span>
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A0A0A] text-white hover:bg-[#27272A] px-4 py-2.5 min-h-[44px] text-sm font-medium transition-colors duration-150"
              >
                <CalendarDays className="h-4 w-4 text-[#FFE201]" />
                <span>試合日程カレンダーを見る</span>
              </Link>
            </div>
          </div>
        </article>

        {/* 関連ガイド */}
        {relatedGuides.length > 0 && (
          <section className="mt-10 sm:mt-12">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-[3px] rounded-full bg-[#FFE201]"
              />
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
                    className="group flex flex-col justify-between rounded-lg bg-white border border-[#E4E4E7] border-l-4 p-4 shadow-level-1 hover:border-[#18181B] transition-colors duration-150"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span
                          className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: relTheme.badgeBg,
                            color: relTheme.badgeText,
                          }}
                        >
                          {rel.categoryLabel}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold leading-[1.4] text-[#09090B] group-hover:text-[#52525B] transition-colors duration-150">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#52525B] group-hover:text-[#09090B] transition-colors duration-150">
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
