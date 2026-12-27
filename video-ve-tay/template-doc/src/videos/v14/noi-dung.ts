// 14 · Lỗ giấy 580 nghìn tỷ, quỹ Mỹ rút 7,5 tỷ đô — sao cá mập Strategy vẫn gom 182.500 Bitcoin? (Tuyến 1: Cơ chế dòng tiền)
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, sayC, underline } from '../../parts';
import { bar, padlock, warnSign } from '../../parts2';
import { Pt, ellipsePts, move, roundRect, spline } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Clean rounded panel with sketchy ink border and soft drop shadow. */
const panel = (A: Art, x: number, y: number, w: number, h: number, fillHex: string, borderHex = '#1D3557', r = 18) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, r);
    A.fill(move(card, 7, 9), '#3b2a1c', { layer: 0, opacity: 0.14 });
    A.fill(card, fillHex, { layer: 1 });
    A.outlines([card], { w: 5, color: borderHex, wobble: 0.5, layer: 5 });
  });

/** Hand-drawn falling chart card: box (x, y, w, h). */
const chartDown = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 14);
    A.fill(move(card, 5, 7), '#3b2a1c', { layer: 0, opacity: 0.14 });
    A.fill(card, '#FFFFFF', { layer: 1 });
    A.outlines([card], { w: 4.5, wobble: 0.5, layer: 5 });
    A.line(
      [
        [x + 24, y + 16],
        [x + 24, y + h - 18],
        [x + w - 18, y + h - 18],
      ],
      { w: 3.5, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 42, y + 30],
      [x + w * 0.36, y + 44],
      [x + w * 0.56, y + 62],
      [x + w * 0.72, y + 52],
      [x + w - 42, y + h - 30],
    ];
    A.line(pts, { w: 7.5, color: RED, layer: 6, sharp: true, wobble: 0.4 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 13, t[1] + 7],
        [t[0] - 18, t[1] + 11],
        [t[0] - 2, t[1] - 18],
      ],
      RED,
      { layer: 6, dur: 3 },
    );
  });

/** Hand-drawn Bitcoin coin centered at (cx, cy) with radius r. */
const btcCoin = (A: Art, cx: number, cy: number, r = 46) =>
  A.grab(() => {
    A.tl.group();
    const outer = ellipsePts(cx, cy, r, r, -90, 36);
    const inner = ellipsePts(cx, cy, r * 0.78, r * 0.78, -90, 28);
    A.fill(move(outer, 5, 7), '#3b2a1c', { layer: 0, opacity: 0.2 });
    A.fill(outer, lin('#FCD34D', '#EA580C', 60), { layer: 1 });
    A.outlines([outer], { w: 5, color: '#7C2D12', wobble: 0.4, layer: 5 });
    A.line(inner, { closed: true, w: 3, color: '#FFF7ED', opacity: 0.75, layer: 3, wobble: 0.3 });
    A.line(
      [
        [cx - 4, cy - r * 0.52],
        [cx - 4, cy + r * 0.52],
      ],
      { w: 4.5, color: '#FFFFFF', layer: 5.5, sharp: true },
    );
    A.line(
      [
        [cx + 6, cy - r * 0.52],
        [cx + 6, cy + r * 0.52],
      ],
      { w: 4.5, color: '#FFFFFF', layer: 5.5, sharp: true },
    );
    sayC(A, T.btc_sym, cx + 1, cy + r * 0.4, '#FFFFFF');
  });

/** Cute hand-drawn navy whale silhouette centered at (cx, cy). */
const whaleIcon = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const P = (x: number, y: number): Pt => [cx + x * s, cy + y * s];
    const body = spline(
      [
        P(-76, -8),
        P(-42, -46),
        P(22, -48),
        P(62, -16),
        P(72, 18),
        P(52, 42),
        P(-16, 44),
        P(-58, 22),
      ],
      true,
      6,
    );
    const tail: Pt[] = [
      P(-62, -2),
      P(-96, -34),
      P(-84, 0),
      P(-102, 28),
      P(-60, 14),
    ];
    A.fill(move(body, 6 * s, 8 * s), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(tail, lin('#3B82F6', '#1E3A8A', 75), { layer: 1 });
    A.fill(body, lin('#60A5FA', '#1E3A8A', 80), { layer: 1.5 });
    const belly = spline([P(-30, 16), P(16, 18), P(58, 12), P(48, 38), P(-14, 40)], true, 4);
    A.fill(belly, '#DBEAFE', { layer: 2 });
    A.outlines([body, tail], { w: 4.5, color: NAVY, wobble: 0.5, layer: 5 });
    A.fill(ellipsePts(cx + 34 * s, cy - 6 * s, 5.5 * s, 5.5 * s, 0, 16), '#FFFFFF', { layer: 5.5, dur: 2 });
    A.fill(ellipsePts(cx + 35 * s, cy - 6 * s, 3 * s, 3 * s, 0, 12), NAVY, { layer: 6, dur: 2 });
    // Water spout
    A.line([P(24, -50), P(14, -74), P(-2, -70)], { w: 4, color: '#38BDF8', layer: 4 });
    A.line([P(24, -50), P(34, -76), P(48, -68)], { w: 4, color: '#38BDF8', layer: 4 });
  });

