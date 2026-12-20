// More props for the vertical series, drawn like those in parts.ts: sketchy ink outline on top, colour with
// a gradient under it, a soft shadow on the paper, a white highlight. Each one is centred on (cx, cy) and
// returns the actions it added, so idle loops (wb/loops) can be put on it.
import { Art, SHADOW, Txt, box, lin, rad } from './art';
import { Action, Paint } from './wb/engine';
import { Pt, arcPts, ellipsePts, move, rectPts, rng, rotate, roundPoly, roundRect, spline } from './wb/geom';
import { DARK, MARKS, dogEar, scrawl, sheet, signature } from './parts';

const ink = (A: Art, polys: Pt[][], w = 5.5) => A.outlines(polys, { w, wobble: 0.8, layer: 5 });
const shade = (A: Art, poly: Pt[], with_: Action, dx = 9, dy = 11, op = 0.18) =>
  A.fill(move(poly, dx, dy), SHADOW, { layer: 0, opacity: op, with: with_ });

/** Yellow warning triangle with an exclamation mark; about 300 x 260 at s = 1. */
export const warnSign = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const R = 140 * s;
    const tri = roundPoly(
      [
        [cx, cy - R],
        [cx + R * 1.12, cy + R * 0.84],
        [cx - R * 1.12, cy + R * 0.84],
      ],
      24 * s,
    );
    ink(A, [tri], 6);
    const f = A.fill(tri, lin('#FFE48A', '#F09A12', 70), { layer: 1 });
    shade(A, tri, f, 10 * s, 12 * s, 0.2);
    const inner = tri.map(([x, y]) => [cx + (x - cx) * 0.78, cy + R * 0.1 + (y - cy) * 0.78] as Pt);
    A.line(inner, { closed: true, w: 4, color: '#8A5600', opacity: 0.45, layer: 3, wobble: 0.6 });
    A.line(
      [
        [cx, cy - R * 0.42],
        [cx, cy + R * 0.22],
      ],
      { w: 28 * s, color: DARK, wobble: 0.3, step: 400, layer: 6 },
    );
    A.fill(ellipsePts(cx, cy + R * 0.52, 16 * s, 16 * s, -100, 24), DARK, { layer: 6, dur: 3 });
  });

/** A QR code on a white card, size x size. */
export const qrCode = (A: Art, cx: number, cy: number, size: number, seed = 7) =>
  A.grab(() => {
    A.tl.group();
    const h = size / 2;
    const card = roundRect(cx - h, cy - h, size, size, size * 0.07);
    ink(A, [card], 5);
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    shade(A, card, f, 8, 10, 0.16);
    const n = 21;
    const m = (size * 0.84) / n;
    const x0 = cx - (m * n) / 2;
    const y0 = cy - (m * n) / 2;
    const r = rng(seed);
    const cells: Pt[][] = [];
    const finder = (i: number, j: number) => {
      for (const [a, b] of [
        [0, 0],
        [n - 7, 0],
        [0, n - 7],
      ])
        if (i >= a && i < a + 7 && j >= b && j < b + 7) {
          const u = i - a;
          const v = j - b;
          return u === 0 || v === 0 || u === 6 || v === 6 || (u >= 2 && u <= 4 && v >= 2 && v <= 4) ? 1 : 0;
        }
      return -1;
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const k = finder(i, j);
        if (k === 1 || (k === -1 && r() < 0.46)) cells.push(rectPts(x0 + i * m, y0 + j * m, m * 1.02, m * 1.02));
      }
    A.fill(cells, '#1E1E26', { layer: 2, W: m * 4, angle: 0, dur: 14 });
  });

/** Padlock, about 170 wide and 230 tall at s = 1 (closed). */
export const padlock = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const w = 170 * s;
    const h = 130 * s;
    const body = roundRect(cx - w / 2, cy - h * 0.2, w, h, 18 * s);
    const shackle = arcPts(cx, cy - h * 0.2, w * 0.32, h * 0.62, 180, 360, 8);
    A.line(shackle, { w: 22 * s, color: '#8D96A6', wobble: 0.4, layer: 2, cap: 'butt' });
    A.line(shackle, { w: 6, color: '#4A5260', wobble: 0.4, layer: 2.5 });
    ink(A, [body], 6);
    const f = A.fill(body, lin('#FFD772', '#C77E12', 75), { layer: 1 });
    shade(A, body, f, 10 * s, 12 * s, 0.2);
    A.line(arcPts(cx - w * 0.16, cy + h * 0.1, w * 0.26, h * 0.22, 200, 260), { w: 6, color: '#FFFFFF', opacity: 0.6, layer: 3 });
    A.fill(ellipsePts(cx, cy + h * 0.3, 16 * s, 16 * s, -100, 20), '#3A2A10', { layer: 3, dur: 3 });
    A.fill(
      [
        [cx - 7 * s, cy + h * 0.34],
        [cx + 7 * s, cy + h * 0.34],
        [cx + 10 * s, cy + h * 0.6],
        [cx - 10 * s, cy + h * 0.6],
      ],
      '#3A2A10',
      { layer: 3, dur: 3 },
    );
  });

