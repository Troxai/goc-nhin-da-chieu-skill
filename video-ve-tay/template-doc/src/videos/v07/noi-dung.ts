// 07 · Bẫy cắt lỗ BĐS 400 triệu & 156.000 tỷ trái phiếu đáo hạn 2027 — Góc nhìn đa chiều
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, alarmClock, cash, crossX, priceTag, say, sayC, underline } from '../../parts';
import { bar, coins, crane, docSheet, padlock, tower, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const trapCard = (A: Art, x: number, y: number, w: number, h: number, bg: string) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.fill(move(card, 6, 8), SHADOW, { layer: 0, opacity: 0.14 });
    A.fill(card, bg, { layer: 1 });
    A.outlines([card], { w: 4.5, wobble: 0.6, layer: 5 });
  });

/** Mirror of chartUp: red downward line card showing falling price/liquidity. */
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
      [x + 50, y + 46],
      [x + w * 0.32, y + h * 0.38],
      [x + w * 0.52, y + h * 0.56],
      [x + w * 0.72, y + h * 0.48],
      [x + w - 50, y + h - 56],
    ];
    A.line(pts, { w: 9, color, layer: 6, sharp: true, wobble: 0.6 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 22, t[1] + 18],
        [t[0] - 26, t[1] + 8],
        [t[0] + 6, t[1] - 24],
      ],
      color,
      { layer: 6, dur: 3 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -325);
    const tw = A.grab(() => tower(A, -225, 108, 150, 225, 6, true));
    float(tw, 4, 94);
    const tag = A.grab(() => priceTag(A, 175, -52, -8, T.a_tag));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.a2, 175, 92, NAVY);
    const q = A.grab(() => title(A, T.a3, 0, 202, 'red'));
    underline(A, -T.a3.width / 2, T.a3.width / 2, 234, RED, 6);
    pulse(q, boxOf(q).c, 90, 0.05, 0, 16);
    cue('s02');
    const w = A.grab(() => warnSign(A, -275, 345, 0.56));
    shake(w, boxOf(w).c, 4, 64, 14);
    sayC(A, T.a4, 90, 326, NAVY);
    sayC(A, T.a5, 90, 392, RED);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    const doc = A.grab(() =>
      docSheet(A, -355, -225, 220, 230, { title: T.b_hd, titleColor: NAVY, lines: 4, seal: true, sign: true }),
    );
    float(doc, 4, 96);
    const g = A.grab(() => coins(A, 185, -52, 5, 54));
    float(g, 4, 88);
    sayC(A, T.b2, 185, 18, NAVY);
    cue('s04');
    A.line(
      [
        [-360, 52],
        [360, 52],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    const c = A.grab(() => cash(A, [-355, 92], 170, 86, [20, -14]));
    float(c, 5, 92);
    sayC(A, T.b3, 145, 118, RED);
    sayC(A, T.b4, 145, 178, NAVY);
    cue('s05');
    A.line(
      [
        [-360, 212],
        [360, 212],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    say(A, T.b_15, -365, 258, GREEN);
    bar(A, -135, 232, 490, 30, 0.15, GREEN);
    say(A, T.b_85, -365, 306, RED);
    bar(A, -135, 280, 490, 30, 0.85, '#E53935');
    const rem = A.grab(() => sayC(A, T.b5, 0, 376, RED));
    pulse(rem, boxOf(rem).c, 88, 0.05, 0, 14);
    sayC(A, T.b6, 0, 428, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 2, T.c1, 0, -330);
    const ch = A.grab(() => chartDown(A, -360, -230, 250, 185, RED));
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    sayC(A, T.c2, 150, -148, RED);
    underline(A, 150 - T.c2.width / 2, 150 + T.c2.width / 2, -120, RED, 5);
    sayC(A, T.c3, 150, -78, NAVY);
    cue('s07');
    A.line(
      [
        [-360, -12],
        [360, -12],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    bar(A, -345, 22, 690, 38, 0.62, '#E53935');
    const brk = A.grab(() => sayC(A, T.c4, 0, 114, RED));
    pulse(brk, boxOf(brk).c, 86, 0.05, 0, 14);
    sayC(A, T.c5, 0, 174, NAVY);
    cue('s08');
    A.line(
      [
        [-360, 208],
        [360, 208],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    bar(A, -345, 236, 690, 38, 0.63, '#F09A12');
    sayC(A, T.c6, 0, 330, NAVY);
    sayC(A, T.c7, 0, 398, RED);
    underline(A, -T.c7.width / 2, T.c7.width / 2, 424, RED, 5);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, 3, T.d1, 0, -330);
    const cr = A.grab(() => crane(A, -260, -25, 200, 185));
    float(cr, 4, 96);
    const debt = A.grab(() => sayC(A, T.d2, 130, -142, RED));
    underline(A, 130 - T.d2.width / 2, 130 + T.d2.width / 2, -114, RED, 5);
    pulse(debt, boxOf(debt).c, 86, 0.05, 0, 14);
    sayC(A, T.d3, 130, -74, NAVY);
    cue('s10');
    A.line(
      [
        [-360, 5],
        [360, 5],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    say(A, T.d_tp, -365, 62, NAVY);
    bar(A, -175, 36, 530, 34, 0.57, '#E53935');
    sayC(A, T.d4, 0, 128, RED);
    sayC(A, T.d5, 0, 190, NAVY);
    cue('s11');
    A.line(
      [
        [-360, 224],
        [360, 224],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    const clk = A.grab(() => alarmClock(A, -260, 336, 68));
    shake(clk, boxOf(clk).c, 3, 62, 14);
    sayC(A, T.d6, 110, 314, RED);
    sayC(A, T.d7, 110, 378, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -325, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -295, RED, 6);
    const w = A.grab(() => warnSign(A, 0, -170, 0.62));
    shake(w, boxOf(w).c, 4, 64, 14);
    cue('s13');
    trapCard(A, -390, -45, 780, 152, '#FDE8E8');
    const lk = A.grab(() => padlock(A, -300, 32, 0.48));
    shake(lk, boxOf(lk).c, 3, 76, 12);
    say(A, T.e2, -205, 14, RED);
    say(A, T.e3, -205, 74, NAVY);
    cue('s14');
    trapCard(A, -390, 132, 780, 152, '#FFF3CD');
    const x = A.grab(() => crossX(A, [-300, 208], 38, 13));
    pulse(x, boxOf(x).c, 82, 0.07, 0, 14);
    say(A, T.e4, -205, 190, RED);
    say(A, T.e5, -205, 250, NAVY);
    sayC(A, T.e6, 0, 376, GREEN);
    underline(A, -T.e6.width / 2, T.e6.width / 2, 402, '#F2B544', 7);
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
