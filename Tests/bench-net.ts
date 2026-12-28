// Đo chi phí máy chủ cho mỗi cú đánh: thời gian mô phỏng và dung lượng tin nhắn gửi xuống.
// Chạy: npx tsx Tests/bench-net.ts
import { gzipSync } from 'node:zlib';
import { simulateShot } from '../GameServer/src/physics.js';
import { initialBalls } from '../GameServer/src/rack.js';
import { framesToTracks } from '../GameServer/src/game.js';

const rows: Array<{ ms: number; raw: number; gz: number; frames: number }> = [];
for (let i = 0; i < 30; i++) {
  const balls = initialBalls('eightball', i + 1);
  const shot = { angle: 0.02 * (i - 15), power: 0.5 + (i % 5) * 0.12, spinX: ((i % 3) - 1) * 0.3, spinY: ((i % 4) - 1.5) * 0.3 };
  const t0 = performance.now();
  const sim = simulateShot(balls, shot);
  const ms = performance.now() - t0;
  const msg = JSON.stringify({ tracks: framesToTracks(sim.frames), events: sim.events, frameCount: sim.frames.length });
  rows.push({ ms, raw: msg.length, gz: gzipSync(msg).length, frames: sim.frames.length });
}
const med = (k: 'ms' | 'raw' | 'gz' | 'frames') => rows.map((r) => r[k]).sort((a, b) => a - b)[rows.length >> 1];
const max = (k: 'ms' | 'raw' | 'gz') => Math.max(...rows.map((r) => r[k]));
console.log(`mô phỏng: trung vị ${med('ms').toFixed(1)} ms, tối đa ${max('ms').toFixed(1)} ms`);
console.log(`dung lượng tin kết quả: trung vị ${(med('raw') / 1024).toFixed(1)} KB (nén gzip ${(med('gz') / 1024).toFixed(1)} KB), tối đa ${(max('raw') / 1024).toFixed(1)} KB`);
console.log(`số khung (30 Hz): trung vị ${med('frames')}`);
