export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export class ParticleSystem {
  particles: Particle[];
  width: number;
  height: number;
  gravity: number = 0.3;
  damping: number = 0.99;
  mouseX: number = 0;
  mouseY: number = 0;
  mouseRadius: number = 30;

  constructor(count: number, width: number, height: number) {
    this.width = width;
    this.height = height;
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        radius: 3,
      });
    }
  }

  updateMousePosition(x: number, y: number) {
    this.mouseX = x;
    this.mouseY = y;
  }

  update() {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // マウスカーソルとの衝突判定（30px半径の円）
      const dx = p.x - this.mouseX;
      const dy = p.y - this.mouseY;
      const distSq = dx * dx + dy * dy;
      const minDist = this.mouseRadius + p.radius;
      const minDistSq = minDist * minDist;

      if (distSq < minDistSq && distSq > 0) {
        // 衝突している場合、押し出す
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;

        p.x += nx * overlap;
        p.y += ny * overlap;

        // 反発速度を追加
        const dotProduct = p.vx * nx + p.vy * ny;
        p.vx -= 2 * dotProduct * nx;
        p.vy -= 2 * dotProduct * ny;
      }

      // 速度を適用
      p.x += p.vx;
      p.y += p.vy;

      // 壁との衝突（完全反射）
      if (p.x - p.radius < 0) {
        p.x = p.radius;
        p.vx *= -1;
      } else if (p.x + p.radius > this.width) {
        p.x = this.width - p.radius;
        p.vx *= -1;
      }

      if (p.y - p.radius < 0) {
        p.y = p.radius;
        p.vy *= -1;
      } else if (p.y + p.radius > this.height) {
        p.y = this.height - p.radius;
        p.vy *= -1;
      }

      // パーティクル間の衝突判定
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p2.x - p.x;
        const dy = p2.y - p.y;
        const distSq = dx * dx + dy * dy;
        const minDist = p.radius + p2.radius;
        const minDistSq = minDist * minDist;

        if (distSq < minDistSq && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;

          // 位置を修正
          p.x -= nx * overlap * 0.5;
          p.y -= ny * overlap * 0.5;
          p2.x += nx * overlap * 0.5;
          p2.y += ny * overlap * 0.5;

          // 速度を交換（簡易的な弾性衝突）
          const dvx = p2.vx - p.vx;
          const dvy = p2.vy - p.vy;
          const dotProduct = dvx * nx + dvy * ny;

          p.vx += dotProduct * nx * 0.5;
          p.vy += dotProduct * ny * 0.5;
          p2.vx -= dotProduct * nx * 0.5;
          p2.vy -= dotProduct * ny * 0.5;
        }
      }

      // 速度の減衰を無効化（エネルギー保存）
      // p.vx *= this.damping;
      // p.vy *= this.damping;
    }
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  setParticleCount(count: number) {
    const currentCount = this.particles.length;

    if (count > currentCount) {
      // パーティクルを追加
      for (let i = 0; i < count - currentCount; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          radius: 3,
        });
      }
    } else if (count < currentCount) {
      // パーティクルを削除
      this.particles = this.particles.slice(0, count);
    }
  }
}
