import Link from 'next/link';
import type { Metadata } from 'next';
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  MapPin,
  Ticket,
} from 'lucide-react';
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
  const isTicketGuide = guide.category === 'ticket';

  return (
    <Link
      href={`/guide/${guide.slug}`}
      style={{ borderLeftColor: theme.primary }}
      className={`group flex flex-col justify-between rounded-2xl border border-l-4 p-5 transition-all hover:shadow-md active:scale-[0.99] ${
        isTicketGuide
          ? 'bg-gradient-to-br from-yellow-50/90 via-white to-white border-yellow-300/80 hover:border-yellow-400'
          : 'bg-white border-slate-200/90 hover:border-neutral-300'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-black leading-tight"
            style={{
              backgroundColor: theme.badgeBg,
              color: theme.badgeText,
            }}
          >
            {isTicketGuide && <Ticket className="h-3 w-3 shrink-0" />}
            <span>{guide.categoryLabel}</span>
          </span>
          {guide.region && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              {!isTicketGuide && <MapPin className="h-3 w-3 text-slate-400" />}
              <span>{guide.region}</span>
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-black text-neutral-950 leading-snug mb-2.5 group-hover:text-neutral-700 transition-colors">
          {guide.title}
        </h3>

        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
          {guide.excerpt}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-neutral-900">
        <span>ガイドを読む</span>
        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-neutral-950 group-hover:translate-x-0.5 transition-all" />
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
    <div className="min-h-dvh flex flex-col bg-slate-50/70">
      <SiteHeader activePath="/guide" />

      <main className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-6 py-6 sm:py-8">
        {/* ヒーローセクション */}
        <section className="relative overflow-hidden rounded-2xl bg-neutral-950 text-white shadow-sm mb-8">
          <div className="h-1.5 w-full bg-[#FFE201]" />
          <div className="p-6 sm:p-8 md:p-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE201] px-3 py-1 text-xs font-black text-neutral-950 mb-4">
              <BookOpen className="h-3.5 w-3.5" />
              <span>2027シーズン対応・全{guides.length}記事</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-3">
              観戦・遠征ガイド
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              阪神タイガースのチケットの買い方・発売日の調べ方から、甲子園・京セラドーム大阪・セ・リーグおよび交流戦ビジター球場の2027年日程・行き方・宿泊エリアまでまとめて確認できます。
            </p>

            {/* カテゴリジャンプナビ */}
            <div className="mt-6 flex flex-wrap gap-2">
              {groupedSections.map((section) => (
                <a
                  key={section.id}
                  href={`#cat-${section.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 border border-neutral-700 hover:border-[#FFE201] hover:text-[#FFE201] px-3.5 py-1.5 text-xs font-bold text-slate-200 transition-colors"
                >
                  <span>{section.shortLabel}</span>
                  <span className="rounded-full bg-neutral-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {section.items.length}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* カテゴリ別記事一覧 */}
        <div className="space-y-10">
          {groupedSections.map((section) => (
            <section
              key={section.id}
              id={`cat-${section.id}`}
              className="scroll-mt-24"
            >
              <div className="mb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1 border-b border-slate-200/80 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-5 w-1.5 rounded-full bg-[#FFE201] ring-1 ring-neutral-900/15" />
                  <h2 className="text-lg sm:text-xl font-black text-neutral-950 tracking-tight">
                    {section.label}
                  </h2>
                  <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-bold text-[#FFE201]">
                    {section.items.length}件
                  </span>
                </div>
                <p className="text-xs text-slate-500">{section.description}</p>
              </div>

              <div
                className={`grid gap-4 ${
                  section.items.length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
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
              <div className="mb-4 flex items-center gap-2.5 border-b border-slate-200/80 pb-2.5">
                <span className="inline-block h-5 w-1.5 rounded-full bg-[#FFE201]" />
                <h2 className="text-lg sm:text-xl font-black text-neutral-950">
                  その他の観戦ガイド
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {otherGuides.map((guide) => (
                  <GuideCard key={guide.slug} guide={guide} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* カレンダー導線バナー */}
        <section className="mt-12 rounded-2xl bg-neutral-950 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-bold text-[#FFE201] mb-1">
              2027年シーズン 試合スケジュール
            </p>
            <h2 className="text-lg sm:text-xl font-black text-white">
              試合日程・チケット発売日をカレンダーで確認する
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              各試合をタップすると、公式チケット購入リンクや球場周辺ホテル検索へすぐ移動できます。
            </p>
          </div>
          <Link
            href="/"
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#FFE201] px-5 py-3 text-sm font-black text-neutral-950 hover:bg-yellow-300 transition-colors shadow-sm"
          >
            <CalendarDays className="h-4 w-4" />
            <span>試合日程カレンダーを見る</span>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
