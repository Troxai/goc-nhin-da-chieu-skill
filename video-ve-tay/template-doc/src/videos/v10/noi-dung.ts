// 10 · Vàng sập 35%, lỗ 55 triệu/lượng — sao tay to lại gom gấp 5,6 lần? — Góc nhìn đa chiều
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, alarmClock, bank, sayC, underline } from '../../parts';
import { bar, coins, docSheet, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Hand-drawn gold bullion bar centred near (cx, cy). */
const goldBar = (A: Art, cx: number, cy: number, s = 1, label?: Txt) =>
  A.grab(() => {
    A.tl.group();
    const tw = 160 * s;
    const bw = 220 * s;
    const h = 88 * s;
    const lift = 34 * s;
    const front: Pt[] = [
      [cx - bw / 2, cy + h / 2],
      [cx + bw / 2, cy + h / 2],
      [cx + tw / 2, cy - h / 2],
      [cx - tw / 2, cy - h / 2],
    ];
    const top: Pt[] = [
      [cx - tw / 2, cy - h / 2],
      [cx + tw / 2, cy - h / 2],
      [cx + tw / 2 + 22 * s, cy - h / 2 - lift],
      [cx - tw / 2 + 22 * s, cy - h / 2 - lift],
    ];
    const side: Pt[] = [
      [cx + bw / 2, cy + h / 2],
      [cx + tw / 2, cy - h / 2],
      [cx + tw / 2 + 22 * s, cy - h / 2 - lift],
      [cx + bw / 2 + 22 * s, cy + h / 2 - lift],
    ];
    const sh = A.fill(move(front, 8, 12), '#3b2a1c', { layer: 0, opacity: 0.2 });
    A.fill(front, lin('#F7C844', '#C68508', 90, '#FFE78A'), { layer: 1, with: sh });
    A.fill(top, lin('#FFF4C2', '#F0BA2A', 45), { layer: 1.2, with: sh });
    A.fill(side, lin('#D8960A', '#8A5600', 90), { layer: 1.1, with: sh });
    A.outlines([front, top, side], { w: 4.5, sharp: true, wobble: 0.5, layer: 5 });
    if (label) sayC(A, label, cx, cy + 16 * s, '#6E4200');
  });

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
        [x + 34, y + 26],
        [x + 34, y + h - 30],
        [x + w - 26, y + h - 30],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 62, y + 66],
      [x + w * 0.28, y + 84],
      [x + w * 0.44, y + 132],
      [x + w * 0.58, y + 114],
      [x + w * 0.78, y + h - 78],
      [x + w - 58, y + h - 54],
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

