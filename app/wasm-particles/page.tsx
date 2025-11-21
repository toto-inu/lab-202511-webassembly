'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import FPSCounter from '@/components/FPSCounter';
import Link from 'next/link';

interface WasmModule {
  init: (count: number, width: number, height: number) => void;
  update: () => void;
  updateMousePosition: (x: number, y: number) => void;
  getBufferPointer: () => number;
  resize: (width: number, height: number) => void;
  setParticleCount: (count: number) => void;
  getParticleCount: () => number;
  memory: WebAssembly.Memory;
}

export default function WasmParticlesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particleCount, setParticleCount] = useState(() => {
    const count = searchParams.get('count');
    return count ? parseInt(count) : 1000;
  });
  const [isLoading, setIsLoading] = useState(true);
  const wasmRef = useRef<WasmModule | null>(null);
  const animationRef = useRef<number>();
  const mouseXRef = useRef(0);
  const mouseYRef = useRef(0);
  let initialized = false;

  useEffect(() => {
    if (initialized) {
      console.log('already initialized');
      return;
    } else {
      console.log('not initialized yet');
    }
    initialized = true;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particleBuffer: Float64Array;

    const initWasm = async () => {
      try {
        // WebAssemblyモジュールをロード
        const response = await fetch('/particles.wasm');
        const buffer = await response.arrayBuffer();

        // AssemblyScriptランタイムのインポート
        const imports = {
          env: {
            abort: () => console.error('abort called'),
            seed: () => Date.now(),
          },
        };

        const { instance } = await WebAssembly.instantiate(buffer, imports);
        console.log('WebAssemblyモジュールが正常にロードされました。');

        const wasmModule = instance.exports as any as WasmModule;
        wasmRef.current = wasmModule;
        return wasmModule;
      } catch (error) {
        console.error('WebAssemblyのロードに失敗しました:', error);
        setIsLoading(false);
      }
    };

    const init = (wasmModule: WasmModule) => {
      // Canvas サイズを設定
      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (wasmModule) {
          wasmModule.resize(canvas.width, canvas.height);
        }
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      // パーティクルシステムを初期化
      wasmModule.init(particleCount, canvas.width, canvas.height);

      // メモリバッファを取得
      const bufferPointer = wasmModule.getBufferPointer();
      particleBuffer = new Float64Array(wasmModule.memory.buffer, bufferPointer, particleCount * 5);

      setIsLoading(false);

      // マウス移動イベント
      const handleMouseMove = (e: MouseEvent) => {
        mouseXRef.current = e.clientX;
        mouseYRef.current = e.clientY;
        if (wasmModule) {
          wasmModule.updateMousePosition(e.clientX, e.clientY);
        }
      };
      window.addEventListener('mousemove', handleMouseMove);
      console.log('マウス移動イベントリスナーを追加しました。');

      // アニメーションループ
      const animateWasm = () => {
        if (!wasmModule || !ctx) return;

        // 画面をクリア
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // パーティクルを更新（WebAssembly）
        const startTime = performance.now();
        wasmModule.update();
        const endTime = performance.now();
        console.log(`WASM update time: ${endTime - startTime} ms`);

        // メモリバッファを再取得（メモリが拡張された可能性があるため）
        const currentCount = wasmModule.getParticleCount();
        const bufferPointer = wasmModule.getBufferPointer();
        particleBuffer = new Float64Array(
          wasmModule.memory.buffer,
          bufferPointer,
          currentCount * 5
        );

        // マウスカーソル周りの円を描画
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mouseXRef.current, mouseYRef.current, 30, 0, Math.PI * 2);
        ctx.stroke();

        // パーティクルを描画
        ctx.fillStyle = '#fff';
        for (let i = 0; i < currentCount; i++) {
          const offset = i * 5;
          const x = particleBuffer[offset];
          const y = particleBuffer[offset + 1];
          const radius = particleBuffer[offset + 4];

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        animationRef.current = requestAnimationFrame(animateWasm);
      };
      console.log('アニメーションを開始します。');
      animateWasm();

      return () => {
        window.removeEventListener('resize', resizeCanvas);
        window.removeEventListener('mousemove', handleMouseMove);
      };
    };

    initWasm().then((wasmModule) => {
      if (wasmModule) {
        init(wasmModule);
      }
    });

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const handleParticleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    setParticleCount(count);
    router.push(`/wasm-particles?count=${count}`);
    if (wasmRef.current) {
      wasmRef.current.setParticleCount(count);
    }
  };

  return (
    <div>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      {!isLoading && <FPSCounter />}

      {isLoading ? (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            padding: '20px 40px',
            borderRadius: '10px',
            fontFamily: 'sans-serif',
            fontSize: '20px',
          }}
        >
          WebAssembly読み込み中...
        </div>
      ) : (
        <div
          style={{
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
          }}
        >
          <h2 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>WebAssembly版</h2>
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
          <Link
            href={`/js-particles?count=${particleCount}`}
            style={{
              color: '#4a9eff',
              textDecoration: 'none',
              display: 'block',
              marginBottom: '5px',
            }}
          >
            → JavaScript版
          </Link>
          <Link
            href="/"
            style={{
              color: '#4a9eff',
              textDecoration: 'none',
              display: 'block',
            }}
          >
            ← ホームに戻る
          </Link>
        </div>
      )}
    </div>
  );
}
