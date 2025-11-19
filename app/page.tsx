import Link from 'next/link';

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#fff',
      fontFamily: 'sans-serif',
      padding: '20px',
    }}>
      <h1 style={{
        fontSize: '48px',
        marginBottom: '20px',
        textAlign: 'center',
      }}>
        WebAssembly パーティクルデモ
      </h1>

      <p style={{
        fontSize: '18px',
        marginBottom: '40px',
        maxWidth: '600px',
        textAlign: 'center',
        lineHeight: '1.6',
      }}>
        JavaScriptとWebAssemblyの性能を比較できるパーティクルシミュレーションです。
        両方のバージョンで同じ物理演算を実行し、パフォーマンスの違いを確認できます。
      </p>

      <div style={{
        display: 'flex',
        gap: '30px',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        <Link href="/js-particles" style={{
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '15px',
          padding: '40px',
          textDecoration: 'none',
          color: '#fff',
          minWidth: '250px',
          transition: 'transform 0.2s, box-shadow 0.2s',
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '24px', marginBottom: '15px' }}>
            JavaScript版
          </h2>
          <p style={{ fontSize: '14px', lineHeight: '1.5', opacity: 0.9 }}>
            通常のJavaScriptで実装されたパーティクルシミュレーション
          </p>
        </Link>

        <Link href="/wasm-particles" style={{
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '15px',
          padding: '40px',
          textDecoration: 'none',
          color: '#fff',
          minWidth: '250px',
          transition: 'transform 0.2s, box-shadow 0.2s',
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '24px', marginBottom: '15px' }}>
            WebAssembly版
          </h2>
          <p style={{ fontSize: '14px', lineHeight: '1.5', opacity: 0.9 }}>
            AssemblyScriptでコンパイルされた高速なパーティクルシミュレーション
          </p>
        </Link>
      </div>

      <div style={{
        marginTop: '60px',
        maxWidth: '700px',
        background: 'rgba(0, 0, 0, 0.2)',
        padding: '30px',
        borderRadius: '10px',
      }}>
        <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>機能</h3>
        <ul style={{ fontSize: '16px', lineHeight: '1.8', paddingLeft: '20px' }}>
          <li>パーティクル数をスライダーで調整（100〜10,000個）</li>
          <li>重力とパーティクル間の衝突判定を含む物理演算</li>
          <li>マウスカーソル周り30px半径の円との衝突</li>
          <li>リアルタイムFPS表示</li>
          <li>Canvas 2Dによるレンダリング</li>
        </ul>
      </div>

      <p style={{
        marginTop: '40px',
        fontSize: '14px',
        opacity: 0.7,
      }}>
        パーティクル数を増やしてパフォーマンスの違いを体感してください
      </p>
    </div>
  );
}
