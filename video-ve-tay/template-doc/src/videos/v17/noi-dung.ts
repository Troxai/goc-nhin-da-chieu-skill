// 17 · Sập hơn 60 triệu/lượng mà Phố Wall vẫn hô 5.000 đô: 4 chốt chặn mua vàng 2027!
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, alarmClock, sayC, shield, underline } from '../../parts';
import { calculator, coins, padlock, warnSign } from '../../parts2';
import { Pt, move, rectPts, roundRect } from '../../wb/geom';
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

/** Horizontal comparison bar with sketchy ink outline and drop shadow. */
const hBar = (A: Art, x: number, y: number, w: number, h: number, paint: ReturnType<typeof lin>) =>
  A.grab(() => {
    A.tl.group();
    const r = rectPts(x, y, w, h);
    const f = A.fill(r, paint, { layer: 1 });
    A.fill(move(r, 6, 7), SHADOW, { layer: 0, opacity: 0.15, with: f });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.5, layer: 5 });
  });

/** 3D gold ingot bar prop centred at (cx, cy). */
const goldBar = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const base: Pt[] = [
      [cx - 98 * s, cy + 44 * s],
      [cx + 98 * s, cy + 44 * s],
      [cx + 76 * s, cy - 18 * s],
      [cx - 76 * s, cy - 18 * s],
    ];
    const top: Pt[] = [
      [cx - 76 * s, cy - 18 * s],
      [cx + 76 * s, cy - 18 * s],
      [cx + 58 * s, cy - 48 * s],
      [cx - 58 * s, cy - 48 * s],
    ];
    const f1 = A.fill(base, lin('#F5B82E', '#B7790A', 90), { layer: 1 });
    A.fill(move(base, 8 * s, 10 * s), SHADOW, { layer: 0, opacity: 0.18, with: f1 });
    A.fill(top, lin('#FFF1A8', '#F2B544', 60), { layer: 2 });
    A.outlines([base, top], { w: 5, sharp: true, wobble: 0.6, layer: 5 });
    A.line(
      [
        [cx - 40 * s, cy - 33 * s],
        [cx + 30 * s, cy - 33 * s],
      ],
      { w: 5, color: '#FFFFFF', opacity: 0.72, layer: 6 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    sayC(A, T.a2, -205, -182, NAVY);
    const bar = goldBar(A, -205, -62, 1.02);
    float(bar, 5, 90);
    sayC(A, T.a3, -205, 52, RED);
    sayC(A, T.a6, -26, -48, RED);
    const wall = pill(A, 205, -68, 336, 138, '#ECFDF5', T.a4, GREEN, GREEN);
    pulse(wall, boxOf(wall).c, 84, 0.045, 0, 14);
    sayC(A, T.a5, 205, 52, NAVY);
    cue('s02');
    panel(A, -385, 118, 770, 250, '#FEF3C7', '#D97706', 24);
    sayC(A, T.a7, 0, 190, NAVY);
    sayC(A, T.a8, 0, 256, NAVY);
    const badge = pill(A, 0, 326, 460, 62, '#FEE2E2', T.a9, RED, RED);
    pulse(badge, boxOf(badge).c, 80, 0.04, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335);
    const drop = pill(A, 0, -225, 760, 86, '#FEE2E2', T.b2, RED, RED);
    shake(drop, boxOf(drop).c, 2, 74, 12);
    cue('s04');
    panel(A, -385, -142, 365, 366, '#ECFDF5', GREEN, 22);
    sayC(A, T.b3, -202, -84, GREEN);
    const pile = A.grab(() => coins(A, -202, 46, 4, 52));
    float(pile, 3, 92);
    sayC(A, T.b4, -202, 128, NAVY);
    sayC(A, T.b5, -202, 186, GREEN);
    cue('s05');
    panel(A, 20, -142, 365, 366, '#FEE2E2', RED, 22);
    sayC(A, T.b6, 202, -84, RED);
    const fedPill = pill(A, 202, -4, 304, 72, '#FFFFFF', T.b7, RED, RED);
    shake(fedPill, boxOf(fedPill).c, 2.2, 68, 12);
    sayC(A, T.b8, 202, 74, NAVY);
    sayC(A, T.b9, 202, 134, RED);
    sayC(A, T.b10, 202, 190, NAVY);
    panel(A, -385, 254, 770, 124, '#FFF8E1', NAVY, 20);
    sayC(A, T.b11, 0, 306, NAVY);
    sayC(A, T.b12, 0, 356, RED);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 1, T.c1, 0, -330, 'navy');
    panel(A, -385, -258, 770, 214, '#FFFFFF', NAVY, 22);
    const wBar = hBar(A, -355, -228, 340, 44, lin('#6EE7B7', '#059669', 0));
    sayC(A, T.c2, 205, -195, GREEN);
    const sBar = hBar(A, -355, -166, 410, 44, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.c3, 215, -133, RED);
    float(wBar, 2, 96);
    pulse(sBar, boxOf(sBar).c, 84, 0.03, 0, 14);
    const diff = pill(A, 0, -84, 560, 48, '#FEE2E2', T.c4, RED, RED);
    shake(diff, boxOf(diff).c, 2, 72, 12);
    cue('s07');
    point(A, 2, T.c5, 0, 40, 'red');
    panel(A, -385, 112, 770, 138, '#FEF3C7', '#D97706', 22);
    sayC(A, T.c6, 0, 166, NAVY);
    sayC(A, T.c7, 0, 222, RED);
    cue('s08');
    panel(A, -385, 272, 770, 114, '#FEE2E2', RED, 22);
    calculator(A, -350, 282, 66, 94);
    sayC(A, T.c8, 42, 316, RED);
    sayC(A, T.c9, 42, 358, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, 3, T.d1, 0, -326, 'navy');
    panel(A, -385, -252, 770, 152, '#FFFFFF', NAVY, 22);
    const clk = A.grab(() => alarmClock(A, -278, -176, 48));
    shake(clk, boxOf(clk).c, 2.5, 66, 12);
    sayC(A, T.d2, 58, -196, RED);
    sayC(A, T.d3, 58, -138, NAVY);
    cue('s10');
    point(A, 4, T.d4, 0, 2, 'green');
    panel(A, -385, 74, 240, 110, '#ECFDF5', GREEN, 20);
    sayC(A, T.d5, -265, 120, GREEN);
    sayC(A, T.d6, -265, 162, NAVY);
    panel(A, -120, 74, 240, 110, '#ECFDF5', GREEN, 20);
    sayC(A, T.d7, 0, 120, GREEN);
    sayC(A, T.d8, 0, 162, NAVY);
    panel(A, 145, 74, 240, 110, '#ECFDF5', GREEN, 20);
    sayC(A, T.d9, 265, 120, GREEN);
    sayC(A, T.d10, 265, 162, NAVY);
    const noLoan = pill(A, 0, 228, 720, 48, '#FEE2E2', T.d11, RED, RED);
    pulse(noLoan, boxOf(noLoan).c, 82, 0.03, 0, 14);
    cue('s11');
    panel(A, -385, 276, 770, 108, '#FFF8E1', NAVY, 22);
    const sh = A.grab(() => shield(A, -304, 330, 62, 74));
    float(sh, 3, 94);
    sayC(A, T.d12, 46, 316, NAVY);
    sayC(A, T.d13, 46, 362, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -335, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, RED, 6);
    A.badge(-332, -214, 34, GT.d1);
    sayC(A, T.e2, 42, -198, RED);
    panel(A, -385, -152, 770, 198, '#FEE2E2', RED, 22);
    const w = warnSign(A, -268, -53, 0.5);
    shake(w, boxOf(w).c, 3, 66, 12);
    sayC(A, T.e3, 82, -104, NAVY);
    const fine = A.grab(() => {
      sayC(A, T.e4, 82, -40, RED);
      underline(A, 82 - T.e4.width / 2, 82 + T.e4.width / 2, -22, RED, 5);
    });
    pulse(fine, boxOf(fine).c, 82, 0.045, 0, 14);
    sayC(A, T.e5, 82, 18, NAVY);
    cue('s13');
    A.badge(-332, 100, 34, GT.d2);
    sayC(A, T.e6, 36, 116, RED);
    panel(A, -385, 166, 770, 212, '#FEF3C7', '#D97706', 22);
    const lk = padlock(A, -268, 272, 0.44);
    shake(lk, boxOf(lk).c, 2.8, 70, 12);
    sayC(A, T.e7, 80, 218, NAVY);
    sayC(A, T.e8, 80, 278, RED);
    sayC(A, T.e9, 80, 336, NAVY);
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
