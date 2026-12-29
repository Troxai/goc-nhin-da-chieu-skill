// 18 · Nâng hạng rồi, sao khối ngoại vẫn bán ròng kỷ lục hơn 140.000 tỷ? — Góc nhìn đa chiều (Tuyến 1 · Cơ chế dòng tiền)
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, MAN, NAVY, RED, T as GT, alarmClock, at, balance, person, sayC, shield, underline } from '../../parts';
import { calculator, chartUp, coins, warnSign } from '../../parts2';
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

/** Simple downward trend chart arrow prop drawn inside box (x, y, w, h). */
const chartDown = (A: Art, x: number, y: number, w: number, h: number, color = RED) =>
  A.grab(() => {
    A.tl.group();
    const ax: Pt[] = [
      [x, y],
      [x, y + h],
      [x + w, y + h],
    ];
    A.line(ax, { w: 5, color: NAVY, layer: 4 });
    const pts: Pt[] = [
      [x + w * 0.08, y + h * 0.18],
      [x + w * 0.34, y + h * 0.42],
      [x + w * 0.54, y + h * 0.30],
      [x + w * 0.90, y + h * 0.84],
    ];
    A.line(pts, { w: 8, color, layer: 5 });
    const end = pts[pts.length - 1];
    A.line(
      [
        [end[0] - 26, end[1] - 4],
        end,
        [end[0] - 4, end[1] - 26],
      ],
      { w: 8, color, layer: 5 },
    );
  });

