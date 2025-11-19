import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'WebAssembly パーティクルデモ',
  description: 'JavaScriptとWebAssemblyのパフォーマンス比較デモ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  );
}
