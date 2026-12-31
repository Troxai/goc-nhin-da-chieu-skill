// 22 · Dân dừng vay mua nhà, sao lãi ông lớn BĐS vẫn tăng gần 5 lần? — Góc nhìn đa chiều (Tuyến 1 · Cơ chế dòng tiền)
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, at, bank, sayC, shield, underline } from '../../parts';
import { bar, calculator, chartUp, coins, noSign, padlock, tower, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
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

/** Small plunging chart card mirroring chartUp visually for contrast. */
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
      [x + w * 0.36, y + 72],
      [x + w * 0.58, y + 58],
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
    // Left: Real transactions hit 5-year low & households stopped borrowing
    panel(A, -385, -262, 344, 326, '#FEE2E2', RED, 22);
    const leftPill = pill(A, -213, -206, 286, 56, '#FFFFFF', T.a2, RED, RED);
    sayC(A, T.a3, -213, -134, NAVY);
    sayC(A, T.a4, -213, -82, RED);
    const downChart = A.grab(() => at(A, -213, 0, () => chartDown(A, -135, -80, 270, 160, RED), 0.56));
    float(leftPill, 2.5, 92);
    float(downChart, 3.2, 86);
    // Center VS
    sayC(A, T.a5, 0, -100, RED);
    // Right: Reported profit of big developers jumped nearly 5x
    panel(A, 41, -262, 344, 326, '#ECFDF5', GREEN, 22);
    const rightPill = pill(A, 213, -206, 270, 56, '#FFFFFF', T.a6, GREEN, GREEN);
    sayC(A, T.a7, 213, -134, NAVY);
    sayC(A, T.a8, 213, -82, GREEN);
    const upChart = A.grab(() => at(A, 213, 0, () => chartUp(A, -135, -80, 270, 160, GREEN), 0.56));
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    float(upChart, 3.4, 88);
    // Bottom alert: VinaCapital Dec 30-31 report
    cue('s02');
    panel(A, -385, 96, 770, 266, '#FEF3C7', '#D97706', 24);
    const w = A.grab(() => warnSign(A, -292, 229, 0.46));
    shake(w, boxOf(w).c, 2.6, 68, 12);
    sayC(A, T.a9, 68, 162, RED);
    sayC(A, T.a10, 68, 218, NAVY);
    const qPill = pill(A, 68, 294, 460, 62, '#FFFFFF', T.a11, NAVY, '#D97706');
    pulse(qPill, boxOf(qPill).c, 80, 0.035, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Box 1 (Top-Left): Household mortgage growth +1% vs +27%
    panel(A, -385, -268, 370, 292, '#FEE2E2', RED, 22);
    pill(A, -200, -216, 312, 52, '#FFFFFF', T.b2, RED, RED);
    sayC(A, T.b3, -200, -148, RED);
    bar(A, -336, -124, 272, 26, 0.06, RED);
    sayC(A, T.b4, -200, -56, GREEN);
    bar(A, -336, -32, 272, 26, 0.94, GREEN);
    // Box 2 (Top-Right): Bank lending to developers jumped ~20%
    cue('s04');
    panel(A, 15, -268, 370, 292, '#FEF3C7', '#D97706', 22);
    pill(A, 200, -216, 312, 52, '#FFFFFF', T.b5, '#B45309', '#D97706');
    const b2stat = A.grab(() => sayC(A, T.b6, 200, -152, RED));
    pulse(b2stat, boxOf(b2stat).c, 82, 0.04, 0, 14);
    sayC(A, T.b7, 200, -112, NAVY);
    const bk = A.grab(() => at(A, 200, 12, () => bank(A, 0, 0, 230), 0.3));
    float(bk, 3.0, 88);
    // Box 3 (Bottom-Left): Wholesale project sales — Vinhomes nearly 5x
    cue('s05');
    panel(A, -385, 48, 370, 310, '#ECFDF5', GREEN, 22);
    pill(A, -200, 100, 318, 52, '#FFFFFF', T.b8, GREEN, GREEN);
    const vh = A.grab(() => sayC(A, T.b9, -200, 170, GREEN));
    pulse(vh, boxOf(vh).c, 80, 0.04, 0, 14);
    sayC(A, T.b10, -200, 222, NAVY);
    underline(A, -320, -80, 236, GREEN, 4);
    sayC(A, T.b11, -200, 276, NAVY);
    sayC(A, T.b12, -200, 326, NAVY);
    // Box 4 (Bottom-Right): Excluding Vingroup — core profit -25%
    cue('s06');
    panel(A, 15, 48, 370, 310, '#EFF6FF', NAVY, 22);
    pill(A, 200, 100, 318, 52, '#FFFFFF', T.b13, NAVY, NAVY);
    sayC(A, T.b14, 200, 166, NAVY);
    const core = A.grab(() => {
      sayC(A, T.b15, 200, 220, RED);
      underline(A, 82, 318, 234, RED, 4);
    });
    shake(core, boxOf(core).c, 2.0, 74, 12);
    sayC(A, T.b16, 200, 276, RED);
    sayC(A, T.b17, 200, 326, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s07');
    title(A, T.c1, 0, -335, 'red');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, RED, 6);
    // Top panel: 156,000B VND real estate bonds maturing in 2027 (57% share)
    panel(A, -385, -262, 770, 304, '#FEE2E2', RED, 22);
    const tw = A.grab(() => tower(A, -288, 12, 100, 178, 6, true));
    float(tw, 2.5, 92);
    sayC(A, T.c2, 92, -214, NAVY);
    const debt = A.grab(() => {
      sayC(A, T.c3, 92, -152, RED);
      underline(A, 92 - T.c3.width / 2, 92 + T.c3.width / 2, -140, RED, 5);
    });
    pulse(debt, boxOf(debt).c, 82, 0.04, 0, 14);
    sayC(A, T.c4, 92, -96, NAVY);
    pill(A, 92, -28, 456, 56, '#FFFFFF', T.c5, RED, RED);
    sayC(A, T.c6, 92, 26, NAVY);
    // Bottom panel: Coupon ~11% — refinancing risk
    cue('s08');
    panel(A, -385, 72, 770, 288, '#FEF3C7', '#D97706', 22);
    const w = A.grab(() => warnSign(A, -288, 216, 0.46));
    shake(w, boxOf(w).c, 2.6, 68, 12);
    const coup = pill(A, 82, 138, 480, 58, '#FFFFFF', T.c7, RED, '#D97706');
    pulse(coup, boxOf(coup).c, 84, 0.035, 0, 14);
    sayC(A, T.c8, 82, 206, NAVY);
    sayC(A, T.c9, 82, 264, RED);
    underline(A, 82 - T.c9.width / 2, 82 + T.c9.width / 2, 276, RED, 4);
    sayC(A, T.c10, 82, 320, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    // Row 1: Listed price illusion
    panel(A, -385, -264, 770, 168, '#EFF6FF', NAVY, 22);
    const ns = A.grab(() => noSign(A, -292, -180, 48));
    shake(ns, boxOf(ns).c, 2.2, 70, 12);
    sayC(A, T.d2, 68, -200, RED);
    sayC(A, T.d3, 68, -142, NAVY);
    // Row 2: Real effective discount 10-20%
    cue('s10');
    panel(A, -385, -74, 770, 202, '#ECFDF5', GREEN, 22);
    const cs = A.grab(() => coins(A, -292, 68, 4, 42));
    float(cs, 3.0, 90);
    sayC(A, T.d4, 68, -22, NAVY);
    sayC(A, T.d5, 68, 28, NAVY);
    const disc = pill(A, 68, 88, 460, 56, '#FFFFFF', T.d6, GREEN, GREEN);
    pulse(disc, boxOf(disc).c, 80, 0.04, 0, 14);
    // Row 3: Floating mortgage near 13% (2023 freeze zone)
    cue('s11');
    panel(A, -385, 150, 770, 210, '#FEE2E2', RED, 22);
    const calc = A.grab(() => calculator(A, -346, 190, 92, 130));
    shake(calc, boxOf(calc).c, 2.0, 72, 12);
    sayC(A, T.d7, 68, 202, RED);
    sayC(A, T.d8, 68, 250, NAVY);
    const frz = pill(A, 68, 314, 490, 56, '#FFFFFF', T.d9, RED, RED);
    pulse(frz, boxOf(frz).c, 82, 0.035, 0, 16);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -335, 'navy');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, NAVY, 5);
    // Left tall card: High leverage devs forced to sell projects
    panel(A, -385, -262, 366, 514, '#FEE2E2', RED, 22);
    pill(A, -202, -206, 290, 56, '#FFFFFF', T.e2, RED, RED);
    sayC(A, T.e3, -202, -134, NAVY);
    sayC(A, T.e4, -202, -78, RED);
    sayC(A, T.e5, -202, -26, NAVY);
    const lk = A.grab(() => padlock(A, -202, 72, 0.78));
    shake(lk, boxOf(lk).c, 2.0, 76, 12);
    const sellP = pill(A, -202, 198, 304, 58, '#FFFFFF', T.e6, RED, RED);
    pulse(sellP, boxOf(sellP).c, 84, 0.035, 0, 14);
    // Right tall card: Clean legal devs attract M&A + FDI 58.1B USD
    cue('s13');
    panel(A, 19, -262, 366, 514, '#ECFDF5', GREEN, 22);
    pill(A, 202, -206, 290, 56, '#FFFFFF', T.e7, GREEN, GREEN);
    sayC(A, T.e8, 202, -134, NAVY);
    sayC(A, T.e9, 202, -78, GREEN);
    sayC(A, T.e10, 202, -26, NAVY);
    const sh = A.grab(() => shield(A, 202, 72, 96, 118));
    pulse(sh, boxOf(sh).c, 82, 0.05, 0, 14);
    const fdiP = pill(A, 202, 198, 304, 58, '#FFFFFF', T.e11, GREEN, GREEN);
    pulse(fdiP, boxOf(fdiP).c, 80, 0.04, 0, 16);
    // Bottom summary strip: FDI 11M 2026 +72.5% YoY
    panel(A, -385, 278, 770, 84, '#EFF6FF', NAVY, 20);
    sayC(A, T.e12, 0, 330, NAVY);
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