/** Hand-drawn vertical column resting on baseline yBase. */
const vCol = (A: Art, x: number, yBase: number, w: number, h: number, c0: string, c1: string) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(x, yBase - h, w, h, 8);
    A.fill(move(r, 6, 6), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(r, lin(c0, c1, 90), { layer: 2 });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.4, layer: 5 });
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -345, 'red');
    const gb = goldBar(A, -205, -135, 0.95, T.a_sjc);
    float(gb, 4, 92);
    sayC(A, T.a2, -195, 68, RED);
    sayC(A, T.a3, -195, 128, NAVY);
    cue('s02');
    const bk = A.grab(() => bank(A, 195, 4, 185, T.a_bk));
    pulse(bk, boxOf(bk).c, 88, 0.04, 0, 14);
    sayC(A, T.a4, 195, 68, GREEN);
    sayC(A, T.a5, 195, 128, NAVY);
    cue('s03');
    sayC(A, T.a6, 0, 224, NAVY);
    const punch = A.grab(() => title(A, T.a7, 0, 314, 'red'));
    underline(A, -T.a7.width / 2, T.a7.width / 2, 340, RED, 5);
    pulse(punch, boxOf(punch).c, 86, 0.05, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s04');
    title(A, T.b1, 0, -345, 'navy');
    chartDown(A, -345, -278, 690, 236);
    sayC(A, T.b2, -170, -234, NAVY);
    sayC(A, T.b3, 165, -196, RED);
    sayC(A, T.b4, 0, 16, RED);
    cue('s05');
    const fed = A.grab(() => bank(A, -230, 355, 185, T.b_fed));
    shake(fed, boxOf(fed).c, 2.5, 76, 14);
    sayC(A, T.b5, 138, 178, NAVY);
    sayC(A, T.b6, 138, 250, RED);
    const r = A.grab(() => sayC(A, T.b7, 138, 326, GREEN));
    pulse(r, boxOf(r).c, 82, 0.05, 0, 14);
  },

  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -340, 'green');
    A.line(
      [
        [-355, 105],
        [120, 105],
      ],
      { w: 5, color: '#6B7280', layer: 4, sharp: true },
    );
    vCol(A, -320, 105, 102, 42, '#D1D5DB', '#9CA3AF');
    sayC(A, T.c_q1, -269, 44, NAVY);
    sayC(A, T.c_l1, -269, 154, NAVY);
    cue('s07');
    vCol(A, -168, 105, 102, 198, '#FFD966', '#E09A0B');
    sayC(A, T.c_q2, -117, -114, NAVY);
    sayC(A, T.c_l2, -117, 154, NAVY);
    const b3 = vCol(A, -16, 105, 102, 218, '#5CE09A', '#1E8A52');
    pulse(b3, boxOf(b3).c, 88, 0.03, 0, 14);
    sayC(A, T.c_q3, 35, -134, GREEN);
    sayC(A, T.c_l3, 35, 154, GREEN);
    const mult = A.grab(() => title(A, T.c2, 268, -42, 'green'));
    underline(A, 268 - T.c2.width / 2, 268 + T.c2.width / 2, -14, GREEN, 5);
    pulse(mult, boxOf(mult).c, 80, 0.06, 0, 14);
    sayC(A, T.c3, 268, 42, NAVY);
    cue('s08');
    const c = coins(A, -245, 336, 4, 54);
    float(c, 5, 90);
    sayC(A, T.c4, 118, 250, NAVY);
    const drv = A.grab(() => sayC(A, T.c5, 118, 326, RED));
    underline(A, 118 - T.c5.width / 2, 118 + T.c5.width / 2, 350, RED, 5);
    pulse(drv, boxOf(drv).c, 86, 0.05, 0, 14);
  },

  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -340, 'red');
    sayC(A, T.d2, -118, -218, NAVY);
    bar(A, -350, -178, 460, 44, 0.72, lin('#5AA9FF', '#2C5A93', 0));
    sayC(A, T.d3, 240, -144, NAVY);
    sayC(A, T.d4, -118, -86, RED);
    bar(A, -350, -46, 460, 44, 0.94, lin('#FF8A65', '#D32F2F', 0));
    sayC(A, T.d5, 240, -12, RED);
    const gap = A.grab(() => title(A, T.d6, 0, 82, 'red'));
    underline(A, -T.d6.width / 2, T.d6.width / 2, 108, RED, 5);
    pulse(gap, boxOf(gap).c, 82, 0.05, 0, 14);
    cue('s10');
    const doc = docSheet(A, -340, 165, 175, 190, {
      title: T.d_doc,
      titleColor: NAVY,
      lines: 3,
      seal: true,
      seed: 10,
    });
    float(doc, 4, 94);
    sayC(A, T.d7, 130, 208, NAVY);
    sayC(A, T.d8, 130, 278, RED);
    sayC(A, T.d9, 130, 342, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -340, 'red');
    sayC(A, T.e2, 0, -242, NAVY);
    sayC(A, T.e3, 0, -168, RED);
    cue('s12');
    const w = warnSign(A, -262, -26, 0.62);
    shake(w, boxOf(w).c, 3, 64, 14);
    sayC(A, T.e4, 118, -58, RED);
    sayC(A, T.e5, 118, 14, NAVY);
    cue('s13');
    const clk = A.grab(() => alarmClock(A, -262, 178, 52));
    shake(clk, boxOf(clk).c, 3, 66, 14);
    sayC(A, T.e6, 118, 146, RED);
    sayC(A, T.e7, 118, 218, NAVY);
    const end = A.grab(() => sayC(A, T.e8, 0, 338, RED));
    underline(A, -T.e8.width / 2, T.e8.width / 2, 364, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  F: (A: Art, cue: Cue) => {
    cue('s14');
    sayC(A, T.f1, 150, -292, GREEN);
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
