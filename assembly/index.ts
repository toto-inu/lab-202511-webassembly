// パーティクルのデータ構造
// メモリレイアウト: [x, y, vx, vy, radius] が連続して並ぶ
const PARTICLE_SIZE = 5; // 各パーティクルは5つのf64値
let particleCount: i32 = 0;
let width: f64 = 800;
let height: f64 = 600;
let mouseX: f64 = 0;
let mouseY: f64 = 0;

const GRAVITY: f64 = 0.3;
const DAMPING: f64 = 0.99;
const MOUSE_RADIUS: f64 = 30.0;

// メモリバッファを確保（最大20000パーティクル）
const MAX_PARTICLES = 20000;
const buffer = new Float64Array(MAX_PARTICLES * PARTICLE_SIZE);

export function init(count: i32, w: f64, h: f64): void {
  particleCount = count;
  width = w;
  height = h;

  // パーティクルを初期化
  for (let i: i32 = 0; i < count; i++) {
    const offset = i * PARTICLE_SIZE;
    buffer[offset] = Math.random() * width; // x
    buffer[offset + 1] = Math.random() * height; // y
    buffer[offset + 2] = (Math.random() - 0.5) * 4; // vx
    buffer[offset + 3] = (Math.random() - 0.5) * 4; // vy
    buffer[offset + 4] = 3.0; // radius
  }
}

export function updateMousePosition(x: f64, y: f64): void {
  mouseX = x;
  mouseY = y;
}

export function update(): void {
  for (let i: i32 = 0; i < particleCount; i++) {
    const offset = i * PARTICLE_SIZE;
    let x = buffer[offset];
    let y = buffer[offset + 1];
    let vx = buffer[offset + 2];
    let vy = buffer[offset + 3];
    const radius = buffer[offset + 4];

    // マウスカーソルとの衝突判定
    const dx = x - mouseX;
    const dy = y - mouseY;
    const distSq = dx * dx + dy * dy;
    const minDist = MOUSE_RADIUS + radius;
    const minDistSq = minDist * minDist;

    if (distSq < minDistSq && distSq > 0) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;

      x += nx * overlap;
      y += ny * overlap;

      const dotProduct = vx * nx + vy * ny;
      vx -= 2 * dotProduct * nx;
      vy -= 2 * dotProduct * ny;
    }

    // 速度を適用
    x += vx;
    y += vy;

    // 壁との衝突（完全反射）
    if (x - radius < 0) {
      x = radius;
      vx *= -1;
    } else if (x + radius > width) {
      x = width - radius;
      vx *= -1;
    }

    if (y - radius < 0) {
      y = radius;
      vy *= -1;
    } else if (y + radius > height) {
      y = height - radius;
      vy *= -1;
    }

    // パーティクル間の衝突判定
    for (let j: i32 = i + 1; j < particleCount; j++) {
      const offset2 = j * PARTICLE_SIZE;
      let x2 = buffer[offset2];
      let y2 = buffer[offset2 + 1];
      let vx2 = buffer[offset2 + 2];
      let vy2 = buffer[offset2 + 3];
      const radius2 = buffer[offset2 + 4];

      const dx2 = x2 - x;
      const dy2 = y2 - y;
      const distSq2 = dx2 * dx2 + dy2 * dy2;
      const minDist2 = radius + radius2;
      const minDistSq2 = minDist2 * minDist2;

      if (distSq2 < minDistSq2 && distSq2 > 0) {
        const dist2 = Math.sqrt(distSq2);
        const nx2 = dx2 / dist2;
        const ny2 = dy2 / dist2;
        const overlap2 = minDist2 - dist2;

        x -= nx2 * overlap2 * 0.5;
        y -= ny2 * overlap2 * 0.5;
        x2 += nx2 * overlap2 * 0.5;
        y2 += ny2 * overlap2 * 0.5;

        const dvx = vx2 - vx;
        const dvy = vy2 - vy;
        const dotProduct2 = dvx * nx2 + dvy * ny2;

        vx += dotProduct2 * nx2 * 0.5;
        vy += dotProduct2 * ny2 * 0.5;
        vx2 -= dotProduct2 * nx2 * 0.5;
        vy2 -= dotProduct2 * ny2 * 0.5;

        buffer[offset2] = x2;
        buffer[offset2 + 1] = y2;
        buffer[offset2 + 2] = vx2;
        buffer[offset2 + 3] = vy2;
      }
    }

    // 速度の減衰を無効化（エネルギー保存）
    // vx *= DAMPING;
    // vy *= DAMPING;

    // 値を書き戻す
    buffer[offset] = x;
    buffer[offset + 1] = y;
    buffer[offset + 2] = vx;
    buffer[offset + 3] = vy;
  }
}

export function getBufferPointer(): usize {
  return buffer.dataStart;
}

export function resize(w: f64, h: f64): void {
  width = w;
  height = h;
}

export function setParticleCount(count: i32): void {
  const oldCount = particleCount;
  particleCount = count;

  if (count > oldCount) {
    // 新しいパーティクルを追加
    for (let i: i32 = oldCount; i < count; i++) {
      const offset = i * PARTICLE_SIZE;
      buffer[offset] = Math.random() * width;
      buffer[offset + 1] = Math.random() * height;
      buffer[offset + 2] = (Math.random() - 0.5) * 4;
      buffer[offset + 3] = (Math.random() - 0.5) * 4;
      buffer[offset + 4] = 3.0;
    }
  }
}

export function getParticleCount(): i32 {
  return particleCount;
}
