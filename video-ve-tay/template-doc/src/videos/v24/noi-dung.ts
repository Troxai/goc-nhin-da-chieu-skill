// 24 · Vàng miếng SJC vs Vàng nhẫn 9999 (01/01/2027) — Góc nhìn đa chiều (Tuyến 3 · So sánh A vs B)
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, at, sayC, underline } from '../../parts';
import { bar, coins, noSign, padlock, warnSign } from '../../parts2';
import { Pt, ellipsePts, move, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Filled rounded pill card with centred text. */
const pill = (A: Art, cx: number, cy: number, w: number, h: number, fill: string, txt: Txt, ink: string, border = NAVY) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(24, h / 2));
    A.outlines([r], { w: 4.5, color: border, wobble: 0.5, layer: 5 });
    const f = A.fill(r, fill, { layer: 1 });
    A.fill(move(r, 6, 8), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.text(txt, cx - txt.width / 2, cy + txt.cap / 2, { paint: ink, dur: 5 });
  });

/** Clean bordered panel card with soft shadow. */
const panel = (A: Art, x: number, y: number, w: number, h: number, fill: string, border = NAVY, rad = 22) => {
  const card = roundRect(x, y, w, h, rad);
  A.outlines([card], { w: 4.5, color: border, wobble: 0.6, layer: 4 });
  const cf = A.fill(card, fill, { layer: 1 });
  A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.14, with: cf });
};

/** Hand-drawn gold bullion bar (trapezoid 3D bar with warm gold gradient). */
const goldBar = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const top: Pt[] = [
      [cx - 72 * s, cy - 28 * s],
      [cx + 72 * s, cy - 28 * s],
      [cx + 50 * s, cy + 4 * s],
      [cx - 50 * s, cy + 4 * s],
    ];
    const body: Pt[] = [
      [cx - 98 * s, cy + 36 * s],
      [cx + 98 * s, cy + 36 * s],
      [cx + 72 * s, cy - 28 * s],
      [cx - 72 * s, cy - 28 * s],
    ];
    const front: Pt[] = [
      [cx - 98 * s, cy + 36 * s],
      [cx + 98 * s, cy + 36 * s],
      [cx + 50 * s, cy + 4 * s],
      [cx - 50 * s, cy + 4 * s],
    ];
    const fb = A.fill(body, lin('#FFE082', '#D97706', 85), { layer: 1 });
    A.fill(move(body, 7 * s, 9 * s), SHADOW, { layer: 0, opacity: 0.22, with: fb });
    A.fill(top, lin('#FFF3B0', '#FBBF24', 90), { layer: 1.5, with: fb });
    A.fill(front, lin('#F59E0B', '#B45309', 90), { layer: 1.6, with: fb });
    A.outlines([body, top, front], { w: 4.5, sharp: true, color: '#78350F', wobble: 0.5, layer: 5 });
    // Shine strokes above bar
    A.line(
      [
        [cx - 46 * s, cy - 48 * s],
        [cx - 34 * s, cy - 36 * s],
      ],
      { w: 4, color: '#D97706', wobble: 0.3, layer: 6 },
    );
    A.line(
      [
        [cx, cy - 58 * s],
        [cx, cy - 40 * s],
      ],
      { w: 4, color: '#D97706', wobble: 0.3, layer: 6 },
    );
    A.line(
      [
        [cx + 46 * s, cy - 48 * s],
        [cx + 34 * s, cy - 36 * s],
      ],
      { w: 4, color: '#D97706', wobble: 0.3, layer: 6 },
    );
  });

