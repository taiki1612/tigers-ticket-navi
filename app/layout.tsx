import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TIGERS TICKET NAVI | 阪神タイガース 試合日程・チケット情報',
  description: '阪神タイガースの試合日程、チケット発売情報をまとめて確認できるファンサイトです。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
