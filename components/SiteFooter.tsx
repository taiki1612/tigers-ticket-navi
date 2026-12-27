import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-slate-200/80 bg-white/80 py-8 px-4 text-center text-xs text-slate-400">
      <div className="mx-auto max-w-5xl space-y-3">
        <nav
          aria-label="フッターナビゲーション"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"
        >
          <Link
            href="/"
            className="hover:text-neutral-950 underline underline-offset-4 decoration-slate-300 hover:decoration-[#FFE201] transition-colors"
          >
            試合日程カレンダー
          </Link>
          <Link
            href="/guide"
            className="hover:text-neutral-950 underline underline-offset-4 decoration-slate-300 hover:decoration-[#FFE201] transition-colors"
          >
            遠征・観戦ガイド
          </Link>
          <Link
            href="/about"
            className="hover:text-neutral-950 underline underline-offset-4 decoration-slate-300 hover:decoration-[#FFE201] transition-colors"
          >
            運営者情報・お問い合わせ
          </Link>
          <Link
            href="/privacy"
            className="hover:text-neutral-950 underline underline-offset-4 decoration-slate-300 hover:decoration-[#FFE201] transition-colors"
          >
            プライバシーポリシー・免責事項
          </Link>
        </nav>

        <div className="space-y-1 pt-1">
          <p>このサイトは非公式のファンサイトです。</p>
          <p>
            公式情報は{' '}
            <a
              href="https://www.hanshintigers.jp/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 underline hover:text-neutral-700 transition-colors"
            >
              <span>阪神タイガース公式サイト</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            {' '}でご確認ください。
          </p>
        </div>

        <p className="text-[11px] text-slate-400 pt-1">© 阪神チケットナビ</p>
      </div>
    </footer>
  );
}