/** A gold key lying at deg, about 300 long at s = 1. */
export const keyProp = (A: Art, cx: number, cy: number, s = 1, deg = -20) =>
  A.grab(() => {
    A.tl.group();
    const o: Pt = [cx, cy];
    const ring = ellipsePts(cx - 95 * s, cy, 58 * s, 58 * s, -100, 40);
    const hole = ellipsePts(cx - 110 * s, cy, 20 * s, 20 * s, -100, 24);
    const shaft: Pt[] = [
      [cx - 42 * s, cy - 13 * s],
      [cx + 150 * s, cy - 13 * s],
      [cx + 150 * s, cy + 13 * s],
      [cx + 128 * s, cy + 13 * s],
      [cx + 128 * s, cy + 44 * s],
      [cx + 104 * s, cy + 44 * s],
      [cx + 104 * s, cy + 13 * s],
      [cx + 82 * s, cy + 13 * s],
      [cx + 82 * s, cy + 36 * s],
      [cx + 62 * s, cy + 36 * s],
      [cx + 62 * s, cy + 13 * s],
      [cx - 42 * s, cy + 13 * s],
    ];
    const R = (p: Pt[]) => rotate(p, deg, o);
    ink(A, [R(ring), R(hole), R(shaft)], 5);
    const gold = lin('#FFE08A', '#C98A16', 60);
    const f = A.fill([R(ring), R(hole)], gold, { layer: 1, evenOdd: true });
    A.fill(R(shaft), gold, { layer: 1, with: f });
    shade(A, R(ring), f, 8, 10, 0.18);
    shade(A, R(shaft), f, 8, 10, 0.18);
    A.line(R(arcPts(cx - 95 * s, cy, 42 * s, 42 * s, 200, 280)), { w: 6, color: '#FFFFFF', opacity: 0.6, layer: 3 });
  });

/** Apartment tower: front face and a side in shade, rows of windows; base on the ground line. */
export const tower = (A: Art, cx: number, base: number, w: number, h: number, floors = 8, lit = true) =>
  A.grab(() => {
    A.tl.group();
    const D: Pt = [w * 0.22, -w * 0.16];
    const b = box([cx - w / 2, base], w, h, D);
    ink(A, [b.front, b.top, b.side], 5);
    const f = A.fill(b.front, lin('#E9EEF6', '#A9B7CC', 80), { layer: 1 });
    A.fill(b.top, '#F4F7FB', { layer: 1, with: f });
    A.fill(b.side, lin('#8FA0BA', '#5E6F8C', 90), { layer: 1, with: f });
    A.soft(cx + w * 0.15, base + 4, w * 0.75, 12, 0.3);
    const cols = Math.max(2, Math.round(w / 52));
    const gx = w / cols;
    const gy = (h - 30) / floors;
    const wins: Pt[][] = [];
    for (let r = 0; r < floors; r++) for (let c = 0; c < cols; c++) wins.push(rectPts(cx - w / 2 + c * gx + gx * 0.22, base - h + 18 + r * gy + gy * 0.2, gx * 0.56, gy * 0.56));
    A.fill(wins, lit ? lin('#BFE3FF', '#5E9BD6', 70) : '#7D8AA0', { layer: 2, W: gx * 2, angle: 90, dur: 10 });
    A.outlines(wins.filter((_, i) => i % 3 === 0), { w: 2.5, color: '#3D4F6E', layer: 3, wobble: 0.5 });
  });

/** Yellow tower crane: mast, jib, hook; mast foot at (x, base). */
export const crane = (A: Art, x: number, base: number, h: number, jib = 300) =>
  A.grab(() => {
    A.tl.group();
    const top = base - h;
    const mast = [rectPts(x - 18, top, 36, h)];
    const lattice: Pt[][] = [];
    for (let y = top; y < base - 30; y += 40)
      lattice.push([
        [x - 18, y],
        [x + 18, y + 40],
      ]);
    A.fill(mast[0], lin('#FFD54A', '#E3A100', 0), { layer: 1 });
    A.outlines(mast, { w: 4, layer: 5, wobble: 0.6 });
    A.tl.lines(lattice, { w: 3, color: '#8A6200', layer: 4 });
    const arm: Pt[] = [
      [x - jib * 0.3, top - 10],
      [x + jib, top - 10],
      [x + jib, top + 12],
      [x - jib * 0.3, top + 12],
    ];
    A.fill(arm, lin('#FFD54A', '#E3A100', 90), { layer: 1 });
    A.outlines([arm], { w: 4, layer: 5, wobble: 0.6 });
    A.fill(rectPts(x - jib * 0.3, top + 12, 50, 40), '#6B7280', { layer: 1 });
    A.line(
      [
        [x + jib * 0.75, top + 12],
        [x + jib * 0.75, top + h * 0.42],
      ],
      { w: 3, color: DARK, layer: 4 },
    );
    A.line(arcPts(x + jib * 0.75, top + h * 0.42 + 14, 14, 14, 270, 470), { w: 5, color: DARK, layer: 4 });
  });

