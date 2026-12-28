import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Info,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: '運営者情報・お問い合わせ | 阪神チケットナビ',
  description:
    '阪神チケットナビ（hanshin-tnavi.com）の運営者情報、サイトの目的・編集方針、お問い合わせ方法のご案内です。',
};

export default function AboutPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-slate-50/70">
      <SiteHeader activePath="/about" />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-8">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-800 hover:text-neutral-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>カレンダー・日程表へ戻る</span>
          </Link>
        </div>

        <article className="overflow-hidden rounded-2xl bg-white shadow-xs border border-slate-200">
          <div className="h-1.5 w-full bg-[#FFE201]" />

          <div className="p-6 sm:p-10">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-[#FFE201]">
                <Info className="h-5 w-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-neutral-950">
                運営者情報・お問い合わせ
              </h1>
            </div>
            <p className="text-xs text-slate-400 mb-8">
              阪神チケットナビ（https://hanshin-tnavi.com）に関するご案内
            </p>

            <div className="space-y-8 text-sm leading-relaxed text-slate-700">
              {/* サイト概要 */}
              <section className="space-y-3">
                <h2 className="text-base font-black text-neutral-950 border-b border-slate-100 pb-2">
                  1. サイト概要
                </h2>
                <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-bold text-neutral-900">サイト名</dt>
                    <dd className="sm:col-span-2 text-slate-700">
                      阪神チケットナビ
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-bold text-neutral-900">サイトURL</dt>
                    <dd className="sm:col-span-2 text-slate-700 break-all">
                      https://hanshin-tnavi.com
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-bold text-neutral-900">運営者</dt>
                    <dd className="sm:col-span-2 text-slate-700">
                      阪神チケットナビ運営者（個人運営）
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3">
                    <dt className="font-bold text-neutral-900">主な内容</dt>
                    <dd className="sm:col-span-2 text-slate-700">
                      阪神タイガースの試合日程・公式チケット発売情報カレンダー、およびホーム・ビジター各球場の観戦・遠征ガイドの提供
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 運営目的・編集方針 */}
              <section className="space-y-2.5">
                <h2 className="text-base font-black text-neutral-950 border-b border-slate-100 pb-2">
                  2. 運営目的・編集方針
                </h2>
                <p>
                  「阪神チケットナビ」は、阪神タイガースの試合観戦やビジター遠征を計画するファンに向けて、試合日程・主催球団ごとの公式チケット購入窓口・球場へのアクセスや周辺宿泊エリアを分かりやすく整理することを目的に運営している非公式のファンサイトです。
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-slate-600 pl-1">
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
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  ※当サイトは阪神タイガース、日本野球機構（NPB）、各球団および関連企業とは一切関係のない個人運営のWebサイトです。最新の公式発表は必ず各球団公式サイトにてご確認ください。
                </p>
              </section>

              {/* お問い合わせ */}
              <section className="space-y-2.5">
                <h2 className="text-base font-black text-neutral-950 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-neutral-700" />
                  <span>3. お問い合わせ</span>
                </h2>
                <p>
                  当サイトの掲載情報（試合日程・球場アクセス・リンク切れ等）に関する訂正のご連絡、著作権・権利関係のお問い合わせ、その他サイト運営に関するご連絡は、お問い合わせ窓口より受け付けております。
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs sm:text-sm text-slate-600">
                  <p className="font-bold text-neutral-900">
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
              <section className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFE201] px-4 py-3 text-xs font-black text-neutral-950 hover:bg-yellow-300 transition-colors"
                >
                  <CalendarDays className="h-4 w-4" />
                  <span>試合日程カレンダー</span>
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-950 px-4 py-3 text-xs font-black text-white hover:bg-neutral-800 transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-[#FFE201]" />
                  <span>観戦・遠征ガイド</span>
                </Link>
                <Link
                  href="/privacy"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:border-neutral-400 hover:text-neutral-950 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-slate-500" />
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
