// Screen-space camera speed per frame inside the card: how far the paper moves under the viewer's eye.
// node cam-speed.cjs VIDEO_ID
import { planOf } from '../src/doc/planOf';
import { CARD } from '../src/doc/theme';
import { VIDEOS } from '../src/videos';
import { cameraAt } from '../src/wb/engine';
const PLAN = planOf(VIDEOS[process.argv[2]]);
const W = CARD.w,
  H = CARD.h;
const rows: { f: number; v: number }[] = [];
for (let f = 1; f < PLAN.duration; f++) {
  const a = cameraAt(PLAN.cam, f - 1),
    b = cameraAt(PLAN.cam, f);
  // move of the four screen corners, in screen px of the new frame
  let m = 0;
  for (const [sx, sy] of [
    [0, 0],
    [W, 0],
    [0, H],
    [W, H],
    [W / 2, H / 2],
  ]) {
    const wx = a.x + (sx - W / 2) / a.z,
      wy = a.y + (sy - H / 2) / a.z; // world point under (sx,sy) in frame a
    const nx = (wx - b.x) * b.z + W / 2,
      ny = (wy - b.y) * b.z + H / 2;
    m = Math.max(m, Math.hypot(nx - sx, ny - sy));
  }
  rows.push({ f, v: m });
}
const sorted = rows.map((r) => r.v).sort((p, q) => p - q);
const pct = (p: number) => sorted[Math.floor(p * (sorted.length - 1))];
console.log(
  'px/khung  p50',
  pct(0.5).toFixed(1),
  ' p90',
  pct(0.9).toFixed(1),
  ' p99',
  pct(0.99).toFixed(1),
  ' max',
  sorted[sorted.length - 1].toFixed(1),
);
// peaks: local maxima above 25 px/frame, with frame
const peaks = rows.filter((r, i) => r.v > 25 && (i === 0 || rows[i - 1].v <= r.v) && (i === rows.length - 1 || rows[i + 1].v < r.v));
console.log(peaks.map((p) => `${p.f}:${p.v.toFixed(0)}`).join(' '));
