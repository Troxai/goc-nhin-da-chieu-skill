// 21 · Fed vừa báo tăng lãi 2027: 4 chốt chặn giữ tiền cho năm mới! — Góc nhìn đa chiều (Tuyến 4 · Checklist / Quy luật)
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, at, bank, sayC, shield, underline } from '../../parts';
import { calculator, chartUp, coins, warnSign } from '../../parts2';
import { move, roundRect } from '../../wb/geom';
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

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: Wall Street expected rate cuts in early 2026
    panel(A, -385, -262, 344, 332, '#EFF6FF', NAVY, 22);
    const leftPill = pill(A, -213, -202, 292, 62, '#FFFFFF', T.a2, NAVY, NAVY);
    sayC(A, T.a3, -213, -132, NAVY);
    sayC(A, T.a4, -213, -80, GREEN);
    const bLeft = A.grab(() => at(A, -213, 54, () => bank(A, 0, 0, 230), 0.36));
    float(leftPill, 3, 92);
    float(bLeft, 3.2, 88);
    // Center VS
    sayC(A, T.a5, 0, -96, RED);
    // Right: Reality Dec 2026 — Fed hiked twice to 4-4.25%
    panel(A, 41, -262, 344, 332, '#FEF3C7', '#D97706', 22);
    const rightPill = pill(A, 213, -202, 296, 62, '#FFFFFF', T.a6, RED, RED);
    sayC(A, T.a7, 213, -132, NAVY);
    sayC(A, T.a8, 213, -80, RED);
    const upChart = A.grab(() => at(A, 213, 6, () => chartUp(A, -140, -90, 280, 180, '#D32F2F'), 0.56));
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    float(upChart, 3.5, 86);
    // Bottom alert: Dec 31 minutes hinted +0.5% hike
    cue('s02');
    panel(A, -385, 108, 770, 264, '#FEE2E2', RED, 24);
    const w = A.grab(() => warnSign(A, -292, 240, 0.48));
    shake(w, boxOf(w).c, 2.8, 66, 12);
    sayC(A, T.a9, 68, 174, RED);
    sayC(A, T.a10, 68, 232, NAVY);
    const qPill = pill(A, 68, 306, 480, 62, '#FFFFFF', T.a11, NAVY, RED);
    pulse(qPill, boxOf(qPill).c, 80, 0.035, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Row 1: SJC gold loss 62M/tael
    panel(A, -385, -264, 770, 188, '#FEF3C7', '#D97706', 22);
    const gCoins = A.grab(() => coins(A, -288, -124, 4, 46));
    float(gCoins, 3.5, 88);
    sayC(A, T.b2, 74, -214, NAVY);
    sayC(A, T.b3, 74, -162, NAVY);
    const goldLoss = A.grab(() => {
      sayC(A, T.b4, 74, -108, RED);
      underline(A, 74 - T.b4.width / 2, 74 + T.b4.width / 2, -98, RED, 4);
    });
    pulse(goldLoss, boxOf(goldLoss).c, 82, 0.04, 0, 14);
    // Row 2: Bitcoin dropped >44%, below 49k USD
    cue('s04');
    panel(A, -385, -54, 770, 188, '#FEE2E2', RED, 22);
    const btcPill = pill(A, -288, 40, 118, 118, '#F7931A', T.b5, '#FFFFFF', NAVY);
    shake(btcPill, boxOf(btcPill).c, 2.2, 72, 12);
    sayC(A, T.b6, 74, -4, RED);
    sayC(A, T.b7, 74, 48, NAVY);
    const btcLow = A.grab(() => {
      sayC(A, T.b8, 74, 100, RED);
      underline(A, 74 - T.b8.width / 2, 74 + T.b8.width / 2, 110, RED, 4);
    });
    pulse(btcLow, boxOf(btcLow).c, 84, 0.035, 0, 14);
    // Row 3: Safe haven flows (US 10Y > 5%, VN deposits 10.2 quadrillion VND)
    cue('s05');
    panel(A, -385, 156, 770, 214, '#EFF6FF', NAVY, 22);
    sayC(A, T.b9, 0, 200, NAVY);
    panel(A, -358, 226, 342, 120, '#FFFFFF', NAVY, 18);
    sayC(A, T.b10, -187, 266, NAVY);
    const us10 = A.grab(() => sayC(A, T.b11, -187, 318, RED));
    pulse(us10, boxOf(us10).c, 84, 0.04, 0, 14);
    panel(A, 16, 226, 342, 120, '#FFFFFF', GREEN, 18);
    sayC(A, T.b12, 187, 266, NAVY);
    const dep = A.grab(() => sayC(A, T.b13, 187, 318, GREEN));
    pulse(dep, boxOf(dep).c, 80, 0.04, 0, 16);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335, 'red');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, RED, 6);
    // Row 1: Retail trap — rushing to buy dips on rumor
    panel(A, -385, -262, 770, 164, '#FEE2E2', RED, 22);
    const w = A.grab(() => warnSign(A, -292, -180, 0.48));
    shake(w, boxOf(w).c, 2.8, 66, 12);
    sayC(A, T.c2, 68, -206, RED);
    sayC(A, T.c3, 68, -148, NAVY);
    // Row 2: Market 85% hike vs Goldman Sachs cut late 2027
    cue('s07');
    panel(A, -385, -76, 770, 222, '#FFFFFF', NAVY, 22);
    sayC(A, T.c4, 0, -36, NAVY);
    panel(A, -358, -10, 342, 134, '#FEE2E2', RED, 18);
    sayC(A, T.c5, -187, 26, RED);
    const mkt = A.grab(() => sayC(A, T.c6, -187, 74, RED));
    pulse(mkt, boxOf(mkt).c, 82, 0.04, 0, 14);
    sayC(A, T.c7, -187, 108, NAVY);
    panel(A, 16, -10, 342, 134, '#ECFDF5', GREEN, 18);
    sayC(A, T.c8, 187, 26, GREEN);
    sayC(A, T.c9, 187, 74, GREEN);
    sayC(A, T.c10, 187, 108, NAVY);
    // Row 3: Floating loan 13-15% holding bags
    cue('s08');
    panel(A, -385, 168, 770, 204, '#FEF3C7', '#D97706', 22);
    const calc = A.grab(() => calculator(A, -346, 204, 92, 130));
    shake(calc, boxOf(calc).c, 2.0, 72, 12);
    sayC(A, T.c11, 68, 222, RED);
    sayC(A, T.c12, 68, 274, NAVY);
    const trapPill = pill(A, 68, 330, 456, 54, '#FFFFFF', T.c13, RED, RED);
    pulse(trapPill, boxOf(trapPill).c, 80, 0.035, 0, 16);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'navy');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, NAVY, 5);
    // Checkpoint 1: 3 key dates in Jan 2027 (badge 1 matches voice!)
    A.badge(-332, -234, 34, GT.n1);
    sayC(A, T.d2, 34, -220, RED);
    panel(A, -385, -178, 770, 222, '#EFF6FF', NAVY, 22);
    // 3 date cards
    panel(A, -358, -148, 224, 146, '#FFFFFF', NAVY, 18);
    const p8 = pill(A, -246, -108, 178, 50, '#EFF6FF', T.d3, NAVY, NAVY);
    sayC(A, T.d4, -246, -54, NAVY);
    sayC(A, T.d5, -246, -18, RED);
    panel(A, -112, -148, 224, 146, '#FFFFFF', RED, 18);
    const p13 = pill(A, 0, -108, 178, 50, '#FEE2E2', T.d6, RED, RED);
    sayC(A, T.d7, 0, -54, NAVY);
    sayC(A, T.d8, 0, -18, RED);
    panel(A, 134, -148, 224, 146, '#FFFFFF', RED, 18);
    const p27 = pill(A, 246, -108, 178, 50, '#FEE2E2', T.d9, RED, RED);
    sayC(A, T.d10, 246, -54, NAVY);
    sayC(A, T.d11, 246, -18, RED);
    float(p8, 2, 96);
    pulse(p13, boxOf(p13).c, 84, 0.04, 0, 14);
    pulse(p27, boxOf(p27).c, 80, 0.045, 0, 14);
    sayC(A, T.d12, 0, 26, NAVY);
    // Checkpoint 2: Watch FX and US 10Y yield (badge 2 matches voice!)
    cue('s10');
    A.badge(-332, 92, 34, GT.n2);
    sayC(A, T.d13, 34, 106, RED);
    panel(A, -385, 148, 770, 222, '#FEF3C7', '#D97706', 22);
    panel(A, -358, 174, 342, 114, '#FFFFFF', NAVY, 18);
    sayC(A, T.d14, -187, 212, NAVY);
    sayC(A, T.d15, -187, 260, RED);
    panel(A, 16, 174, 342, 114, '#FFFFFF', NAVY, 18);
    sayC(A, T.d16, 187, 212, NAVY);
    sayC(A, T.d17, 187, 260, RED);
    const rulePill = pill(A, 0, 330, 680, 56, '#FEE2E2', T.d18, RED, RED);
    pulse(rulePill, boxOf(rulePill).c, 80, 0.035, 0, 16);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -335, 'navy');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, NAVY, 5);
    // Checkpoint 3: Cut leverage early & keep 6-month buffer (badge 3 matches voice!)
    A.badge(-332, -234, 34, GT.n3);
    sayC(A, T.e2, 30, -220, RED);
    panel(A, -385, -178, 770, 222, '#ECFDF5', GREEN, 22);
    const sh = A.grab(() => shield(A, -288, -68, 96, 118));
    pulse(sh, boxOf(sh).c, 84, 0.05, 0, 14);
    sayC(A, T.e3, 68, -124, RED);
    sayC(A, T.e4, 68, -72, NAVY);
    const bufPill = pill(A, 68, -8, 480, 56, '#FFFFFF', T.e5, GREEN, GREEN);
    pulse(bufPill, boxOf(bufPill).c, 82, 0.035, 0, 14);
    // Checkpoint 4: Split into 3 clear buckets (badge 4 matches voice!)
    cue('s12');
    A.badge(-332, 92, 34, GT.n4);
    sayC(A, T.e6, 30, 106, RED);
    panel(A, -385, 148, 770, 222, '#FFFFFF', NAVY, 22);
    const b1 = A.grab(() => {
      panel(A, -358, 174, 226, 112, '#ECFDF5', GREEN, 18);
      sayC(A, T.e7, -245, 214, GREEN);
      sayC(A, T.e8, -245, 260, NAVY);
    });
    const b2 = A.grab(() => {
      panel(A, -113, 174, 226, 112, '#EFF6FF', NAVY, 18);
      sayC(A, T.e9, 0, 214, NAVY);
      sayC(A, T.e10, 0, 260, NAVY);
    });
    const b3 = A.grab(() => {
      panel(A, 132, 174, 226, 112, '#FEF3C7', '#D97706', 18);
      sayC(A, T.e11, 245, 214, RED);
      sayC(A, T.e12, 245, 260, NAVY);
    });
    float(b1, 2, 96);
    float(b2, 2.2, 92);
    float(b3, 2, 88);
    const fedQuote = pill(A, 0, 330, 720, 56, '#FEE2E2', T.e13, RED, RED);
    pulse(fedQuote, boxOf(fedQuote).c, 80, 0.03, 0, 16);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's13', 's14'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's14' },
};