/** Hand-drawn steel cash vault centered at (cx, cy). */
const vaultBox = (A: Art, cx: number, cy: number, w = 154, h = 144) =>
  A.grab(() => {
    A.tl.group();
    const outer = roundRect(cx - w / 2, cy - h / 2, w, h, 18);
    const inner = roundRect(cx - w / 2 + 16, cy - h / 2 + 16, w - 32, h - 32, 10);
    A.fill(move(outer, 7, 9), '#3b2a1c', { layer: 0, opacity: 0.18 });
    A.fill(outer, lin('#94A3B8', '#475569', 70), { layer: 1 });
    A.fill(inner, lin('#E2E8F0', '#94A3B8', 80), { layer: 2 });
    A.outlines([outer, inner], { w: 5, color: NAVY, wobble: 0.4, layer: 5 });
    // Hinges
    A.fill(roundRect(cx - w / 2 - 4, cy - h / 3, 14, 24, 4), '#334155', { layer: 5.5 });
    A.fill(roundRect(cx - w / 2 - 4, cy + h / 6, 14, 24, 4), '#334155', { layer: 5.5 });
    // Dial wheel
    const dial = ellipsePts(cx + 8, cy, 32, 32, -90, 28);
    A.fill(dial, lin('#FDE68A', '#D97706', 45), { layer: 3 });
    A.outlines([dial], { w: 4, color: NAVY, layer: 5.5 });
    for (const deg of [0, 90, 180, 270]) {
      const a = (deg * Math.PI) / 180;
      A.line(
        [
          [cx + 8 + Math.cos(a) * 10, cy + Math.sin(a) * 10],
          [cx + 8 + Math.cos(a) * 28, cy + Math.sin(a) * 28],
        ],
        { w: 4, color: NAVY, layer: 6, sharp: true },
      );
    }
    A.fill(ellipsePts(cx + 8, cy, 9, 9, 0, 16), NAVY, { layer: 6, dur: 2 });
  });

/** Vertical bar resting on baseline yBase. */
const vCol = (A: Art, x: number, yBase: number, w: number, h: number, c0: string, c1: string) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(x, yBase - h, w, h, 8);
    A.fill(move(r, 6, 6), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(r, lin(c0, c1, 90), { layer: 2 });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.4, layer: 5 });
  });

