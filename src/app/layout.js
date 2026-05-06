import './globals.css';

export const metadata = {
  title: 'ScentWeather | 天気で選ぶ香水',
  description: '今日の天気と気温から、あなたにぴったりの香水を提案します。',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