/** Sketchy right-pointing arrow between x0 and x1 at height y. */
const flowArrow = (A: Art, x0: number, x1: number, y: number, color = NAVY) =>
  A.grab(() => {
    A.tl.group();
    A.line(
      [
        [x0, y],
        [x1, y],
      ],
      { w: 7, color, layer: 5 },
    );
    A.line(
      [
        [x1 - 18, y - 14],
        [x1, y],
        [x1 - 18, y + 14],
      ],
      { w: 7, color, layer: 5 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: FTSE upgrade green card + coins
    const upCard = pill(A, -210, -142, 336, 114, '#ECFDF5', T.a2, GREEN, GREEN);
    sayC(A, T.a3, -210, -40, NAVY);
    const cLeft = A.grab(() => coins(A, -210, 62, 3, 46));
    float(upCard, 3, 92);
    float(cLeft, 4, 86);
    // Center question mark
    sayC(A, T.a6, 0, -108, RED);
    // Right: Foreign selling -140.199 tỷ + downward chart
    const sellCard = pill(A, 210, -142, 336, 114, '#FEE2E2', T.a4, RED, RED);
    sayC(A, T.a5, 210, -40, RED);
    const cd = chartDown(A, 130, -16, 160, 88, RED);
    pulse(sellCard, boxOf(sellCard).c, 82, 0.045, 0, 14);
    shake(cd, boxOf(cd).c, 2.5, 68, 12);
    // Bottom paradox banner
    cue('s02');
    panel(A, -385, 116, 770, 256, '#FEF3C7', '#D97706', 24);
    sayC(A, T.a7, 0, 194, NAVY);
    sayC(A, T.a8, 0, 258, NAVY);
    const badge = pill(A, 0, 326, 480, 60, '#FEE2E2', T.a9, RED, RED);
    pulse(badge, boxOf(badge).c, 80, 0.04, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    panel(A, -385, -262, 770, 144, '#ECFDF5', GREEN, 22);
    const cTop = A.grab(() => coins(A, -280, -156, 3, 44));
    float(cTop, 3, 94);
    sayC(A, T.b2, 58, -198, GREEN);
    sayC(A, T.b3, 58, -144, NAVY);
    // Two diverging funds cards
    cue('s04');
    panel(A, -385, -88, 344, 212, '#FEE2E2', RED, 22);
    sayC(A, T.b4, -213, -30, NAVY);
    const outPill = pill(A, -213, 30, 286, 56, '#FFFFFF', T.b5, RED, RED);
    shake(outPill, boxOf(outPill).c, 2.5, 68, 12);
    sayC(A, T.b6, -213, 96, NAVY);

    flowArrow(A, -34, 34, 18, NAVY);

    panel(A, 41, -88, 344, 212, '#ECFDF5', GREEN, 22);
    sayC(A, T.b7, 213, -30, NAVY);
    const inPill = pill(A, 213, 30, 260, 56, '#FFFFFF', T.b8, GREEN, GREEN);
    float(inPill, 3, 90);
    sayC(A, T.b9, 213, 96, NAVY);
    // Bottom punchline: sold another 47k ty after upgrade
    cue('s05');
    panel(A, -385, 160, 770, 214, '#FFF8E1', RED, 22);
    const clk = A.grab(() => alarmClock(A, -278, 267, 52));
    shake(clk, boxOf(clk).c, 2.8, 64, 12);
    const b10 = A.grab(() => {
      sayC(A, T.b10, 62, 236, RED);
      underline(A, 62 - T.b10.width / 2, 62 + T.b10.width / 2, 254, RED, 5);
    });
    pulse(b10, boxOf(b10).c, 84, 0.035, 0, 14);
    sayC(A, T.b11, 62, 316, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335, 'navy');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, NAVY, 5);
    panel(A, -385, -260, 770, 184, '#FFFFFF', NAVY, 22);
    const bal = A.grab(() => at(A, -225, -104, () => balance(A, 0, 0, 14), 0.28));
    float(bal, 4, 92);
    sayC(A, T.c2, 124, -182, RED);
    sayC(A, T.c3, 124, -124, NAVY);
    // AI boom vs VN small market
    cue('s07');
    panel(A, -385, -42, 368, 290, '#ECFDF5', GREEN, 22);
    sayC(A, T.c4, -201, 14, GREEN);
    const ch = chartUp(A, -310, 42, 218, 126, GREEN);
    pulse(ch, boxOf(ch).c, 82, 0.045, 0, 14);
    sayC(A, T.c5, -201, 198, NAVY);
    sayC(A, T.c6, -201, 234, NAVY);

    panel(A, 17, -42, 368, 290, '#F1F5F9', NAVY, 22);
    sayC(A, T.c7, 201, 14, NAVY);
    const cn = A.grab(() => coins(A, 201, 140, 3, 46));
    float(cn, 3, 90);
    sayC(A, T.c8, 201, 198, RED);
    sayC(A, T.c9, 201, 234, RED);

    const bot = pill(A, 0, 316, 740, 74, '#FEF3C7', T.c10, NAVY, '#D97706');
    pulse(bot, boxOf(bot).c, 86, 0.03, 0, 14);
  },
  D: (A: Art, cue: Cue) => {
    cue('s08');
    title(A, T.d1, 0, -335, 'navy');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, NAVY, 5);
    panel(A, -385, -262, 770, 156, '#ECFDF5', GREEN, 22);
    const p1 = A.grab(() => person(A, -280, -120, MAN, 0.44));
    float(p1, 3, 94);
    sayC(A, T.d2, 62, -196, GREEN);
    sayC(A, T.d3, 62, -138, NAVY);
    // Liquidity drop bars
    cue('s09');
    panel(A, -385, -78, 770, 260, '#FFFFFF', NAVY, 22);
    const bar1 = hBar(A, -352, -46, 440, 46, lin('#3C6FB8', '#1D3557', 0));
    sayC(A, T.d4, 226, -12, NAVY);
    const bar2 = hBar(A, -352, 22, 82, 46, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.d5, -92, 56, RED);
    float(bar1, 2, 96);
    pulse(bar2, boxOf(bar2).c, 82, 0.06, 0, 14);
    const dropPill = pill(A, 0, 128, 660, 58, '#FEE2E2', T.d6, RED, RED);
    shake(dropPill, boxOf(dropPill).c, 2, 72, 12);
    // Valuation P/E ~10 vs truth behind VN-Index
    cue('s10');
    panel(A, -385, 212, 770, 162, '#FFF8E1', '#D97706', 22);
    const sh = A.grab(() => shield(A, -286, 293, 64, 78));
    float(sh, 3, 92);
    sayC(A, T.d7, 56, 272, NAVY);
    sayC(A, T.d8, 56, 336, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -335, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, RED, 6);
    A.badge(-332, -214, 34, GT.n1);
    sayC(A, T.e2, 24, -198, RED);
    cue('s12');
    panel(A, -385, -152, 770, 200, '#FEE2E2', RED, 22);
    const w = warnSign(A, -268, -52, 0.5);
    shake(w, boxOf(w).c, 3, 66, 12);
    sayC(A, T.e3, 82, -104, NAVY);
    const hit = A.grab(() => {
      sayC(A, T.e4, 82, -40, RED);
      underline(A, 82 - T.e4.width / 2, 82 + T.e4.width / 2, -22, RED, 5);
    });
    pulse(hit, boxOf(hit).c, 82, 0.045, 0, 14);
    sayC(A, T.e5, 82, 20, NAVY);
    cue('s13');
    A.badge(-332, 102, 34, GT.n2);
    sayC(A, T.e6, 36, 118, RED);
    panel(A, -385, 168, 770, 208, '#FEF3C7', '#D97706', 22);
    const calc = A.grab(() => calculator(A, -320, 206, 98, 132));
    shake(calc, boxOf(calc).c, 2.5, 70, 12);
    sayC(A, T.e7, 82, 220, NAVY);
    const loss = A.grab(() => {
      sayC(A, T.e8, 82, 282, RED);
      underline(A, 82 - T.e8.width / 2, 82 + T.e8.width / 2, 298, RED, 5);
    });
    pulse(loss, boxOf(loss).c, 82, 0.04, 0, 14);
    sayC(A, T.e9, 82, 344, NAVY);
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