/** A stack of n gold coins, bottom coin on base; returns the coins (for a hop loop). */
export const coins = (A: Art, cx: number, base: number, n = 4, r = 70) =>
  A.grab(() => {
    A.tl.group();
    const th = r * 0.22;
    for (let i = 0; i < n; i++) {
      const y = base - i * th;
      const side: Pt[] = [...arcPts(cx, y, r, r * 0.38, 0, 180, 10), [cx - r, y - th], ...arcPts(cx, y - th, r, r * 0.38, 180, 0, 10).slice(1), [cx + r, y]];
      const topF = ellipsePts(cx, y - th, r, r * 0.38, -100, 36);
      A.outlines([side, topF], { w: 4.5, wobble: 0.6, layer: 5 });
      const f = A.fill(side, lin('#E8A920', '#A86A06', 90), { layer: 1 });
      A.fill(topF, rad([
        [0, '#FFF1B0'],
        [0.6, '#F7C844'],
        [1, '#D99A12'],
      ]), { layer: 1.2, with: f });
      if (i === 0) A.soft(cx + 8, base + 6, r * 1.1, 12, 0.3);
    }
  });

/** A small chart whose line climbs: axes, the line, a red arrow head; box x, y, w, h. */
export const chartUp = (A: Art, x: number, y: number, w: number, h: number, color = '#D32F2F') =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    ink(A, [card], 5);
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    shade(A, card, f, 9, 11, 0.16);
    A.line(
      [
        [x + 30, y + 24],
        [x + 30, y + h - 30],
        [x + w - 24, y + h - 30],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 50, y + h - 60],
      [x + w * 0.32, y + h * 0.62],
      [x + w * 0.5, y + h * 0.7],
      [x + w * 0.7, y + h * 0.38],
      [x + w - 50, y + 46],
    ];
    A.line(pts, { w: 9, color, layer: 6, sharp: true, wobble: 0.6 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 22, t[1] - 18],
        [t[0] - 26, t[1] - 6],
        [t[0] + 6, t[1] + 26],
      ],
      color,
      { layer: 6, dur: 3 },
    );
  });

/** Judge's gavel resting at deg over a sound block; about 320 x 200 at s = 1. */
export const gavel = (A: Art, cx: number, cy: number, s = 1, deg = -30) =>
  A.grab(() => {
    A.tl.group();
    const o: Pt = [cx, cy];
    const blk = ellipsePts(cx + 40 * s, cy + 92 * s, 110 * s, 30 * s, -100, 36);
    const blkSide: Pt[] = [...arcPts(cx + 40 * s, cy + 92 * s, 110 * s, 30 * s, 0, 180, 10), [cx - 70 * s, cy + 70 * s], [cx + 150 * s, cy + 70 * s]];
    const head = rotate(roundRect(cx - 60 * s, cy - 120 * s, 120 * s, 70 * s, 14 * s), deg, o);
    const handle = rotate(rectPts(cx - 10 * s, cy - 55 * s, 20 * s, 190 * s), deg, o);
    ink(A, [blk, head, handle], 5);
    const fb = A.fill(blk, lin('#C98B57', '#7A4A24', 80), { layer: 1 });
    A.fill(blkSide, '#6A3E1C', { layer: 0.9, with: fb });
    A.soft(cx + 50 * s, cy + 104 * s, 130 * s, 14 * s, 0.3);
    const fh = A.fill(head, lin('#B5763E', '#5E3416', 70), { layer: 1.5 });
    A.fill(handle, lin('#C98B57', '#7A4A24', 0), { layer: 1.4, with: fh });
    A.line(rotate(arcPts(cx, cy - 85 * s, 40 * s, 20 * s, 200, 250), deg, o), { w: 5, color: '#FFFFFF', opacity: 0.5, layer: 3 });
  });

