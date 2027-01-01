// 23 · Ngày đầu hợp nhất HoSE – HNX: 84 cổ phiếu nằm sàn, bẫy 'chuyển sàn đón sóng'! — Góc nhìn đa chiều (Tuyến 2 · Cảnh báo bẫy)
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, at, sayC, underline } from '../../parts';
import { bar, chartUp, coins, noSign, padlock, warnSign } from '../../parts2';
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

/** Intraday reversal chart: green morning spike then steep afternoon drop after 13h30. */
const intradayChart = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.outlines([card], { w: 4.5, color: NAVY, wobble: 0.6, layer: 5 });
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.15, with: f });
    // Reference dashed baseline
    const midY = y + h * 0.46;
    A.line(
      [
        [x + 22, midY],
        [x + w - 20, midY],
      ],
      { w: 3, color: '#9CA3AF', wobble: 0.3, layer: 4 },
    );
    // Morning green rise
    const greenPts: Pt[] = [
      [x + 26, midY],
      [x + w * 0.24, midY - 46],
      [x + w * 0.42, midY - 26],
      [x + w * 0.54, midY],
    ];
    A.line(greenPts, { w: 7, color: GREEN, wobble: 0.4, layer: 6 });
    // Afternoon red plunge after 13h30
    const redPts: Pt[] = [
      [x + w * 0.54, midY],
      [x + w * 0.72, midY + 46],
      [x + w * 0.84, midY + 84],
      [x + w - 24, midY + 68],
    ];
    A.line(redPts, { w: 7, color: RED, wobble: 0.4, layer: 6 });
    // Marker dot at reversal
    A.line(
      [
        [x + w * 0.54, y + 20],
        [x + w * 0.54, y + h - 20],
      ],
      { w: 3, color: '#D97706', wobble: 0.3, layer: 4 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: Crowd expected ceiling surge on HoSE
    panel(A, -385, -262, 344, 326, '#ECFDF5', GREEN, 22);
    const leftPill = pill(A, -213, -206, 286, 54, '#FFFFFF', T.a2, GREEN, GREEN);
    sayC(A, T.a3, -213, -134, NAVY);
    sayC(A, T.a4, -213, -84, GREEN);
    const upChart = A.grab(() => at(A, -213, 0, () => chartUp(A, -135, -80, 270, 160, GREEN), 0.56));
    float(leftPill, 2.5, 92);
    float(upChart, 3.2, 86);
    // Center VS
    sayC(A, T.a5, 0, -100, RED);
    // Right: Reality 28/12 — 84 stocks hit floor
    panel(A, 41, -262, 344, 326, '#FEE2E2', RED, 22);
    const rightPill = pill(A, 213, -206, 286, 54, '#FFFFFF', T.a6, RED, RED);
    sayC(A, T.a7, 213, -134, NAVY);
    sayC(A, T.a8, 213, -84, RED);
    const downChart = A.grab(() => at(A, 213, 0, () => chartDown(A, -135, -80, 270, 160, RED), 0.56));
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    float(downChart, 3.4, 88);
    // Bottom alert: 299 stocks / 420k billion VND moved
    cue('s02');
    panel(A, -385, 96, 770, 266, '#FEF3C7', '#D97706', 24);
    const w = A.grab(() => warnSign(A, -292, 229, 0.46));
    shake(w, boxOf(w).c, 2.6, 68, 12);
    sayC(A, T.a9, 68, 162, RED);
    sayC(A, T.a10, 68, 218, NAVY);
    const qPill = pill(A, 68, 294, 470, 62, '#FFFFFF', T.a11, NAVY, '#D97706');
    pulse(qPill, boxOf(qPill).c, 80, 0.035, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Box 1 (Top-Left): Prime Board — only 22/299 (7.4%)
    panel(A, -385, -268, 370, 292, '#ECFDF5', GREEN, 22);
    pill(A, -200, -216, 312, 52, '#FFFFFF', T.b2, GREEN, GREEN);
    const pStat = A.grab(() => sayC(A, T.b3, -200, -148, GREEN));
    pulse(pStat, boxOf(pStat).c, 82, 0.04, 0, 14);
    bar(A, -336, -124, 272, 26, 0.074, GREEN);
    sayC(A, T.b4, -200, -56, NAVY);
    sayC(A, T.b4b, -200, -10, NAVY);
    // Box 2 (Top-Right): Standard Board — 277/299 (92.6%)
    cue('s04');
    panel(A, 15, -268, 370, 292, '#FEE2E2', RED, 22);
    pill(A, 200, -216, 312, 52, '#FFFFFF', T.b5, RED, RED);
    const sStat = A.grab(() => sayC(A, T.b6, 200, -148, RED));
    shake(sStat, boxOf(sStat).c, 2.0, 74, 12);
    bar(A, 64, -124, 272, 26, 0.926, RED);
    sayC(A, T.b7, 200, -56, NAVY);
    sayC(A, T.b7b, 200, -10, RED);
    // Box 3 (Bottom-Left): Big caps still missed Prime Board
    cue('s05');
    panel(A, -385, 48, 370, 310, '#FEF3C7', '#D97706', 22);
    pill(A, -200, 100, 318, 52, '#FFFFFF', T.b8, '#B45309', '#D97706');
    sayC(A, T.b9, -200, 174, RED);
    sayC(A, T.b10, -200, 226, NAVY);
    underline(A, -315, -85, 240, RED, 4);
    sayC(A, T.b11, -200, 286, RED);
    sayC(A, T.b12, -200, 332, NAVY);
    // Box 4 (Bottom-Right): KSV free-float example (58B vs 500B min)
    cue('s06');
    panel(A, 15, 48, 370, 310, '#EFF6FF', NAVY, 22);
    pill(A, 200, 100, 318, 52, '#FFFFFF', T.b13, NAVY, NAVY);
    sayC(A, T.b14, 200, 166, NAVY);
    const ff = A.grab(() => sayC(A, T.b15, 200, 218, RED));
    pulse(ff, boxOf(ff).c, 80, 0.04, 0, 14);
    bar(A, 64, 236, 272, 22, 0.116, RED);
    sayC(A, T.b16, 200, 294, NAVY);
    sayC(A, T.b17, 200, 336, RED);
  },
  C: (A: Art, cue: Cue) => {
    cue('s07');
    title(A, T.c1, 0, -335, 'red');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, RED, 6);
    // Top panel: 28/12 intraday spike (+7.8) then plunge (-16.2) after 13h30
    panel(A, -385, -262, 770, 304, '#FEE2E2', RED, 22);
    const ic = intradayChart(A, -356, -214, 266, 208);
    float(ic, 2.5, 90);
    sayC(A, T.c2, 148, -202, GREEN);
    sayC(A, T.c3, 148, -152, RED);
    const drop = A.grab(() => {
      sayC(A, T.c4, 148, -92, RED);
      underline(A, 148 - T.c4.width / 2, 148 + T.c4.width / 2, -80, RED, 5);
    });
    shake(drop, boxOf(drop).c, 2.2, 72, 12);
    pill(A, 148, -26, 404, 54, '#FFFFFF', T.c5, NAVY, RED);
    sayC(A, T.c6, 148, 28, NAVY);
    // Bottom panel: 453 red, 84 floor despite VIC +10.91 and foreign +189B
    cue('s08');
    panel(A, -385, 72, 770, 288, '#FEF3C7', '#D97706', 22);
    const w = A.grab(() => warnSign(A, -288, 216, 0.45));
    shake(w, boxOf(w).c, 2.4, 68, 12);
    const redP = pill(A, 86, 134, 496, 56, '#FFFFFF', T.c7, RED, RED);
    pulse(redP, boxOf(redP).c, 82, 0.035, 0, 14);
    sayC(A, T.c8, 86, 196, NAVY);
    sayC(A, T.c9, 86, 248, GREEN);
    sayC(A, T.c10, 86, 296, NAVY);
    sayC(A, T.c11, 86, 338, RED);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    // Row 1: Not just red board — 2 retail illusions
    panel(A, -385, -264, 770, 136, '#EFF6FF', NAVY, 22);
    const ns = A.grab(() => noSign(A, -292, -196, 42));
    shake(ns, boxOf(ns).c, 2.2, 70, 12);
    sayC(A, T.d2, 68, -208, RED);
    sayC(A, T.d3, 68, -156, NAVY);
    // Row 2: Trap 1 — Prime Board does NOT auto-enter ETF
    cue('s10');
    panel(A, -385, -106, 770, 202, '#FEF3C7', '#D97706', 22);
    const cs = A.grab(() => coins(A, -292, 42, 3, 38));
    float(cs, 3.0, 90);
    pill(A, 82, -56, 488, 52, '#FFFFFF', T.d4, '#B45309', '#D97706');
    sayC(A, T.d5, 82, 14, RED);
    sayC(A, T.d6, 82, 66, NAVY);
    // Row 3: Trap 2 — Chasing rumor before day G (BAB case)
    cue('s11');
    panel(A, -385, 118, 770, 244, '#FEE2E2', RED, 22);
    const dc = A.grab(() => at(A, -292, 240, () => chartDown(A, -135, -80, 270, 160, RED), 0.56));
    float(dc, 3.0, 88);
    const b2p = pill(A, 92, 168, 486, 52, '#FFFFFF', T.d7, RED, RED);
    pulse(b2p, boxOf(b2p).c, 80, 0.035, 0, 14);
    sayC(A, T.d8, 92, 232, NAVY);
    sayC(A, T.d9, 92, 280, NAVY);
    sayC(A, T.d10, 92, 334, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -335, 'navy');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, NAVY, 5);
    // Left tall card: Band tightened +/-10% to +/-7% + margin trap
    panel(A, -385, -262, 366, 530, '#FEE2E2', RED, 22);
    pill(A, -202, -206, 310, 52, '#FFFFFF', T.e2, RED, RED);
    sayC(A, T.e3, -202, -136, RED);
    sayC(A, T.e4, -202, -88, NAVY);
    sayC(A, T.e5, -202, -36, RED);
    sayC(A, T.e6, -202, 8, RED);
    const lk = A.grab(() => padlock(A, -202, 108, 0.68));
    shake(lk, boxOf(lk).c, 2.0, 76, 12);
    const kPill = pill(A, -202, 222, 312, 52, '#FFFFFF', T.e7, RED, RED);
    pulse(kPill, boxOf(kPill).c, 82, 0.035, 0, 14);
    // Right tall card: 3 checkpoints to avoid getting dumped on
    cue('s13');
    panel(A, 19, -262, 366, 530, '#ECFDF5', GREEN, 22);
    pill(A, 202, -206, 310, 52, '#FFFFFF', T.e8, GREEN, GREEN);
    // Step 1
    panel(A, 40, -158, 324, 104, '#FFFFFF', GREEN, 16);
    sayC(A, T.e9a, 202, -116, GREEN);
    sayC(A, T.e9b, 202, -74, NAVY);
    // Step 2
    panel(A, 40, -38, 324, 104, '#FFFFFF', '#D97706', 16);
    sayC(A, T.e10a, 202, 4, '#B45309');
    sayC(A, T.e10b, 202, 46, NAVY);
    // Step 3
    panel(A, 40, 82, 324, 104, '#FFFFFF', RED, 16);
    sayC(A, T.e11a, 202, 124, RED);
    sayC(A, T.e11b, 202, 166, NAVY);
    // Bottom slogan pill inside right card
    const sPill = pill(A, 202, 224, 316, 48, '#D1FAE5', T.e12, GREEN, GREEN);
    pulse(sPill, boxOf(sPill).c, 80, 0.035, 0, 16);
    // Bottom source strip
    panel(A, -385, 286, 770, 76, '#EFF6FF', NAVY, 20);
    sayC(A, T.e13, 0, 333, NAVY);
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
