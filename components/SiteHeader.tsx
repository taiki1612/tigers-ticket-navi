import Link from 'next/link';

interface SiteHeaderProps {
  activePath?: '/' | '/guide' | '/about' | '/privacy';
}

const NAV_ITEMS: Array<{
  href: '/' | '/guide' | '/about';
  label: string;
  mobileLabel: string;
}> = [
  { href: '/', label: '試合日程', mobileLabel: '試合日程' },
  { href: '/guide', label: '遠征ガイド', mobileLabel: '遠征ガイド' },
  { href: '/about', label: 'このサイトについて', mobileLabel: '概要' },
];

export function SiteHeader({ activePath }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 bg-white/80 backdrop-blur-md border-b border-[#E4E4E7]">
      <div className="mx-auto max-w-5xl h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <span className="relative flex items-center shrink-0">
            <img
              src="/icon.png"
              alt="阪神チケットナビ ロゴ"
              width={28}
              height={28}
              className="h-7 w-7 rounded-md border border-[#18181B]/15 object-cover"
            />
            <span
              aria-hidden="true"
              className="ml-2 h-4 w-[3px] rounded-full bg-[#FFE201]"
            />
          </span>
          <span className="text-sm sm:text-[15px] font-bold tracking-[-0.02em] text-[#09090B] truncate group-hover:text-[#52525B] transition-colors duration-150">
            阪神チケットナビ
          </span>
        </Link>

        <nav
          aria-label="メインナビゲーション"
          className="shrink-0 flex items-center gap-1 sm:gap-2 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-full inline-flex items-center px-2 sm:px-2.5 text-xs sm:text-sm transition-colors duration-150 ${
                  isActive
                    ? 'text-[#09090B] font-semibold'
                    : 'text-[#52525B] font-normal hover:text-[#09090B]'
                }`}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.mobileLabel}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 h-[2px] bg-[#FFE201]"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