/** Red map pin, tip at (cx, cy + s * 120). */
export const pin = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const R = 62 * s;
    const shape = spline(
      [
        [cx, cy + R * 1.95],
        [cx - R * 0.62, cy + R * 0.7],
        [cx - R, cy - R * 0.1],
        [cx - R * 0.7, cy - R * 0.82],
        [cx, cy - R * 1.08],
        [cx + R * 0.7, cy - R * 0.82],
        [cx + R, cy - R * 0.1],
        [cx + R * 0.62, cy + R * 0.7],
      ],
      true,
      5,
    );
    ink(A, [shape], 5.5);
    const f = A.fill(shape, rad([
      [0, '#FF8A80'],
      [0.55, '#E53935'],
      [1, '#A31515'],
    ]), { layer: 1 });
    A.soft(cx + 6, cy + R * 1.98, R * 0.7, 9 * s, 0.35);
    A.fill(ellipsePts(cx, cy - R * 0.12, R * 0.38, R * 0.38, -100, 28), '#FFFFFF', { layer: 2, with: f });
  });

/** Desk calculator, box x, y, w, h (h about 1.4 w). */
export const calculator = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const body = roundRect(x, y, w, h, w * 0.1);
    ink(A, [body], 5.5);
    const f = A.fill(body, lin('#5C6B84', '#27324A', 70), { layer: 1 });
    shade(A, body, f, 10, 12, 0.2);
    const scr = roundRect(x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.2, 8);
    A.fill(scr, lin('#D9F2C4', '#9CC98A', 90), { layer: 2 });
    A.outlines([scr], { w: 3, layer: 4 });
    const keys: Pt[][] = [];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) keys.push(roundRect(x + w * 0.1 + c * w * 0.205, y + h * 0.36 + r * h * 0.155, w * 0.16, h * 0.11, 6));
    A.fill(keys, lin('#F4F6FA', '#C3CAD6', 90), { layer: 2, W: 40, angle: 0, dur: 8 });
    A.fill(keys.slice(-1), lin('#FFB36B', '#E5731A', 90), { layer: 2.2, dur: 2 });
  });

/** A document: sheet with a folded corner, an optional title, scribbled lines, a red seal and a signature. */
export const docSheet = (
  A: Art,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { title?: Txt; titleColor?: Paint; lines?: number; seal?: boolean; sign?: boolean; paint?: Paint; seed?: number } = {},
) =>
  A.grab(() => {
    const d = dogEar(x, y, w, h, Math.min(46, w * 0.16));
    sheet(A, d.poly, d.ear, o.paint);
    let ty = y + 34;
    if (o.title) {
      A.text(o.title, x + w / 2 - o.title.width / 2, y + 30 + o.title.cap, { paint: o.titleColor ?? '#1D3557', dur: 8 });
      ty = y + 60 + o.title.cap;
    }
    const n = o.lines ?? 4;
    const ws = Array.from({ length: n }, (_, i) => w * (i % 3 === 2 ? 0.5 : 0.74));
    scrawl(A, x + w * 0.12, ty, ws, Math.min(34, (h * 0.5) / n), '#5A6B85', o.seed ?? 3);
    if (o.seal) {
      const c: Pt = [x + w * 0.28, y + h - h * 0.17];
      const r = Math.min(w, h) * 0.12;
      A.outlines([ellipsePts(c[0], c[1], r, r, -100, 30), ellipsePts(c[0], c[1], r * 0.74, r * 0.74, -100, 26)], { w: 4, color: '#C62828', layer: 4 });
      A.fill(ellipsePts(c[0], c[1], r, r, -100, 30), '#E53935', { layer: 3, opacity: 0.18 });
    }
    if (o.sign) signature(A, x + w * 0.52, y + h - h * 0.15, w * 0.36);
  });

/** Horizontal bar filled to p (0..1): track, fill, outline. */
export const bar = (A: Art, x: number, y: number, w: number, h: number, p: number, paint: Paint) =>
  A.grab(() => {
    A.tl.group();
    const track = roundRect(x, y, w, h, h / 2);
    A.fill(track, '#E6E0D4', { layer: 1 });
    const fill = roundRect(x, y, Math.max(h, w * p), h, h / 2);
    A.fill(fill, paint, { layer: 2, W: h * 2, angle: 0, dur: 12 });
    A.outlines([track], { w: 4, layer: 5, wobble: 0.6 });
  });

/** A red "wrong" circle-slash over something (prohibited). */
export const noSign = (A: Art, cx: number, cy: number, r: number) =>
  A.grab(() => {
    A.tl.group();
    const ring = ellipsePts(cx, cy, r, r, -100, 48);
    const m = A.line(ring, { closed: true, w: r * 0.16, color: '#E53935', wobble: 0.5, layer: 6 });
    A.line(
      [
        [cx - r * 0.7, cy - r * 0.7],
        [cx + r * 0.7, cy + r * 0.7],
      ],
      { w: r * 0.16, color: '#E53935', wobble: 0.4, step: 400, layer: 6 },
    );
    MARKS.push({ kind: 'cross', a: m });
  });
