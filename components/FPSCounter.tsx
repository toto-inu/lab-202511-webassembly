'use client';

import { useEffect, useState } from 'react';

interface FPSCounterProps {
  onFPS?: (fps: number) => void;
}

export default function FPSCounter({ onFPS }: FPSCounterProps) {
  const [fps, setFPS] = useState(0);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      const elapsed = currentTime - lastTime;

      if (elapsed >= 1000) {
        const currentFPS = Math.round((frameCount * 1000) / elapsed);
        setFPS(currentFPS);
        if (onFPS) onFPS(currentFPS);
        frameCount = 0;
        lastTime = currentTime;
      }

      animationId = requestAnimationFrame(measureFPS);
    };

    animationId = requestAnimationFrame(measureFPS);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [onFPS]);

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'rgba(0, 0, 0, 0.7)',
      color: '#00ff00',
      padding: '10px 15px',
      borderRadius: '5px',
      fontFamily: 'monospace',
      fontSize: '18px',
      zIndex: 1000,
    }}>
      FPS: {fps}
    </div>
  );
}
