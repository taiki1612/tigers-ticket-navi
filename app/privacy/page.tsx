import Link from 'next/link';
import { ArrowLeft, ShieldCheck, AlertCircle, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'プライバシーポリシー・免責事項 | 阪神チケットナビ',
  description: '当サイト（阪神チケットナビ）のプライバシーポリシー、免責事項、アフィリエイトプログラムに関するご案内です。',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-slate-50/70">
      <SiteHeader activePath="/privacy" />

      <main className="flex-1 mx-auto w-full max-w-3xl py-8 px-4 sm:px-6">
        {/* ナビゲーション */}
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-800 hover:text-neutral-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>カレンダー・日程表へ戻る</span>
          </Link>
        </div>

        {/* メインカード */}
        <article className="overflow-hidden rounded-2xl bg-white shadow-xs border border-slate-200">
          <div className="h-1.5 w-full bg-[#FFE201]" />
          <div className="p-6 sm:p-10">
          <div className="flex items-center gap-2.5 mb-2 text-yellow-600">
            <ShieldCheck className="h-6 w-6" />
            <h1 className="text-xl sm:text-2xl font-black text-neutral-950">
              プライバシーポリシー・免責事項
            </h1>
          </div>
          <p className="text-xs text-slate-400 mb-8">最終更新日：2026年10月11日</p>

          <div className="space-y-8 text-sm leading-relaxed text-slate-700">
            {/* 当サイトについて */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2">
                1. 当サイトについて
              </h2>
              <p>
                「阪神チケットナビ」（以下、「当サイト」といいます）は、阪神タイガースのファンに向けた試合日程、チケット発売スケジュール、および球場周辺の遠征・観戦情報をまとめた非公式のファンサイトです。
              </p>
              <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                ※当サイトは阪神タイガース、日本野球機構（NPB）、各球団および関連企業とは一切関係のない個人運営のWebサイトです。
              </p>
            </section>

            {/* 免責事項 */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                2. 免責事項
              </h2>
              <p>
                当サイトに掲載している試合日程、試合開始時間、チケット発売日時等の各種情報につきましては、可能な限り正確な情報を掲載するよう努めておりますが、情報の完全性・正確性・最新性・安全性を保証するものではありません。
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-600 pl-2">
                <li>天候による試合の中止、順延、振替試合の決定</li>
                <li>チケット販売スケジュールの急な変更や完売状況</li>
                <li>対戦カードや球場の変更</li>
              </ul>
              <p>
                チケットのご購入やお出かけの際は、必ず各球団の公式サイトや公式チケット販売窓口等にて最新の公式情報をご確認いただきますようお願いいたします。
              </p>
              <p>
                当サイトに掲載された情報、または当サイトを利用したことにより生じたトラブル・損失・損害等について、運営者は一切の責任を負いかねますのであらかじめご了承ください。
              </p>
            </section>

            {/* アフィリエイトプログラムについて */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2">
                3. アフィリエイトプログラムについて
              </h2>
              <p>
                当サイトでは、楽天トラベルをはじめとする各種アフィリエイトプログラム（提携サービス）を利用し、ビジター遠征や観戦に役立つ宿泊施設などの情報をご紹介しています。
              </p>
              <p>
                当サイト内のリンクを経由して宿泊予約や商品購入を行われた場合、お取引はお客様と各サービス提供事業者（宿泊施設・予約サイト等）との間で直接行われるものとなります。
              </p>
              <p>
                予約手続き、料金の支払い、キャンセル規約、宿泊内容等に関するお問い合わせにつきましては、各提携先サービスまたは宿泊施設へ直接ご連絡くださいますようお願いいたします。
              </p>
            </section>

            {/* アクセス解析ツールおよびCookie */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2">
                4. アクセス解析ツールおよびCookie（クッキー）について
              </h2>
              <p>
                当サイトでは、サイトの利便性向上や利用状況の把握のために、アクセス解析ツールおよびCookie（クッキー）を使用する場合があります。
              </p>
              <p>
                Cookieはお客様のブラウザを識別するための技術であり、氏名・住所・メールアドレス・電話番号など、個人を特定する情報は含まれておりません。お客様ご自身でブラウザの設定を変更することにより、Cookieの受け入れを拒否することも可能です。
              </p>
            </section>

            {/* 著作権・商標権について */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2">
                5. 著作権・商標権について
              </h2>
              <p>
                当サイトに掲載されている球団名、球場名、ロゴマーク等の商標およびコンテンツの権利は、各権利所有者・各団体に帰属します。権利を侵害する意図は一切ございません。
              </p>
              <p>
                当サイト独自で作成したテキスト、デザイン、プログラム等のコンテンツの無断転載・複製を禁止いたします。
              </p>
            </section>

            {/* 本ポリシーの改定 */}
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 border-b border-slate-100 pb-2">
                6. 本ポリシーの改定
              </h2>
              <p>
                当サイトは、法令の変更やサービスの改善等に伴い、本プライバシーポリシーおよび免責事項の内容を事前の告知なく改定することがあります。改定後のポリシーは、当サイトに掲載された時点で効力を発揮するものとします。
              </p>
            </section>
          </div>

          {/* フッターリンク */}
          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-neutral-900 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              トップページへ戻る
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/about"
                className="text-xs font-bold text-slate-500 hover:text-neutral-900 transition-colors"
              >
                運営者情報・お問い合わせ
              </Link>
              <a
                href="https://www.hanshintigers.jp/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-yellow-600 transition-colors"
              >
                <span>阪神タイガース公式サイト</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
