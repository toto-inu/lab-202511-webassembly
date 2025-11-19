'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ParticleSystem } from '@/lib/particles';
import FPSCounter from '@/components/FPSCounter';
import Link from 'next/link';

export default function JSParticlesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particleCount, setParticleCount] = useState(() => {
    const count = searchParams.get('count');
    return count ? parseInt(count) : 1000;
  });
  const systemRef = useRef<ParticleSystem | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas サイズを設定
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (systemRef.current) {
        systemRef.current.resize(canvas.width, canvas.height);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // パーティクルシステムを初期化
    systemRef.current = new ParticleSystem(particleCount, canvas.width, canvas.height);

    // マウス移動イベント
    const handleMouseMove = (e: MouseEvent) => {
      if (systemRef.current) {
        systemRef.current.updateMousePosition(e.clientX, e.clientY);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    // アニメーションループ
    const animate = () => {
      if (!systemRef.current || !ctx) return;

      // 画面をクリア
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // パーティクルを更新
      systemRef.current.update();

      // マウスカーソル周りの円を描画
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(systemRef.current.mouseX, systemRef.current.mouseY, systemRef.current.mouseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // パーティクルを描画
      ctx.fillStyle = '#fff';
      for (const particle of systemRef.current.particles) {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [particleCount]);

  const handleParticleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    setParticleCount(count);
    router.push(`/js-particles?count=${count}`);
    if (systemRef.current) {
      systemRef.current.setParticleCount(count);
    }
  };

  return (
    <div>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      <FPSCounter />

      <div style={{
        position: 'fixed',
        top: '10px',
        left: '10px',
        background: 'rgba(0, 0, 0, 0.7)',
        color: '#fff',
        padding: '15px',
        borderRadius: '5px',
        fontFamily: 'sans-serif',
        zIndex: 1000,
        minWidth: '250px',
      }}>
        <h2 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>JavaScript版</h2>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>
            パーティクル数: {particleCount}
          </label>
          <input
            type="range"
            min="100"
            max="10000"
            step="100"
            value={particleCount}
            onChange={handleParticleCountChange}
            style={{ width: '100%' }}
          />
        </div>
        <Link href={`/wasm-particles?count=${particleCount}`} style={{
          color: '#4a9eff',
          textDecoration: 'none',
          display: 'block',
          marginBottom: '5px'
        }}>
          → WebAssembly版
        </Link>
        <Link href="/" style={{
          color: '#4a9eff',
          textDecoration: 'none',
          display: 'block'
        }}>
          ← ホームに戻る
        </Link>
      </div>
    </div>
  );
}
