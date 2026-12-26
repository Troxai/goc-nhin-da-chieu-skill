// 11 · Thanh khoản bay 64%, nợ margin lập kỷ lục 457.500 tỷ — bẫy bắt đáy trước Tết 2027 — Góc nhìn đa chiều
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, at, bank, sayC, underline } from '../../parts';
import { bar, coins, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Hand-drawn falling chart card: box (x, y, w, h). */
const chartDown = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.fill(move(card, 8, 10), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(card, '#FFFFFF', { layer: 1 });
    A.outlines([card], { w: 5, wobble: 0.5, layer: 5 });
    A.line(
      [
        [x + 34, y + 24],
        [x + 34, y + h - 28],
        [x + w - 26, y + h - 28],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 60, y + 60],
      [x + w * 0.28, y + 86],
      [x + w * 0.44, y + 124],
      [x + w * 0.58, y + 106],
      [x + w * 0.78, y + h - 72],
      [x + w - 58, y + h - 48],
    ];
    A.line(pts, { w: 9, color: RED, layer: 6, sharp: true, wobble: 0.5 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 18, t[1] + 10],
        [t[0] - 24, t[1] + 16],
        [t[0] - 2, t[1] - 24],
      ],
      RED,
      { layer: 6, dur: 3 },
    );
  });

/** Hand-drawn mini vertical bar card for volume drop visual in Cell A. */
const miniVolCard = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 16);
    A.fill(move(card, 7, 9), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(card, '#FFFFFF', { layer: 1 });
    A.outlines([card], { w: 5, wobble: 0.5, layer: 5 });
    const base = y + h - 26;
    A.line(
      [
        [x + 28, base],
        [x + w - 28, base],
      ],
      { w: 3.5, color: '#6B7280', layer: 4, sharp: true },
    );
    const cols: [number, number, string, string][] = [
      [x + 42, 118, '#93C5FD', '#3B82F6'],
      [x + 104, 82, '#FCD34D', '#D97706'],
      [x + 166, 42, '#FCA5A5', '#DC2626'],
    ];
    cols.forEach(([cx, ch, c0, c1]) => {
      const r = roundRect(cx, base - ch, 44, ch, 6);
      A.fill(r, lin(c0, c1, 90), { layer: 2 });
      A.outlines([r], { w: 4, sharp: true, wobble: 0.4, layer: 5 });
    });
  });

/** Hand-drawn vertical column resting on baseline yBase. */
const vCol = (A: Art, x: number, yBase: number, w: number, h: number, c0: string, c1: string) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(x, yBase - h, w, h, 8);
    A.fill(move(r, 6, 6), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(r, lin(c0, c1, 90), { layer: 2 });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.4, layer: 5 });
  });

