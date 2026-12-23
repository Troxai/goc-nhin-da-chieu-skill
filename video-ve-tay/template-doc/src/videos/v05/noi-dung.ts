// 05 · Cầm 300 triệu cuối năm 2026: Quy luật 4 chốt chặn trước khi xuống tiền 2027 — Góc nhìn đa chiều
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import {
  GREEN,
  NAVY,
  RED,
  bank,
  checkbox,
  crossX,
  dogEar,
  flyingBill,
  priceTag,
  say,
  sayC,
  sheet,
  shield,
  tick,
  underline,
} from '../../parts';
import { bar, coins, warnSign } from '../../parts2';
import { move, roundRect } from '../../wb/geom';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Small pill card used to illustrate the 3 "fake diversification" baskets tied to interest rates. */
const basketCard = (A: Art, cx: number, cy: number, w: number, h: number, label: Txt, bg: string) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(cx - w / 2, cy - h / 2, w, h, 14);
    A.fill(move(card, 5, 7), SHADOW, { layer: 0, opacity: 0.16 });
    A.fill(card, bg, { layer: 1 });
    A.outlines([card], { w: 4.5, wobble: 0.6, layer: 5 });
    sayC(A, label, cx, cy + label.cap / 2, NAVY);
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -325);
    const g = A.grab(() => coins(A, -220, 15, 5, 58));
    sayC(A, T.a_l, -220, 92, NAVY);
    float(g, 5, 92);
    const bk = A.grab(() => bank(A, 200, 32, 220, T.a_bk));
    float(bk, 4, 96);
    const vs = A.grab(() => title(A, T.a2, 0, 192, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 222, RED, 6);
    pulse(vs, boxOf(vs).c, 88, 0.06, 0, 16);
    cue('s02');
    const bill = A.grab(() => flyingBill(A, -235, 320, -14, true));
    hop(bill, null, 12, 68);
    sayC(A, T.a3, 75, 295, NAVY);
    sayC(A, T.a4, 75, 368, RED);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -325);
    const sh = A.grab(() => shield(A, -210, -100, 118, 134));
    pulse(sh, boxOf(sh).c, 84, 0.06, 0, 14);
    sayC(A, T.b2, 145, -135, NAVY);
    sayC(A, T.b3, 145, -52, GREEN);
    underline(A, 145 - T.b3.width / 2, 145 + T.b3.width / 2, -24, GREEN, 5);
    bar(A, -320, 48, 640, 44, 0.3, '#2E9E57');
    sayC(A, T.b4, 0, 152, NAVY);
    cue('s04');
    const w = A.grab(() => warnSign(A, -280, 298, 0.45));
    shake(w, boxOf(w).c, 4, 62, 14);
    sayC(A, T.b5, 65, 280, RED);
    sayC(A, T.b6, 65, 355, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s05');
    point(A, 2, T.c1, 0, -345, 'green');
    bar(A, -320, -275, 640, 38, 0.4, '#2E9E57');
    sayC(A, T.c2, 0, -182, GREEN);
    cue('s06');
    const bk = A.grab(() => bank(A, -210, 128, 200, T.c_bk));
    float(bk, 4, 96);
    sayC(A, T.c3, -210, 186, GREEN);
    const tag = A.grab(() => priceTag(A, 185, -20, -8, T.c4));
    pulse(tag, boxOf(tag).c, 80, 0.07, 0, 14);
    sayC(A, T.c5, 185, 186, NAVY);
    cue('s07');
    sayC(A, T.c6, 0, 268, GREEN);
    underline(A, -T.c6.width / 2, T.c6.width / 2, 294, GREEN, 5);
    sayC(A, T.c7, 0, 352, NAVY);
    sayC(A, T.c8, 0, 412, GREEN);
  },
  D: (A: Art, cue: Cue) => {
    cue('s08');
    point(A, 3, T.d1, 0, -340);
    bar(A, -320, -260, 640, 34, 0.3, '#E3B341');
    sayC(A, T.d2, 0, -184, NAVY);
    cue('s09');
    const g = A.grab(() => coins(A, -270, -68, 4, 42));
    float(g, 4, 92);
    sayC(A, T.d3a, 75, -116, RED);
    sayC(A, T.d3b, 75, -66, RED);
    sayC(A, T.d4, 75, -10, NAVY);
    cue('s10');
    A.line(
      [
        [-365, 22],
        [365, 22],
      ],
      { w: 4, color: RED, layer: 4, sharp: true },
    );
    const m = A.grab(() => title(A, T.d5, 0, 96, 'red'));
    pulse(m, boxOf(m).c, 88, 0.05, 0, 16);
    cue('s11');
    basketCard(A, -250, 172, 210, 64, T.d_b1, '#FDE8E8');
    basketCard(A, 0, 172, 210, 64, T.d_b2, '#FDE8E8');
    basketCard(A, 250, 172, 210, 64, T.d_b3, '#FDE8E8');
    A.line(
      [
        [-250, 206],
        [-250, 228],
        [250, 228],
        [250, 206],
      ],
      { w: 4.5, color: RED, layer: 4, sharp: true },
    );
    A.line(
      [
        [0, 206],
        [0, 228],
      ],
      { w: 4.5, color: RED, layer: 4, sharp: true },
    );
    crossX(A, [-125, 172], 22, 10);
    crossX(A, [125, 172], 22, 10);
    sayC(A, T.d6, 0, 278, RED);
    cue('s12');
    const w = A.grab(() => warnSign(A, -280, 366, 0.35));
    shake(w, boxOf(w).c, 4, 62, 14);
    sayC(A, T.d7, 45, 352, RED);
    sayC(A, T.d8, 45, 408, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s13');
    title(A, T.e1, 0, -325, 'navy');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -292, '#F2B544', 8);
    const { poly, ear } = dogEar(-395, -245, 790, 635, 40);
    sheet(A, poly, ear);
    cue('s14');
    checkbox(A, -315, -142, 48);
    tick(A, -312, -146, 46);
    say(A, T.e2, -260, -128, NAVY);
    A.line([[-330, -68], [330, -68]], { w: 2.5, color: '#D7CFC2', layer: 3, sharp: true });
    checkbox(A, -315, 6, 48);
    tick(A, -312, 2, 46);
    say(A, T.e3, -260, 20, GREEN);
    A.line([[-330, 80], [330, 80]], { w: 2.5, color: '#D7CFC2', layer: 3, sharp: true });
    cue('s15');
    checkbox(A, -315, 154, 48);
    tick(A, -312, 150, 46);
    say(A, T.e4, -260, 168, RED);
    A.line([[-330, 228], [330, 228]], { w: 2.5, color: '#D7CFC2', layer: 3, sharp: true });
    checkbox(A, -315, 302, 48);
    tick(A, -312, 298, 46);
    say(A, T.e5, -260, 316, NAVY);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's16', 's16'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's16' },
};
