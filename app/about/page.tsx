import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, BookOpen, CalendarDays, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: '運営者情報・お問い合わせ | 阪神チケットナビ',
  description:
    '阪神チケットナビ（hanshin-tnavi.com）の運営者情報、サイトの目的・編集方針、お問い合わせ方法のご案内です。',
};

export default function AboutPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-[#FAFAFA]">
      <SiteHeader activePath="/about" />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#52525B] hover:text-[#09090B] transition-colors duration-150"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>試合日程カレンダーへ戻る</span>
          </Link>
        </div>

        <article className="overflow-hidden rounded-lg bg-white border border-[#E4E4E7] shadow-level-1">
          <div className="h-1 w-full bg-[#FFE201]" />

          <div className="p-6 sm:p-8">
            <header className="pb-6 mb-8 border-b border-[#E4E4E7]">
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.25] text-[#09090B]">
                運営者情報・お問い合わせ
              </h1>
              <p className="mt-2 text-xs text-[#71717A] tabular-mono">
                阪神チケットナビ（https://hanshin-tnavi.com）
              </p>
            </header>

            <div className="space-y-8 text-sm leading-[1.75] text-[#27272A]">
              {/* サイト概要 */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B] border-b border-[#E4E4E7] pb-2">
                  1. サイト概要
                </h2>
                <dl className="divide-y divide-[#E4E4E7] rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-semibold text-[#09090B]">サイト名</dt>
                    <dd className="sm:col-span-2 text-[#27272A]">
                      阪神チケットナビ
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-semibold text-[#09090B]">サイトURL</dt>
                    <dd className="sm:col-span-2 tabular-mono text-[#27272A] break-all">
                      https://hanshin-tnavi.com
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-semibold text-[#09090B]">運営者</dt>
                    <dd className="sm:col-span-2 text-[#27272A]">
                      阪神チケットナビ運営者（個人運営）
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-semibold text-[#09090B]">主な内容</dt>
                    <dd className="sm:col-span-2 text-[#27272A]">
                      阪神タイガースの試合日程・公式チケット発売情報カレンダー、およびホーム・ビジター各球場の観戦・遠征ガイドの提供
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 運営目的・編集方針 */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B] border-b border-[#E4E4E7] pb-2">
                  2. 運営目的・編集方針
                </h2>
                <p>
                  「阪神チケットナビ」は、阪神タイガースの試合観戦やビジター遠征を計画するファンに向けて、試合日程・主催球団ごとの公式チケット購入窓口・球場へのアクセスや周辺宿泊エリアを分かりやすく整理することを目的に運営している非公式のファンサイトです。
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-[#52525B] pl-1">
                  <li>
                    チケット購入リンクは各球団およびプレイガイドの公式販売ルートのみをご案内し、転売サイト等は紹介していません。
                  </li>
                  <li>
                    試合日程・開始時間・チケット発売日などの未発表情報については、推測で記載せず公式発表があり次第順次反映する方針をとっています。
                  </li>
                  <li>
                    遠征時のホテル探しなど利便性向上のため、一部ページにてアフィリエイトプログラム（提携リンク）を利用しています。
                  </li>
                </ul>
                <p className="text-xs text-[#52525B] bg-[#FAFAFA] p-3.5 rounded-lg border border-[#E4E4E7]">
                  ※当サイトは阪神タイガース、日本野球機構（NPB）、各球団および関連企業とは一切関係のない個人運営のWebサイトです。最新の公式発表は必ず各球団公式サイトにてご確認ください。
                </p>
              </section>

              {/* お問い合わせ */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B] border-b border-[#E4E4E7] pb-2">
                  3. お問い合わせ
                </h2>
                <p>
                  当サイトの掲載情報（試合日程・球場アクセス・リンク切れ等）に関する訂正のご連絡、著作権・権利関係のお問い合わせ、その他サイト運営に関するご連絡は、お問い合わせ窓口より受け付けております。
                </p>
                <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-2 text-xs sm:text-sm text-[#52525B]">
                  <p className="font-semibold text-[#09090B]">
                    お問い合わせ時のご注意
                  </p>
                  <ul className="list-disc list-inside space-y-1 pl-1">
                    <li>
                      チケットの予約・購入・キャンセル・払い戻しに関するお問い合わせは、各球団または購入先の公式プレイガイドへ直接ご連絡ください。
                    </li>
                    <li>
                      宿泊施設の予約・料金・キャンセル等については、ご利用の予約サイトまたは各宿泊施設へ直接お問い合わせください。
                    </li>
                    <li>
                      個人運営のため、内容によってはご返信までお時間をいただく場合や、回答できかねる場合がございます。あらかじめご了承ください。
                    </li>
                  </ul>
                </div>
              </section>

              {/* 関連ページ */}
              <section className="pt-5 border-t border-[#E4E4E7] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#FFE201] text-[#0A0A0A] hover:bg-[#F5D800] border border-[#EAB308]/30 px-4 py-2.5 min-h-[44px] text-xs font-semibold transition-colors duration-150"
                >
                  <CalendarDays className="h-4 w-4" />
                  <span>試合日程カレンダー</span>
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0A0A0A] text-white hover:bg-[#27272A] px-4 py-2.5 min-h-[44px] text-xs font-medium transition-colors duration-150"
                >
                  <BookOpen className="h-4 w-4 text-[#FFE201]" />
                  <span>遠征・観戦ガイド</span>
                </Link>
                <Link
                  href="/privacy"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-white text-[#09090B] border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:border-[#18181B] px-4 py-2.5 min-h-[44px] text-xs font-medium transition-colors duration-150"
                >
                  <ShieldCheck className="h-4 w-4 text-[#52525B]" />
                  <span>プライバシーポリシー</span>
                </Link>
              </section>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