/** Hand-drawn 9999 round gold ring (thick golden torus with cream inner hole). */
const goldRing = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const outer = ellipsePts(cx, cy, 62 * s, 54 * s, -100, 32);
    const inner = ellipsePts(cx, cy + 2 * s, 35 * s, 29 * s, -100, 28);
    const f = A.fill(outer, lin('#FFF3B0', '#D97706', 65), { layer: 1 });
    A.fill(move(outer, 7 * s, 9 * s), SHADOW, { layer: 0, opacity: 0.22, with: f });
    A.fill(inner, '#FEF3C7', { layer: 1.8, with: f });
    A.outlines([outer, inner], { w: 4.8, color: '#78350F', wobble: 0.55, layer: 5 });
    // Glint lines at top-right rim
    A.line(
      [
        [cx + 46 * s, cy - 52 * s],
        [cx + 32 * s, cy - 38 * s],
      ],
      { w: 4, color: '#D97706', wobble: 0.3, layer: 6 },
    );
    A.line(
      [
        [cx + 62 * s, cy - 34 * s],
        [cx + 44 * s, cy - 28 * s],
      ],
      { w: 4, color: '#D97706', wobble: 0.3, layer: 6 },
    );
  });

/** Small plunging chart card for 2026 gold crash visual. */
const chartDown = (A: Art, x: number, y: number, w: number, h: number, color = '#D32F2F') =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.outlines([card], { w: 5, wobble: 0.6, layer: 5 });
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 8, 10), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.line(
      [
        [x + 30, y + 24],
        [x + 30, y + h - 30],
        [x + w - 24, y + h - 30],
      ],
      { w: 5, color: NAVY, wobble: 0.5, layer: 5 },
    );
    const pts: Pt[] = [
      [x + 48, y + 48],
      [x + w * 0.36, y + 70],
      [x + w * 0.56, y + 58],
      [x + w - 42, y + h - 52],
    ];
    A.line(pts, { w: 9, color, wobble: 0.5, layer: 6 });
    const tip = pts[pts.length - 1];
    A.line(
      [
        [tip[0] - 28, tip[1] - 4],
        tip,
        [tip[0] - 8, tip[1] - 28],
      ],
      { w: 9, color, wobble: 0.4, layer: 6 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: SJC Gold Bar (133.1M)
    panel(A, -385, -260, 344, 326, '#EFF6FF', NAVY, 22);
    const leftPill = pill(A, -213, -206, 286, 52, '#FFFFFF', T.a2, NAVY, NAVY);
    const barIcon = goldBar(A, -213, -104, 0.82);
    sayC(A, T.a3, -213, -16, NAVY);
    sayC(A, T.a4, -213, 30, NAVY);
    float(leftPill, 2.5, 92);
    float(barIcon, 3.0, 84);
    // Center VS
    sayC(A, T.a5, 0, -98, RED);
    // Right: BTMC 9999 Gold Ring (133.9M - higher than SJC by 800k!)
    panel(A, 41, -260, 344, 326, '#FEF3C7', '#D97706', 22);
    const rightPill = pill(A, 213, -206, 286, 52, '#FFFFFF', T.a6, '#B45309', '#D97706');
    const ringIcon = goldRing(A, 213, -104, 0.84);
    sayC(A, T.a7, 213, -16, RED);
    sayC(A, T.a8, 213, 30, RED);
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    float(ringIcon, 3.4, 88);
    // Bottom alert: Decree 232 ended monopoly in 10/2025
    cue('s02');
    panel(A, -385, 98, 770, 256, '#FEE2E2', RED, 24);
    const w = A.grab(() => warnSign(A, -292, 226, 0.45));
    shake(w, boxOf(w).c, 2.4, 68, 12);
    sayC(A, T.a9, 72, 162, RED);
    sayC(A, T.a10, 72, 216, NAVY);
    const qPill = pill(A, 72, 290, 480, 58, '#FFFFFF', T.a11, NAVY, RED);
    pulse(qPill, boxOf(qPill).c, 80, 0.035, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Box 1 (Top-Left): SJC bar prices 01/01/2027
    panel(A, -385, -266, 370, 290, '#EFF6FF', NAVY, 22);
    pill(A, -200, -214, 312, 50, '#FFFFFF', T.b2, NAVY, NAVY);
    const pStat = A.grab(() => sayC(A, T.b3, -200, -142, NAVY));
    pulse(pStat, boxOf(pStat).c, 84, 0.035, 0, 14);
    sayC(A, T.b4, -200, -88, RED);
    bar(A, -336, -64, 272, 24, 0.89, '#1D4ED8');
    sayC(A, T.b4b, -200, -4, NAVY);
    // Box 2 (Top-Right): 3 ring gold prices
    cue('s04');
    panel(A, 15, -266, 370, 290, '#FEF3C7', '#D97706', 22);
    pill(A, 200, -214, 312, 50, '#FFFFFF', T.b5, '#B45309', '#D97706');
    sayC(A, T.b6, 200, -146, RED);
    sayC(A, T.b7, 200, -96, NAVY);
    sayC(A, T.b7b, 200, -46, RED);
    sayC(A, T.b7c, 200, 2, '#B45309');
    // Box 3 (Bottom-Left): 1B VND in SJC over 2026 -> 846M
    cue('s05');
    panel(A, -385, 48, 370, 310, '#FEE2E2', RED, 22);
    pill(A, -200, 100, 318, 50, '#FFFFFF', T.b8, RED, RED);
    sayC(A, T.b9, -200, 166, NAVY);
    const lStat = A.grab(() => sayC(A, T.b10, -200, 222, RED));
    shake(lStat, boxOf(lStat).c, 2.0, 74, 12);
    bar(A, -336, 242, 272, 22, 0.846, RED);
    sayC(A, T.b11, -200, 302, RED);
    sayC(A, T.b12, -200, 340, NAVY);
    // Box 4 (Bottom-Right): 1B VND in SJC ring over 2026 -> 866M (+20M vs bar)
    cue('s06');
    panel(A, 15, 48, 370, 310, '#ECFDF5', GREEN, 22);
    pill(A, 200, 100, 318, 50, '#FFFFFF', T.b13, GREEN, GREEN);
    sayC(A, T.b14, 200, 166, NAVY);
    const rStat = A.grab(() => sayC(A, T.b15, 200, 222, GREEN));
    pulse(rStat, boxOf(rStat).c, 80, 0.04, 0, 14);
    bar(A, 64, 242, 272, 22, 0.866, GREEN);
    sayC(A, T.b16, 200, 302, GREEN);
    sayC(A, T.b17, 200, 340, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s07');
    title(A, T.c1, 0, -335, 'red');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, RED, 6);
    // Top panel: 2026 crash (-36% world, -63.3M SJC from peak 191.3M)
    panel(A, -385, -262, 770, 300, '#FEE2E2', RED, 22);
    const dc = A.grab(() => at(A, -223, -112, () => chartDown(A, -135, -100, 270, 200, RED), 0.96));
    float(dc, 2.5, 90);
    sayC(A, T.c2, 148, -200, NAVY);
    sayC(A, T.c3, 148, -148, RED);
    const drop = A.grab(() => {
      sayC(A, T.c4, 148, -86, RED);
      underline(A, 148 - T.c4.width / 2, 148 + T.c4.width / 2, -74, RED, 5);
    });
    shake(drop, boxOf(drop).c, 2.2, 72, 12);
    pill(A, 148, -24, 412, 52, '#FFFFFF', T.c5, NAVY, RED);
    sayC(A, T.c6, 148, 28, NAVY);
    // Bottom panel: 1B VND today loses 30M immediately on 4M spread
    cue('s08');
    panel(A, -385, 68, 770, 288, '#FEF3C7', '#D97706', 22);
    const cs = A.grab(() => coins(A, -288, 282, 4, 40));
    float(cs, 3.0, 88);
    const topP = pill(A, 86, 130, 488, 54, '#FFFFFF', T.c7, '#B45309', '#D97706');
    pulse(topP, boxOf(topP).c, 82, 0.035, 0, 14);
    sayC(A, T.c8, 86, 196, NAVY);
    sayC(A, T.c9, 86, 248, RED);
    const hit = A.grab(() => sayC(A, T.c10, 86, 304, RED));
    shake(hit, boxOf(hit).c, 2.2, 70, 12);
    sayC(A, T.c11, 86, 342, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    // Row 1: Paradox statement
    panel(A, -385, -264, 770, 132, '#EFF6FF', NAVY, 22);
    const ns = A.grab(() => noSign(A, -292, -198, 40));
    shake(ns, boxOf(ns).c, 2.2, 70, 12);
    sayC(A, T.d2, 74, -208, RED);
    sayC(A, T.d3, 74, -158, NAVY);
    // Row 2: Hidden cost 1 — World spread 20-21M
    cue('s10');
    panel(A, -385, -108, 770, 204, '#FEF3C7', '#D97706', 22);
    const gb = goldBar(A, -292, -4, 0.72);
    float(gb, 3.0, 90);
    pill(A, 84, -56, 492, 52, '#FFFFFF', T.d4, '#B45309', '#D97706');
    sayC(A, T.d5, 84, 14, RED);
    sayC(A, T.d6, 84, 68, NAVY);
    // Row 3: Hidden cost 2 — Selling ring gold at another shop
    cue('s11');
    panel(A, -385, 118, 770, 240, '#FEE2E2', RED, 22);
    const gr = goldRing(A, -292, 238, 0.76);
    float(gr, 3.2, 86);
    const b2p = pill(A, 84, 168, 492, 52, '#FFFFFF', T.d7, RED, RED);
    pulse(b2p, boxOf(b2p).c, 80, 0.035, 0, 14);
    sayC(A, T.d8, 84, 232, NAVY);
    sayC(A, T.d9, 84, 282, RED);
    sayC(A, T.d10, 84, 330, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -335, 'navy');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, NAVY, 5);
    // Left tall card: New rules 2026 (Decree 232, 0.1% tax deferred, Decree 390 >=5M cashless)
    panel(A, -385, -262, 366, 526, '#FEE2E2', RED, 22);
    pill(A, -202, -206, 310, 50, '#FFFFFF', T.e2, RED, RED);
    sayC(A, T.e3, -202, -138, NAVY);
    sayC(A, T.e4, -202, -92, NAVY);
    const lk = A.grab(() => padlock(A, -202, 16, 0.62));
    shake(lk, boxOf(lk).c, 2.0, 76, 12);
    sayC(A, T.e5, -202, 134, RED);
    sayC(A, T.e6, -202, 178, RED);
    const kPill = pill(A, -202, 226, 312, 48, '#FFFFFF', T.e7, RED, RED);
    pulse(kPill, boxOf(kPill).c, 82, 0.035, 0, 14);
    // Right tall card: How to pick based on wallet & horizon
    cue('s13');
    panel(A, 19, -262, 366, 526, '#ECFDF5', GREEN, 22);
    pill(A, 202, -206, 310, 50, '#FFFFFF', T.e8, GREEN, GREEN);
    // Choice 1: SJC bar
    panel(A, 40, -158, 324, 102, '#FFFFFF', NAVY, 16);
    sayC(A, T.e9a, 202, -118, NAVY);
    sayC(A, T.e9b, 202, -74, NAVY);
    // Choice 2: Ring gold 9999
    panel(A, 40, -38, 324, 102, '#FFFFFF', '#D97706', 16);
    sayC(A, T.e10a, 202, 2, '#B45309');
    sayC(A, T.e10b, 202, 46, NAVY);
    // Rule 3: No leverage, 5-15% cap
    panel(A, 40, 82, 324, 102, '#FFFFFF', RED, 16);
    sayC(A, T.e11a, 202, 122, RED);
    sayC(A, T.e11b, 202, 166, NAVY);
    const sPill = pill(A, 202, 224, 316, 48, '#D1FAE5', T.e12, GREEN, GREEN);
    pulse(sPill, boxOf(sPill).c, 80, 0.035, 0, 16);
    // Bottom source strip
    panel(A, -385, 286, 770, 74, '#EFF6FF', NAVY, 20);
    sayC(A, T.e13, 0, 330, NAVY);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's14', 's15'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's15' },
};
