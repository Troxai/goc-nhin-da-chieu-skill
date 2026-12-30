// 20 · Cầm 500 triệu thưởng Tết cuối 2026: Gửi Big4 5,4% hay tư nhân 9,1%? — Góc nhìn đa chiều (Tuyến 3 · So sánh A vs B)
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, alarmClock, at, bank, sayC, shield, underline } from '../../parts';
import { calculator, coins, warnSign } from '../../parts2';
import { move, rectPts, roundRect } from '../../wb/geom';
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

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: Big4 counter 5.4%
    panel(A, -385, -262, 344, 340, '#F1F5F9', NAVY, 22);
    const leftPill = pill(A, -213, -198, 296, 70, '#FFFFFF', T.a2, NAVY, NAVY);
    sayC(A, T.a3, -213, -118, NAVY);
    const bLeft = A.grab(() => at(A, -213, 52, () => bank(A, 0, 0, 260), 0.44));
    float(leftPill, 3, 92);
    float(bLeft, 3.5, 88);
    // Center VS badge
    sayC(A, T.a6, 0, -92, RED);
    // Right: Private bank promo 9.1% - 10%
    panel(A, 41, -262, 344, 340, '#FEF3C7', '#D97706', 22);
    const rightPill = pill(A, 213, -198, 296, 70, '#FFFFFF', T.a4, RED, RED);
    sayC(A, T.a5, 213, -118, RED);
    const cRight = A.grab(() => coins(A, 213, 48, 4, 48));
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    float(cRight, 4, 86);
    // Bottom paradox banner
    cue('s02');
    panel(A, -385, 116, 770, 256, '#FEE2E2', RED, 24);
    sayC(A, T.a7, 0, 190, RED);
    sayC(A, T.a8, 0, 256, NAVY);
    const badge = pill(A, 0, 326, 560, 60, '#FFFFFF', T.a9, NAVY, NAVY);
    pulse(badge, boxOf(badge).c, 80, 0.035, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Panel 1: Big4 counter 5.4%
    panel(A, -385, -262, 770, 174, '#F1F5F9', NAVY, 22);
    sayC(A, T.b2, 0, -216, NAVY);
    sayC(A, T.b3, 0, -172, NAVY);
    const big4Bar = hBar(A, -350, -148, 340, 36, lin('#3B82F6', '#1E3A8A', 0));
    sayC(A, T.b4, 185, -120, NAVY);
    float(big4Bar, 2, 96);
    // Panel 2: Minus CPI 4.44% -> real return < 1%
    cue('s04');
    panel(A, -385, -66, 770, 200, '#FFF8E1', '#D97706', 22);
    sayC(A, T.b5, 0, -22, NAVY);
    const nomBar = hBar(A, -350, -2, 360, 32, lin('#48A96D', '#1F6F3D', 0));
    sayC(A, T.b6, 188, 24, GREEN);
    const cpiBar = hBar(A, -350, 42, 296, 32, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.b7, 188, 68, RED);
    const realTxt = A.grab(() => {
      sayC(A, T.b8, 0, 118, RED);
      underline(A, -T.b8.width / 2, T.b8.width / 2, 126, RED, 4);
    });
    pulse(realTxt, boxOf(realTxt).c, 82, 0.04, 0, 14);
    void nomBar;
    void cpiBar;
    // Panel 3: Private & digital banks 8.98% - 10%
    cue('s05');
    panel(A, -385, 158, 770, 214, '#FEE2E2', RED, 22);
    sayC(A, T.b9, 0, 202, RED);
    const pBar1 = hBar(A, -350, 222, 430, 34, lin('#F59E0B', '#B45309', 0));
    sayC(A, T.b10, 225, 250, NAVY);
    const pBar2 = hBar(A, -350, 268, 474, 34, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.b11, 245, 296, RED);
    sayC(A, T.b12, 0, 350, NAVY);
    pulse(pBar2, boxOf(pBar2).c, 84, 0.03, 0, 14);
    void pBar1;
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335, 'navy');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, NAVY, 5);
    // Exact proportional bars for 500M / 12 months: 27M : 34M : 45.5M = 216 : 272 : 364 px
    panel(A, -385, -262, 770, 272, '#FFFFFF', NAVY, 22);
    sayC(A, T.c2, 0, -214, NAVY);
    const b1 = hBar(A, -350, -184, 216, 44, lin('#94A3B8', '#475569', 0));
    sayC(A, T.c3, 120, -152, NAVY);
    const b2 = hBar(A, -350, -120, 272, 44, lin('#48A96D', '#1F6F3D', 0));
    sayC(A, T.c4, 148, -88, GREEN);
    const b3 = hBar(A, -350, -56, 364, 44, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.c5, 194, -24, RED);
    float(b1, 2, 96);
    float(b2, 2.5, 92);
    pulse(b3, boxOf(b3).c, 84, 0.035, 0, 14);
    // Gap banner: 18.5M/year
    panel(A, -385, 34, 770, 152, '#FEE2E2', RED, 22);
    const gapTxt = A.grab(() => {
      sayC(A, T.c6, 0, 96, RED);
      underline(A, -T.c6.width / 2, T.c6.width / 2, 114, RED, 5);
    });
    pulse(gapTxt, boxOf(gapTxt).c, 82, 0.045, 0, 14);
    sayC(A, T.c7, 0, 158, NAVY);
    // Surprise tip: switch Big4 counter -> online (+7M/year)
    cue('s07');
    panel(A, -385, 210, 770, 162, '#ECFDF5', GREEN, 22);
    const calc = A.grab(() => calculator(A, -346, 228, 92, 124));
    shake(calc, boxOf(calc).c, 2.0, 72, 12);
    sayC(A, T.c8, 72, 260, GREEN);
    sayC(A, T.c9, 72, 306, NAVY);
    cue('s08');
    const bonus = A.grab(() => {
      sayC(A, T.c10, 72, 352, RED);
      underline(A, 72 - T.c10.width / 2, 72 + T.c10.width / 2, 360, RED, 4);
    });
    pulse(bonus, boxOf(bonus).c, 80, 0.04, 0, 14);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    const sub = pill(A, 0, -252, 680, 52, '#FEF3C7', T.d2, NAVY, '#D97706');
    pulse(sub, boxOf(sub).c, 86, 0.03, 0, 14);
    // Trap 1: VIP balance requirements
    cue('s10');
    A.badge(-332, -184, 32, GT.n1);
    sayC(A, T.d3, 30, -170, RED);
    panel(A, -385, -134, 770, 212, '#FEE2E2', RED, 22);
    const w = A.grab(() => warnSign(A, -288, -28, 0.68));
    shake(w, boxOf(w).c, 2.8, 66, 12);
    sayC(A, T.d4, 78, -80, RED);
    sayC(A, T.d5, 78, -32, RED);
    sayC(A, T.d6, 78, 16, NAVY);
    sayC(A, T.d7, 78, 56, NAVY);
    // Trap 2: early withdrawal & cross-selling
    cue('s11');
    A.badge(-332, 120, 32, GT.n2);
    sayC(A, T.d8, 34, 134, RED);
    panel(A, -385, 172, 770, 200, '#FEF3C7', '#D97706', 22);
    const clk = A.grab(() => alarmClock(A, -288, 272, 52));
    shake(clk, boxOf(clk).c, 2.6, 66, 12);
    sayC(A, T.d9, 78, 228, RED);
    sayC(A, T.d10, 78, 286, NAVY);
    sayC(A, T.d11, 78, 338, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    A.badge(-332, -314, 34, GT.n3);
    sayC(A, T.e1, 30, -300, RED);
    underline(A, -180, 240, -284, RED, 5);
    // Panel 1: Deposit insurance 350M rule (effective July 13, 2026)
    panel(A, -385, -262, 770, 254, '#EFF6FF', NAVY, 22);
    const sh = A.grab(() => shield(A, -286, -135, 108, 128));
    pulse(sh, boxOf(sh).c, 84, 0.05, 0, 14);
    sayC(A, T.e2, 82, -206, NAVY);
    const up = A.grab(() => {
      sayC(A, T.e3, 82, -144, GREEN);
      underline(A, 82 - T.e3.width / 2, 82 + T.e3.width / 2, -132, GREEN, 4);
    });
    pulse(up, boxOf(up).c, 82, 0.035, 0, 14);
    sayC(A, T.e4, 82, -84, RED);
    sayC(A, T.e5, 82, -34, NAVY);
    // Panel 2: Smart 500M split strategy
    cue('s13');
    panel(A, -385, 22, 770, 350, '#ECFDF5', GREEN, 22);
    sayC(A, T.e6, 0, 74, GREEN);
    // Left passbook card
    panel(A, -352, 104, 332, 180, '#FFFFFF', GREEN, 20);
    sayC(A, T.e7, -186, 158, NAVY);
    sayC(A, T.e8, -186, 208, NAVY);
    const p1 = pill(A, -186, 252, 260, 44, '#ECFDF5', T.e9, GREEN, GREEN);
    float(p1, 2.5, 92);
    // Right passbook card
    panel(A, 20, 104, 332, 180, '#FFFFFF', GREEN, 20);
    sayC(A, T.e10, 186, 158, NAVY);
    sayC(A, T.e11, 186, 208, NAVY);
    const p2 = pill(A, 186, 252, 260, 44, '#ECFDF5', T.e12, GREEN, GREEN);
    float(p2, 2.5, 90);
    // Bottom safe shield pill
    const safePill = pill(A, 0, 330, 660, 52, '#FEF3C7', T.e13, NAVY, '#D97706');
    pulse(safePill, boxOf(safePill).c, 80, 0.03, 0, 16);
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