const draw: Record<string, (A: Art, cue: Cue) => void> = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -340, 'navy');
    panel(A, -382, -268, 356, 210, '#FFF5F5', RED);
    chartDown(A, -356, -252, 304, 102);
    sayC(A, T.a_etf, -204, -110, RED);
    sayC(A, T.a_etf2, -204, -72, NAVY);

    panel(A, 26, -268, 356, 210, '#FFF8EE', '#F7931A');
    const cn = btcCoin(A, 204, -200, 44);
    float(cn, 4, 88);
    sayC(A, T.a_buy, 204, -110, GREEN);
    sayC(A, T.a_buy2, 204, -72, NAVY);

    cue('s02');
    panel(A, -382, -32, 764, 214, '#FFFDF7', NAVY);
    const wh = whaleIcon(A, -262, 82, 0.88);
    float(wh, 5, 96);
    sayC(A, T.a_hold_t, 104, 24, NAVY);
    sayC(A, T.a_hold_s, 104, 72, '#D97706');
    sayC(A, T.a_hold_c, 104, 118, NAVY);
    sayC(A, T.a_hold_l, 104, 162, RED);

    cue('s03');
    sayC(A, T.a_now, 0, 234, NAVY);
    sayC(A, T.a_be, 0, 280, RED);
    const punch = A.grab(() => title(A, T.a_q, 0, 354, 'red'));
    underline(A, -T.a_q.width / 2, T.a_q.width / 2, 380, RED, 5);
    pulse(punch, boxOf(punch).c, 84, 0.05, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s04');
    title(A, T.b1, 0, -340, 'navy');
    panel(A, -382, -276, 764, 130, '#EFF6FF', NAVY);
    sayC(A, T.b_src, 0, -220, NAVY);
    sayC(A, T.b_tot, 0, -162, GREEN);

    cue('s05');
    panel(A, -382, -122, 764, 410, '#FFFDF7', NAVY);
    sayC(A, T.b_r1_l, -348 + T.b_r1_l.width / 2, -74, '#D97706');
    bar(A, -348, -58, 440, 44, 0.11, lin('#FBBF24', '#F7931A', 0));
    sayC(A, T.b_r1_v, 234, -22, '#D97706');

    cue('s06');
    sayC(A, T.b_r2_l, -348 + T.b_r2_l.width / 2, 52, RED);
    bar(A, -348, 68, 440, 44, 0.52, lin('#FF8A65', '#D32F2F', 0));
    sayC(A, T.b_r2_v, 234, 104, RED);

    sayC(A, T.b_r3_l, -348 + T.b_r3_l.width / 2, 178, GREEN);
    bar(A, -348, 194, 440, 44, 0.37, lin('#6EE7B7', '#1E8A52', 0));
    sayC(A, T.b_r3_v, 234, 230, GREEN);

    const end = A.grab(() => title(A, T.b_end, 0, 350, 'red'));
    underline(A, -T.b_end.width / 2, T.b_end.width / 2, 378, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.04, 0, 14);
  },

  C: (A: Art, cue: Cue) => {
    cue('s07');
    title(A, T.c1, 0, -340, 'navy');
    panel(A, -382, -276, 764, 194, '#FFF5F5', RED);
    const bc = btcCoin(A, -274, -188, 46);
    A.line(
      [
        [-228, -158],
        [-202, -128],
      ],
      { w: 7, color: RED, layer: 6, sharp: true },
    );
    A.fill(
      [
        [-194, -118],
        [-220, -126],
        [-202, -144],
      ],
      RED,
      { layer: 6, dur: 3 },
    );
    float(bc, 4, 88);
    sayC(A, T.c_s_t, 92, -218, RED);
    sayC(A, T.c_s_1, 92, -168, NAVY);
    sayC(A, T.c_s_2, 92, -118, NAVY);

    cue('s08');
    panel(A, -382, -52, 764, 354, '#FFFDF7', NAVY);
    sayC(A, T.c_d_t, 0, -4, NAVY);
    A.line(
      [
        [-310, 210],
        [310, 210],
      ],
      { w: 5, color: '#6B7280', layer: 4, sharp: true },
    );

    vCol(A, -225, 210, 128, 86, '#6EE7B7', '#1E8A52');
    sayC(A, T.c_b1v, -161, 106, GREEN);
    sayC(A, T.c_b1l, -161, 244, NAVY);
    sayC(A, T.c_b1s, -161, 278, NAVY);

    sayC(A, T.c_vs, 0, 158, RED);

    const b2 = vCol(A, 97, 210, 128, 124, '#FF8A65', '#D32F2F');
    pulse(b2, boxOf(b2).c, 86, 0.03, 0, 14);
    sayC(A, T.c_b2v, 161, 68, RED);
    sayC(A, T.c_b2l, 161, 244, NAVY);
    sayC(A, T.c_b2s, 161, 278, NAVY);

    const end = A.grab(() => title(A, T.c_end, 0, 356, 'red'));
    underline(A, -T.c_end.width / 2, T.c_end.width / 2, 382, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -340, 'navy');
    panel(A, -382, -276, 764, 240, '#F2FBF5', GREEN);
    const vlt = vaultBox(A, -264, -156, 154, 144);
    float(vlt, 3, 96);
    sayC(A, T.d_v_t, 104, -220, GREEN);
    sayC(A, T.d_v_1, 104, -166, NAVY);
    sayC(A, T.d_v_2, 104, -118, NAVY);
    sayC(A, T.d_v_3, 104, -68, RED);

    cue('s10');
    panel(A, -382, -10, 764, 126, '#EFF6FF', NAVY);
    sayC(A, T.d_run_t, 0, 42, NAVY);
    bar(A, -342, 60, 684, 34, 0.72, lin('#60A5FA', '#1D4ED8', 0));

    panel(A, -382, 138, 764, 168, '#FFF5F5', RED);
    sayC(A, T.d_w_t, 0, 190, RED);
    sayC(A, T.d_w_1, 0, 238, NAVY);
    sayC(A, T.d_w_2, 0, 282, NAVY);

    sayC(A, T.d_end, 0, 358, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -340, 'red');
    sayC(A, T.e_sub, 0, -276, NAVY);

    cue('s12');
    panel(A, -382, -236, 764, 232, '#FFF5F5', RED);
    const w = warnSign(A, -274, -120, 0.5);
    shake(w, boxOf(w).c, 3, 66, 14);
    sayC(A, T.e_t1, 98, -166, RED);
    sayC(A, T.e_t1a, 98, -110, NAVY);
    sayC(A, T.e_t1b, 98, -56, RED);

    cue('s13');
    panel(A, -382, 26, 764, 248, '#FFFDF2', '#D97706');
    const pk = padlock(A, -274, 152, 0.62);
    float(pk, 4, 92);
    sayC(A, T.e_t2, 98, 94, RED);
    sayC(A, T.e_t2a, 98, 150, NAVY);
    sayC(A, T.e_t2b, 98, 204, NAVY);
    sayC(A, T.e_t2c, 98, 248, RED);

    const end = A.grab(() => title(A, T.e_end, 0, 348, 'red'));
    underline(A, -T.e_end.width / 2, T.e_end.width / 2, 376, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  F: (A: Art, cue: Cue) => {
    cue('s14');
    sayC(A, T.f1, 150, -354, NAVY);
    sayC(A, T.f2, 150, -300, GREEN);
    ctaCell(A, cue, 's14', 's15');
  },
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's15' },
};
