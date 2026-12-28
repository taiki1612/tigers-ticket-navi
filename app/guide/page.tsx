import Link from 'next/link';
import type { Metadata } from 'next';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import {
  getAllGuides,
  GUIDE_CATEGORIES,
  type GuideMeta,
} from '@/lib/guides';
import { getTeamTheme } from '@/lib/teams';

export const metadata: Metadata = {
  title: '観戦・遠征ガイド | 阪神チケットナビ',
  description:
    '阪神タイガースのチケット購入方法や発売日の調べ方、甲子園・京セラドーム大阪・セ・パ各球場の2027年日程・アクセス・おすすめホテルエリアをまとめた観戦・遠征ガイドです。',
};

function GuideCard({ guide }: { guide: GuideMeta }) {
  const theme = getTeamTheme(guide.teamId);

  return (
    <Link
      href={`/guide/${guide.slug}`}
      style={{ borderLeftColor: theme.primary }}
      className="group flex flex-col justify-between rounded-lg bg-white border border-[#E4E4E7] border-l-4 p-6 shadow-level-1 hover:border-[#18181B] transition-colors duration-150"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight"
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

        <h3 className="text-[20px] font-bold leading-[1.35] tracking-normal text-[#09090B] mb-2.5 group-hover:text-[#52525B] transition-colors duration-150">
          {guide.title}
        </h3>

        <p className="text-sm leading-[1.6] text-[#52525B] line-clamp-3">
          {guide.excerpt}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-[#E4E4E7] flex items-center justify-between text-xs font-medium text-[#09090B]">
        <span>ガイドを読む</span>
        <ChevronRight className="h-4 w-4 text-[#71717A] group-hover:text-[#09090B] transition-colors duration-150" />
      </div>
    </Link>
  );
}

export default function GuideListPage() {
  const guides = getAllGuides();

  const groupedSections = GUIDE_CATEGORIES.map((cat) => ({
    ...cat,
    items: guides.filter((g) => g.category === cat.id),
  })).filter((section) => section.items.length > 0);

  const otherGuides = guides.filter((g) => g.category === 'other');

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAFAFA]">
      <SiteHeader activePath="/guide" />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-10 sm:py-14">
        {/* ページヘッダー */}
        <section className="pb-8 sm:pb-10 border-b border-[#E4E4E7] mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E4E4E7] px-3 py-1 text-xs font-medium text-[#09090B] tabular-mono mb-4">
            <span
              className="h-2 w-2 rounded-full bg-[#FFE201]"
              aria-hidden="true"
            />
            <span>2027年シーズン対応・全{guides.length}記事</span>
          </div>

          <h1 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.25] text-[#09090B] mb-3">
            観戦・遠征ガイド
          </h1>
          <p className="text-sm text-[#52525B] leading-[1.6] max-w-2xl">
            阪神タイガースのチケット購入方法や発売日の調べ方から、甲子園・京セラドーム大阪・セ・リーグおよび交流戦ビジター球場の2027年日程・行き方・宿泊エリアまでまとめて確認できます。
          </p>

          {/* カテゴリジャンプナビ */}
          <div className="mt-6 flex flex-wrap gap-2">
            {groupedSections.map((section) => (
              <a
                key={section.id}
                href={`#cat-${section.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E4E4E7] hover:border-[#18181B] px-3.5 min-h-[36px] text-xs font-medium text-[#09090B] transition-colors duration-150"
              >
                <span>{section.shortLabel}</span>
                <span className="tabular-mono text-[11px] text-[#71717A]">
                  {section.items.length}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* カテゴリ別記事一覧 */}
        <div className="space-y-12">
          {groupedSections.map((section) => (
            <section
              key={section.id}
              id={`cat-${section.id}`}
              className="scroll-mt-20"
            >
              <div className="mb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-3 border-b border-[#E4E4E7]">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-[3px] rounded-full bg-[#FFE201]"
                  />
                  <h2 className="text-lg sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
                    {section.label}
                  </h2>
                  <span className="tabular-mono rounded-full bg-[#F4F4F5] px-2 py-0.5 text-xs font-medium text-[#52525B]">
                    {section.items.length}件
                  </span>
                </div>
                <p className="text-xs text-[#71717A]">{section.description}</p>
              </div>

              <div
                className={`grid gap-4 ${
                  section.items.length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {section.items.map((guide) => (
                  <GuideCard key={guide.slug} guide={guide} />
                ))}
              </div>
            </section>
          ))}

          {otherGuides.length > 0 && (
            <section>
              <div className="mb-5 flex items-center gap-2.5 pb-3 border-b border-[#E4E4E7]">
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-[3px] rounded-full bg-[#FFE201]"
                />
                <h2 className="text-lg sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
                  その他の観戦ガイド
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherGuides.map((guide) => (
                  <GuideCard key={guide.slug} guide={guide} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* カレンダー導線 */}
        <section className="mt-12 sm:mt-14">
          <div className="rounded-lg bg-white border border-[#E4E4E7] shadow-level-1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="tabular-mono text-xs text-[#71717A]">
                2027年シーズン 試合スケジュール
              </p>
              <h2 className="text-lg sm:text-[20px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
                試合日程・チケット発売日をカレンダーで確認する
              </h2>
              <p className="text-sm text-[#52525B] leading-[1.6]">
                各試合をタップすると、公式チケット購入リンクや球場周辺のホテル検索へすぐ移動できます。
              </p>
            </div>
            <Link
              href="/"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-[#FFE201] text-[#0A0A0A] hover:bg-[#F5D800] border border-[#EAB308]/30 px-4 py-2.5 min-h-[44px] sm:min-h-[40px] text-sm font-semibold transition-colors duration-150"
            >
              <CalendarDays className="h-4 w-4" />
              <span>試合日程カレンダーを見る</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
