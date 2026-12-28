import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-[#E4E4E7] bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-[3px] rounded-full bg-[#FFE201]"
            />
            <span className="text-sm font-bold tracking-[-0.015em] text-[#09090B]">
              阪神チケットナビ
            </span>
          </div>

          <nav
            aria-label="フッターナビゲーション"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#52525B]"
          >
            <Link
              href="/"
              className="hover:text-[#09090B] transition-colors duration-150"
            >
              試合日程
            </Link>
            <Link
              href="/guide"
              className="hover:text-[#09090B] transition-colors duration-150"
            >
              遠征ガイド
            </Link>
            <Link
              href="/about"
              className="hover:text-[#09090B] transition-colors duration-150"
            >
              このサイトについて
            </Link>
            <Link
              href="/privacy"
              className="hover:text-[#09090B] transition-colors duration-150"
            >
              プライバシーポリシー・免責事項
            </Link>
          </nav>
        </div>

        <div className="border-t border-[#E4E4E7] pt-4 space-y-1.5 text-[11px] leading-relaxed text-[#71717A]">
          <p>
            当サイトは阪神タイガースの試合日程・チケット情報をまとめた非公式のファンサイトです。最新かつ正確な公式情報は{' '}
            <a
              href="https://www.hanshintigers.jp/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-[#52525B] underline underline-offset-2 hover:text-[#09090B] transition-colors duration-150"
            >
              <span>阪神タイガース公式サイト</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            {' '}でご確認ください。
          </p>
          <p>
            ※当サイトは楽天アフィリエイト等のアフィリエイトプログラムに参加しており、球場周辺の宿泊検索リンクを経由して予約が行われた場合に紹介料を受け取ることがあります。
          </p>
          <p className="pt-1 tabular-mono text-[11px] text-[#71717A]">
            © 阪神チケットナビ
          </p>
        </div>
      </div>
    </footer>
  );
}
