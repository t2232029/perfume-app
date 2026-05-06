import './globals.css';
import Link from 'next/link';
import { Home, Library } from 'lucide-react';

export const metadata = {
  title: 'ScentWeather | 天気で選ぶ香水',
  description: '今日の天気と気温から、あなたにぴったりの香水を提案します。',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>
        <nav className="nav-bar">
          <Link href="/" className="nav-link">
            <Home size={20} /> Home
          </Link>
          <Link href="/collection" className="nav-link">
            <Library size={20} /> My Collection
          </Link>
        </nav>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
