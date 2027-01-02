// 25 · Việt Nam mở sàn Bitcoin 5/1/2027: 4 chốt chặn trước khi chuyển coin! (Tuyến 4 · Checklist / Quy luật)
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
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

/** Hand-drawn orange Bitcoin coin medallion with double vertical bars. */
const btcCoin = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() =>
    at(
      A,
      cx,
      cy,
      () => {
        A.tl.group();
        const outer = ellipsePts(0, 0, 62, 62, -90, 34);
        const inner = ellipsePts(0, 0, 48, 48, -90, 30);
        const f = A.fill(outer, lin('#FBBF24', '#EA580C', 75), { layer: 1 });
        A.fill(move(outer, 6, 8), SHADOW, { layer: 0, opacity: 0.22, with: f });
        A.fill(inner, lin('#FDBA74', '#F97316', 90), { layer: 1.5, with: f });
        A.outlines([outer, inner], { w: 4.5, color: '#7C2D12', wobble: 0.5, layer: 5 });
        // Vertical strokes through B
        A.line(
          [
            [-8, -36],
            [-8, 36],
          ],
          { w: 5.5, color: '#FFFFFF', wobble: 0.2, layer: 5.5 },
        );
        A.line(
          [
            [8, -36],
            [8, 36],
          ],
          { w: 5.5, color: '#FFFFFF', wobble: 0.2, layer: 5.5 },
        );
        A.text(T.btc, -T.btc.width / 2, T.btc.cap / 2, {
          paint: '#FFFFFF',
          dur: 4,
        });
      },
      s,
    ),
  );

/** Hand-drawn gold bullion bar (for the gold spread lesson in cell C). */
const goldBarMini = (A: Art, cx: number, cy: number, s = 0.72) =>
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
    A.fill(move(body, 6 * s, 8 * s), SHADOW, { layer: 0, opacity: 0.22, with: fb });
    A.fill(top, lin('#FFF3B0', '#FBBF24', 90), { layer: 1.5, with: fb });
    A.fill(front, lin('#F59E0B', '#B45309', 90), { layer: 1.6, with: fb });
    A.outlines([body, top, front], { w: 4.5, sharp: true, color: '#78350F', wobble: 0.5, layer: 5 });
  });