/** Hand-drawn stacked debt blocks (visual for giant margin pile). */
const debtPile = (A: Art, cx: number, yBase: number, label: Txt) =>
  A.grab(() => {
    A.tl.group();
    const layers = [
      { w: 210, h: 42, c0: '#FCA5A5', c1: '#B91C1C' },
      { w: 186, h: 42, c0: '#F87171', c1: '#991B1B' },
      { w: 162, h: 46, c0: '#EF4444', c1: '#7F1D1D' },
    ];
    let curY = yBase;
    layers.forEach((l) => {
      const r = roundRect(cx - l.w / 2, curY - l.h, l.w, l.h, 8);
      A.fill(move(r, 6, 7), '#3b2a1c', { layer: 0, opacity: 0.18 });
      A.fill(r, lin(l.c0, l.c1, 90), { layer: 2 });
      A.outlines([r], { w: 4.5, sharp: true, wobble: 0.4, layer: 5 });
      curY -= l.h + 6;
    });
    const tag = roundRect(cx - 56, curY - 34, 112, 34, 8);
    A.fill(tag, '#FFF7ED', { layer: 2.5 });
    A.outlines([tag], { w: 4, sharp: true, wobble: 0.4, layer: 5 });
    sayC(A, label, cx, curY - 9, RED);
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -345, 'red');
    const vc = miniVolCard(A, -345, -242, 250, 174);
    float(vc, 4, 96);
    sayC(A, T.a_gd, -220, -4, RED);
    sayC(A, T.a_gd2, -220, 52, NAVY);
    const dp = debtPile(A, 205, -68, T.a_mg);
    pulse(dp, boxOf(dp).c, 88, 0.04, 0, 14);
    sayC(A, T.a_no, 205, -4, RED);
    sayC(A, T.a_no2, 205, 52, NAVY);
    cue('s02');
    sayC(A, T.a_vni, 0, 166, RED);
    sayC(A, T.a_low, 0, 224, NAVY);
    cue('s03');
    const punch = A.grab(() => title(A, T.a_q, 0, 326, 'navy'));
    underline(A, -T.a_q.width / 2, T.a_q.width / 2, 352, RED, 5);
    pulse(punch, boxOf(punch).c, 84, 0.05, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s04');
    title(A, T.b1, 0, -345, 'navy');
    chartDown(A, -350, -278, 700, 220);
    sayC(A, T.b_top, -172, -234, NAVY);
    sayC(A, T.b_bot, 152, -184, RED);
    sayC(A, T.b_sub, 0, 10, RED);
    cue('s05');
    sayC(A, T.b_l1, -350 + T.b_l1.width / 2, 76, NAVY);
    bar(A, -350, 96, 480, 40, 0.08, lin('#60A5FA', '#1D4ED8', 0));
    sayC(A, T.b_v1, 248, 130, NAVY);
    sayC(A, T.b_l2, -350 + T.b_l2.width / 2, 182, RED);
    bar(A, -350, 202, 480, 42, 0.98, lin('#FF8A65', '#D32F2F', 0));
    sayC(A, T.b_v2, 248, 236, RED);
    const punch = A.grab(() => title(A, T.b_x30, 0, 338, 'red'));
    underline(A, -T.b_x30.width / 2, T.b_x30.width / 2, 364, RED, 5);
    pulse(punch, boxOf(punch).c, 82, 0.05, 0, 16);
  },

  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -345, 'green');
    sayC(A, T.c_sub, 0, -264, NAVY);
    cue('s07');
    const bk = A.grab(() => at(A, -225, 22, () => bank(A, 0, 0, 185, T.c_ctck), 0.72));
    float(bk, 4, 92);
    const val = A.grab(() => title(A, T.c_val, 145, -142, 'green'));
    pulse(val, boxOf(val).c, 80, 0.05, 0, 14);
    sayC(A, T.c_lbl, 145, -84, NAVY);
    sayC(A, T.c_yoy, 145, -24, RED);
    cue('s08');
    A.line(
      [
        [-355, 276],
        [355, 276],
      ],
      { w: 5, color: '#6B7280', layer: 4, sharp: true },
    );
    vCol(A, -305, 276, 130, 96, '#FCA5A5', '#DC2626');
    sayC(A, T.c_m1, -240, 162, RED);
    sayC(A, T.c_k1, -240, 316, NAVY);

    vCol(A, -65, 276, 130, 128, '#FCD34D', '#D97706');
    sayC(A, T.c_m2, 0, 130, NAVY);
    sayC(A, T.c_k2, 0, 316, NAVY);

    const b3 = vCol(A, 175, 276, 130, 180, '#5CE09A', '#1E8A52');
    pulse(b3, boxOf(b3).c, 86, 0.03, 0, 14);
    sayC(A, T.c_m3, 240, 78, GREEN);
    sayC(A, T.c_k3, 240, 316, GREEN);

    sayC(A, T.c_end, 0, 372, GREEN);
  },

  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -345, 'red');
    sayC(A, T.d_l1, -350 + T.d_l1.width / 2, -236, NAVY);
    bar(A, -350, -214, 490, 42, 0.34, lin('#FCA5A5', '#DC2626', 0));
    sayC(A, T.d_v1, 260, -178, RED);

    sayC(A, T.d_l2, -350 + T.d_l2.width / 2, -122, RED);
    bar(A, -350, -100, 490, 44, 0.96, lin('#FF8A65', '#B91C1C', 0));
    sayC(A, T.d_v2, 260, -64, RED);

    const out = A.grab(() => title(A, T.d_out, 0, 24, 'red'));
    underline(A, -T.d_out.width / 2, T.d_out.width / 2, 50, RED, 5);
    pulse(out, boxOf(out).c, 84, 0.05, 0, 14);

    cue('s10');
    const bk = A.grab(() => at(A, -230, 344, () => bank(A, 0, 0, 195, T.d_ket), 0.78));
    float(bk, 4, 94);
    sayC(A, T.d_vn, 130, 168, GREEN);
    sayC(A, T.d_us, 130, 240, NAVY);
    const to = A.grab(() => sayC(A, T.d_to, 130, 314, GREEN));
    pulse(to, boxOf(to).c, 86, 0.04, 0, 14);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -345, 'red');
    sayC(A, T.e2, 0, -256, NAVY);
    sayC(A, T.e3, 0, -188, RED);

    cue('s12');
    const c = coins(A, -262, 18, 3, 52);
    float(c, 5, 90);
    sayC(A, T.e4, 108, -68, RED);
    sayC(A, T.e5, 108, -6, NAVY);

    cue('s13');
    const w = warnSign(A, -262, 166, 0.56);
    shake(w, boxOf(w).c, 3, 64, 14);
    sayC(A, T.e6, 108, 134, RED);
    sayC(A, T.e7, 108, 196, NAVY);

    const end = A.grab(() => title(A, T.e8, 0, 328, 'red'));
    underline(A, -T.e8.width / 2, T.e8.width / 2, 354, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  F: (A: Art, cue: Cue) => {
    cue('s14');
    sayC(A, T.f1, 150, -288, GREEN);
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
