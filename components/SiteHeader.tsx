import Link from 'next/link';
import { BookOpen, CalendarDays } from 'lucide-react';

interface SiteHeaderProps {
  activePath?: '/' | '/guide' | '/about' | '/privacy';
}

export function SiteHeader({ activePath }: SiteHeaderProps) {
  const isGuideActive = activePath === '/guide';
  const isHomeActive = activePath === '/';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 shadow-xs">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 py-3 md:py-3.5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <img
            src="/icon.png"
            alt="阪神チケットナビ ロゴ"
            width={40}
            height={40}
            className="shrink-0 h-9 w-9 md:h-10 md:w-10 rounded-lg shadow-xs border border-neutral-800/80 object-cover"
          />
          <div className="min-w-0">
            <p className="text-sm sm:text-base md:text-lg font-black text-neutral-950 leading-tight tracking-tight truncate group-hover:text-neutral-700 transition-colors">
              阪神チケットナビ
            </p>
            <p className="text-[10px] md:text-xs font-medium text-slate-500 tracking-wide truncate">
              阪神タイガース 試合日程・チケット＆遠征ナビ
            </p>
          </div>
        </Link>

        <nav aria-label="メインナビゲーション" className="shrink-0 flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            aria-current={isHomeActive ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
              isHomeActive
                ? 'bg-neutral-950 text-[#FFE201] shadow-xs'
                : 'text-slate-600 hover:text-neutral-950 hover:bg-slate-100'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>試合日程</span>
          </Link>
          <Link
            href="/guide"
            aria-current={isGuideActive ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
              isGuideActive
                ? 'bg-neutral-950 text-[#FFE201] shadow-xs'
                : 'text-slate-600 hover:text-neutral-950 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="hidden sm:inline">遠征・観戦ガイド</span>
            <span className="sm:hidden">ガイド</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
