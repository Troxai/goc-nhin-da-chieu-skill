// 04 · So sánh Vàng SJC vs Bitcoin 2026: Cầm 100 triệu đầu năm, cuối năm còn bao nhiêu? — Góc nhìn đa chiều
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import {
  GREEN,
  MAN,
  NAVY,
  RED,
  angry,
  bank,
  flyingBill,
  person,
  sayC,
  shield,
  stampMark,
  underline,
} from '../../parts';
import { bar, coins, noSign, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Small sketchy card whose line plunges downward (for Bitcoin crash). */
const chartDown = (A: Art, x: number, y: number, w: number, h: number, color = '#D32F2F') =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.outlines([card], { w: 5, wobble: 0.8, layer: 5 });
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 9, 11), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.line(
      [
        [x + 30, y + 24],
        [x + 30, y + h - 30],
        [x + w - 24, y + h - 30],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 52, y + 48],
      [x + w * 0.30, y + h * 0.42],
      [x + w * 0.48, y + h * 0.34],
      [x + w * 0.68, y + h * 0.62],
      [x + w - 50, y + h - 56],
    ];
    A.line(pts, { w: 9, color, layer: 6, sharp: true, wobble: 0.6 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 22, t[1] + 18],
        [t[0] - 26, t[1] + 8],
        [t[0] + 6, t[1] - 26],
      ],
      color,
      { layer: 6, dur: 3 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -325);
    const g = A.grab(() => coins(A, -235, 38, 5, 58));
    sayC(A, T.a_v, -235, 112, NAVY);
    float(g, 4, 94);
    sayC(A, T.a_vs, 0, -20, RED);
    const btc = A.grab(() => stampMark(A, 235, -24, 78, T.a_btc, '#F7931A'));
    pulse(btc, boxOf(btc).c, 82, 0.06, 0, 14);
    const loss = A.grab(() => title(A, T.a2, 0, 200, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 232, RED, 6);
    pulse(loss, boxOf(loss).c, 88, 0.06, 0, 16);
    cue('s02');
    sayC(A, T.a3, 0, 315, NAVY);
    sayC(A, T.a4, 0, 382, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -325, 'red');
    const ch = chartDown(A, -350, -235, 320, 225, RED);
    pulse(ch, boxOf(ch).c, 84, 0.04, 0, 14);
    sayC(A, T.b2, 185, -185, NAVY);
    sayC(A, T.b3, 185, -110, RED);
    bar(A, 25, -55, 320, 42, 0.515, '#D32F2F');
    cue('s04');
    sayC(A, T.b4, 0, 72, RED);
    underline(A, -T.b4.width / 2, T.b4.width / 2, 102, RED, 5);
    const bill = A.grab(() => flyingBill(A, -225, 195, -15, true));
    hop(bill, null, 12, 68);
    sayC(A, T.b5, 95, 200, RED);
    cue('s05');
    sayC(A, T.b6, 0, 298, NAVY);
    sayC(A, T.b7, 0, 372, RED);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -325, 'navy');
    const g = A.grab(() => coins(A, -210, -45, 5, 62));
    float(g, 5, 92);
    sayC(A, T.c2, 180, -185, NAVY);
    sayC(A, T.c3, 180, -110, RED);
    bar(A, 20, -55, 320, 42, 0.86, '#E3B341');
    cue('s07');
    sayC(A, T.c4, 0, 72, GREEN);
    underline(A, -T.c4.width / 2, T.c4.width / 2, 102, GREEN, 5);
    sayC(A, T.c5, 0, 152, NAVY);
    cue('s08');
    const w = A.grab(() => warnSign(A, -285, 298, 0.42));
    shake(w, boxOf(w).c, 4, 64, 14);
    sayC(A, T.c7, 65, 268, RED);
    sayC(A, T.c8, 65, 348, RED);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -325, 'red');
    person(A, -250, -18, MAN, 0.62);
    const ang = A.grab(() => angry(A, -135, -165, 28));
    pulse(ang, boxOf(ang).c, 56, 0.12, 0, 12);
    const st = A.grab(() => stampMark(A, 200, -105, 86, T.d2));
    pulse(st, boxOf(st).c, 84, 0.07, 0, 16);
    cue('s10');
    sayC(A, T.d3, 0, 58, RED);
    sayC(A, T.d4, 0, 128, NAVY);
    cue('s11');
    sayC(A, T.d5, -195, 222, RED);
    sayC(A, T.d6, 195, 222, RED);
    underline(A, -365, 365, 250, RED, 4);
    cue('s12');
    const ns = A.grab(() => noSign(A, -265, 336, 40));
    pulse(ns, boxOf(ns).c, 76, 0.06, 0, 14);
    sayC(A, T.d7, 45, 315, NAVY);
    sayC(A, T.d8, 45, 378, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s13');
    title(A, T.e1, 0, -325, 'green');
    const bk = A.grab(() => bank(A, -205, -20, 210, T.e_bk));
    float(bk, 4, 96);
    const sh = A.grab(() => shield(A, 195, -110, 96, 108));
    pulse(sh, boxOf(sh).c, 86, 0.06, 0, 14);
    sayC(A, T.e2, 195, 22, GREEN);
    bar(A, -320, 68, 640, 42, 1.0, '#2E9E57');
    sayC(A, T.e3, 0, 168, GREEN);
    underline(A, -T.e3.width / 2, T.e3.width / 2, 196, GREEN, 5);
    cue('s14');
    sayC(A, T.e4, 0, 265, NAVY);
    sayC(A, T.e5, 0, 328, RED);
    sayC(A, T.e6, 0, 390, GREEN);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's15', 's15'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's15' },
};