/** Plunging chart card for ETF outflow / BTC drawdown visual. */
const chartDown = (A: Art, x: number, y: number, w: number, h: number, color = '#D32F2F') =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.outlines([card], { w: 5, wobble: 0.6, layer: 5 });
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.line(
      [
        [x + 28, y + 22],
        [x + 28, y + h - 26],
        [x + w - 22, y + h - 26],
      ],
      { w: 5, color: NAVY, wobble: 0.5, layer: 5 },
    );
    const pts: Pt[] = [
      [x + 44, y + 40],
      [x + w * 0.36, y + 66],
      [x + w * 0.56, y + 54],
      [x + w - 38, y + h - 46],
    ];
    A.line(pts, { w: 9, color, wobble: 0.5, layer: 6 });
    const tip = pts[pts.length - 1];
    A.line(
      [
        [tip[0] - 26, tip[1] - 4],
        tip,
        [tip[0] - 8, tip[1] - 26],
      ],
      { w: 9, color, wobble: 0.4, layer: 6 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: Licensed SCEX exchange
    panel(A, -385, -262, 344, 326, '#EFF6FF', NAVY, 22);
    const leftPill = pill(A, -213, -206, 294, 52, '#FFFFFF', T.a2, NAVY, NAVY);
    const coin = btcCoin(A, -213, -104, 0.84);
    sayC(A, T.a3, -213, -16, GREEN);
    sayC(A, T.a4, -213, 30, NAVY);
    float(leftPill, 2.4, 92);
    float(coin, 3.0, 84);
    // Right: Newbies cannot buy directly with VND yet
    panel(A, 41, -262, 344, 326, '#FEE2E2', RED, 22);
    const rightPill = pill(A, 213, -206, 294, 52, '#FFFFFF', T.a6, RED, RED);
    const ns = A.grab(() => noSign(A, 213, -104, 46));
    sayC(A, T.a7, 213, -16, RED);
    sayC(A, T.a8, 213, 30, NAVY);
    pulse(rightPill, boxOf(rightPill).c, 82, 0.04, 0, 14);
    shake(ns, boxOf(ns).c, 2.2, 72, 12);
    // Bottom alert: BTC below 50k USD, check 4 checkpoints
    cue('s02');
    panel(A, -385, 96, 770, 256, '#FEF3C7', '#D97706', 24);
    const w = A.grab(() => warnSign(A, -292, 224, 0.44));
    shake(w, boxOf(w).c, 2.4, 68, 12);
    sayC(A, T.a9, 72, 160, RED);
    sayC(A, T.a10, 72, 214, NAVY);
    const qPill = pill(A, 72, 288, 492, 58, '#FFFFFF', T.a11, NAVY, RED);
    pulse(qPill, boxOf(qPill).c, 80, 0.035, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b0, 0, -338, 'navy');
    underline(A, -T.b0.width / 2, T.b0.width / 2, -326, NAVY, 5);
    // Top-left context: SCEX
    panel(A, -385, -310, 366, 148, '#EFF6FF', NAVY, 20);
    pill(A, -202, -274, 314, 42, '#FFFFFF', T.b1, NAVY, NAVY);
    sayC(A, T.b2, -202, -218, NAVY);
    sayC(A, T.b3, -202, -180, GREEN);
    // Top-right context: BTC price
    panel(A, 19, -310, 366, 148, '#FEE2E2', RED, 20);
    pill(A, 202, -274, 314, 42, '#FFFFFF', T.b4, RED, RED);
    sayC(A, T.b5, 202, -218, RED);
    sayC(A, T.b5b, 202, -180, NAVY);
    // Checkpoint 1 (voice says "Chốt một")
    cue('s04');
    point(A, 1, T.b6, 0, -68, 'red');
    panel(A, -385, -8, 770, 166, '#FEE2E2', RED, 22);
    const dc = A.grab(() => at(A, -262, 74, () => chartDown(A, -125, -88, 250, 176, RED), 0.68));
    float(dc, 2.4, 90);
    const eStat = A.grab(() => sayC(A, T.b7, 118, 38, RED));
    pulse(eStat, boxOf(eStat).c, 84, 0.035, 0, 14);
    sayC(A, T.b8, 118, 76, NAVY);
    bar(A, -110, 92, 456, 14, 0.19, RED);
    sayC(A, T.b9, 118, 140, RED);
    // No deposit insurance warning
    cue('s05');
    panel(A, -385, 176, 770, 174, '#FEF3C7', '#D97706', 22);
    const w2 = A.grab(() => warnSign(A, -296, 264, 0.36));
    shake(w2, boxOf(w2).c, 2.2, 70, 12);
    pill(A, 88, 218, 486, 44, '#FFFFFF', T.b10, '#B45309', '#D97706');
    sayC(A, T.b11, 88, 278, RED);
    sayC(A, T.b12, 88, 324, NAVY);
  },

  C: (A: Art, cue: Cue) => {
    // Checkpoint 2 (voice says "Chốt hai")
    cue('s06');
    point(A, 2, T.c1, 0, -294, 'red');
    panel(A, -385, -228, 770, 258, '#EFF6FF', NAVY, 22);
    const cn = btcCoin(A, -278, -118, 0.72);
    const lk = A.grab(() => padlock(A, -206, -54, 0.38));
    float(cn, 2.8, 86);
    shake(lk, boxOf(lk).c, 2.0, 74, 12);
    pill(A, 116, -172, 452, 48, '#FFFFFF', T.c2, NAVY, NAVY);
    sayC(A, T.c3, 116, -104, RED);
    sayC(A, T.c4, 116, -56, NAVY);
    const sp = pill(A, 116, -6, 452, 46, '#FEE2E2', T.c5, RED, RED);
    pulse(sp, boxOf(sp).c, 82, 0.035, 0, 14);
    // Gold bar lesson
    cue('s07');
    panel(A, -385, 58, 770, 286, '#FEF3C7', '#D97706', 22);
    const gb = goldBarMini(A, -264, 186, 0.76);
    float(gb, 2.8, 88);
    sayC(A, T.c10, -258, 282, '#B45309');
    pill(A, 112, 114, 464, 48, '#FFFFFF', T.c6, '#B45309', '#D97706');
    sayC(A, T.c7, 112, 182, RED);
    sayC(A, T.c8, 112, 238, NAVY);
    sayC(A, T.c9, 112, 294, RED);
  },

  D: (A: Art, cue: Cue) => {
    // Twist "Mặt khác"
    cue('s08');
    title(A, T.d1, 0, -342, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -326, RED, 5);
    panel(A, -385, -306, 770, 122, '#FEE2E2', RED, 20);
    const w3 = A.grab(() => warnSign(A, -296, -245, 0.34));
    shake(w3, boxOf(w3).c, 2.2, 70, 12);
    sayC(A, T.d2, 78, -256, RED);
    sayC(A, T.d3, 78, -210, NAVY);
    // Checkpoint 3 (voice says "Chốt ba")
    cue('s09');
    point(A, 3, T.d4, 0, -104, 'red');
    panel(A, -385, -44, 770, 158, '#FEF3C7', '#D97706', 22);
    panel(A, -356, -16, 174, 102, '#FFFFFF', '#D97706', 16);
    sayC(A, T.d5, -269, 26, '#B45309');
    sayC(A, T.d5b, -269, 66, NAVY);
    const tStat = A.grab(() => sayC(A, T.d6, 106, 14, RED));
    pulse(tStat, boxOf(tStat).c, 82, 0.04, 0, 14);
    sayC(A, T.d7, 106, 60, NAVY);
    sayC(A, T.d8, 106, 98, NAVY);
    // 100M x 100 round trips = 10M tax even at break-even
    cue('s10');
    panel(A, -385, 138, 770, 208, '#EFF6FF', NAVY, 22);
    const cs = A.grab(() => coins(A, -288, 290, 4, 38));
    float(cs, 3.0, 88);
    const topP = pill(A, 88, 186, 492, 48, '#FFFFFF', T.d9, NAVY, RED);
    pulse(topP, boxOf(topP).c, 80, 0.035, 0, 14);
    sayC(A, T.d10, 88, 244, NAVY);
    const hit = A.grab(() => sayC(A, T.d11, 88, 294, RED));
    shake(hit, boxOf(hit).c, 2.2, 70, 12);
    sayC(A, T.d12, 88, 330, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    // Checkpoint 4 (voice says "Chốt bốn")
    cue('s11');
    point(A, 4, T.e1, 0, -294, 'navy');
    panel(A, -385, -228, 370, 254, '#FEE2E2', RED, 22);
    pill(A, -200, -180, 318, 46, '#FFFFFF', T.e2, RED, RED);
    const dStat = A.grab(() => sayC(A, T.e3, -200, -110, RED));
    pulse(dStat, boxOf(dStat).c, 82, 0.04, 0, 14);
    sayC(A, T.e4, -200, -60, NAVY);
    sayC(A, T.e5, -200, -18, RED);
    sayC(A, T.e5b, -200, 14, NAVY);
    // Cybersecurity >10B stolen in 2026
    cue('s12');
    panel(A, 15, -228, 370, 254, '#FEF3C7', '#D97706', 22);
    pill(A, 200, -180, 318, 46, '#FFFFFF', T.e6, '#B45309', '#D97706');
    const lk2 = A.grab(() => padlock(A, 200, -98, 0.44));
    shake(lk2, boxOf(lk2).c, 2.0, 74, 12);
    sayC(A, T.e7, 200, -18, RED);
    sayC(A, T.e8, 200, 18, NAVY);
    // Survival rules: max 5%, no debt
    cue('s13');
    panel(A, -385, 48, 770, 228, '#ECFDF5', GREEN, 22);
    pill(A, 0, 96, 456, 46, '#FFFFFF', T.e9, GREEN, GREEN);
    // 3 micro rule cards
    panel(A, -360, 138, 234, 114, '#FFFFFF', RED, 16);
    sayC(A, T.e10a, -243, 184, RED);
    sayC(A, T.e10b, -243, 228, NAVY);

    panel(A, -117, 138, 234, 114, '#FFFFFF', GREEN, 16);
    sayC(A, T.e11a, 0, 184, GREEN);
    sayC(A, T.e11b, 0, 228, NAVY);

    panel(A, 126, 138, 234, 114, '#FFFFFF', NAVY, 16);
    sayC(A, T.e12a, 243, 184, NAVY);
    sayC(A, T.e12b, 243, 228, NAVY);
    // Bottom source strip
    panel(A, -385, 294, 770, 62, '#EFF6FF', NAVY, 18);
    sayC(A, T.e13, 0, 332, NAVY);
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
