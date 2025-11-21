const std = @import("std");

// パーティクルのデータ構造
// メモリレイアウト: [x, y, vx, vy, radius] が連続して並ぶ
const PARTICLE_SIZE: i32 = 5; // 各パーティクルは5つのf64値
var particleCount: i32 = 0;
var width: f64 = 800.0;
var height: f64 = 600.0;
var mouseX: f64 = 0.0;
var mouseY: f64 = 0.0;

const GRAVITY: f64 = 0.3;
const DAMPING: f64 = 0.99;
const MOUSE_RADIUS: f64 = 30.0;

// メモリバッファを確保（最大20000パーティクル）
const MAX_PARTICLES: i32 = 20000;
var buffer: [MAX_PARTICLES * PARTICLE_SIZE]f64 = undefined;

// 乱数生成器
var prng: std.Random.DefaultPrng = undefined;
var random: std.Random = undefined;

export fn init(count: i32, w: f64, h: f64) void {
    particleCount = count;
    width = w;
    height = h;

    // 乱数生成器を初期化（シード値は固定でも良いが、timestampを使うこともできる）
    prng = std.Random.DefaultPrng.init(0);
    random = prng.random();

    // パーティクルを初期化
    var i: i32 = 0;
    while (i < count) : (i += 1) {
        const offset: usize = @intCast(i * PARTICLE_SIZE);
        buffer[offset] = random.float(f64) * width; // x
        buffer[offset + 1] = random.float(f64) * height; // y
        buffer[offset + 2] = (random.float(f64) - 0.5) * 4.0; // vx
        buffer[offset + 3] = (random.float(f64) - 0.5) * 4.0; // vy
        buffer[offset + 4] = 3.0; // radius
    }
}

export fn updateMousePosition(x: f64, y: f64) void {
    mouseX = x;
    mouseY = y;
}

export fn update() void {
    var i: i32 = 0;
    while (i < particleCount) : (i += 1) {
        const offset: usize = @intCast(i * PARTICLE_SIZE);
        var x = buffer[offset];
        var y = buffer[offset + 1];
        var vx = buffer[offset + 2];
        var vy = buffer[offset + 3];
        const radius = buffer[offset + 4];

        // マウスカーソルとの衝突判定
        const dx = x - mouseX;
        const dy = y - mouseY;
        const distSq = dx * dx + dy * dy;
        const minDist = MOUSE_RADIUS + radius;
        const minDistSq = minDist * minDist;

        if (distSq < minDistSq and distSq > 0.0) {
            const dist = @sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            x += nx * overlap;
            y += ny * overlap;

            const dotProduct = vx * nx + vy * ny;
            vx -= 2.0 * dotProduct * nx;
            vy -= 2.0 * dotProduct * ny;
        }

        // 速度を適用
        x += vx;
        y += vy;

        // 壁との衝突（完全反射）
        if (x - radius < 0.0) {
            x = radius;
            vx *= -1.0;
        } else if (x + radius > width) {
            x = width - radius;
            vx *= -1.0;
        }

        if (y - radius < 0.0) {
            y = radius;
            vy *= -1.0;
        } else if (y + radius > height) {
            y = height - radius;
            vy *= -1.0;
        }

        // パーティクル間の衝突判定
        var j: i32 = i + 1;
        while (j < particleCount) : (j += 1) {
            const offset2: usize = @intCast(j * PARTICLE_SIZE);
            var x2 = buffer[offset2];
            var y2 = buffer[offset2 + 1];
            var vx2 = buffer[offset2 + 2];
            var vy2 = buffer[offset2 + 3];
            const radius2 = buffer[offset2 + 4];

            const dx2 = x2 - x;
            const dy2 = y2 - y;
            const distSq2 = dx2 * dx2 + dy2 * dy2;
            const minDist2 = radius + radius2;
            const minDistSq2 = minDist2 * minDist2;

            if (distSq2 < minDistSq2 and distSq2 > 0.0) {
                const dist2 = @sqrt(distSq2);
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

export fn getBufferPointer() [*]f64 {
    return &buffer;
}

export fn resize(w: f64, h: f64) void {
    width = w;
    height = h;
}

export fn setParticleCount(count: i32) void {
    const oldCount = particleCount;
    particleCount = count;

    if (count > oldCount) {
        // 新しいパーティクルを追加
        var i: i32 = oldCount;
        while (i < count) : (i += 1) {
            const offset: usize = @intCast(i * PARTICLE_SIZE);
            buffer[offset] = random.float(f64) * width;
            buffer[offset + 1] = random.float(f64) * height;
            buffer[offset + 2] = (random.float(f64) - 0.5) * 4.0;
            buffer[offset + 3] = (random.float(f64) - 0.5) * 4.0;
            buffer[offset + 4] = 3.0;
        }
    }
}

export fn getParticleCount() i32 {
    return particleCount;
}
