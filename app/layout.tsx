import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: '阪神チケットナビ | 阪神タイガース 試合日程・チケット情報',
  description: '阪神タイガースの試合日程、チケット発売情報をまとめて確認できるファンサイトです。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased bg-[#FAFAFA] text-[#09090B]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
