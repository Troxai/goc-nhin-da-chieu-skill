// 06 · Bơm gần 3 triệu tỷ ra hệ thống — sao ngân hàng vẫn trả lãi gửi tới 9,5%? — Góc nhìn đa chiều
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, alarmClock, at, bank, cash, crossX, flyingBill, priceTag, say, sayC, shield, underline } from '../../parts';
import { bar, calculator, chartUp, coins, padlock, warnSign } from '../../parts2';
import { move, roundRect } from '../../wb/geom';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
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

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -320);
    const bk = A.grab(() => bank(A, -195, 70, 235, T.a_nhnn));
    float(bk, 5, 92);
    const tag = A.grab(() => priceTag(A, 195, -60, 10, T.a_tag));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    const g = A.grab(() => coins(A, 195, 118, 4, 50));
    float(g, 4, 86);
    const q = A.grab(() => title(A, T.a2, 0, 228, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 260, RED, 6);
    pulse(q, boxOf(q).c, 90, 0.05, 0, 16);
    cue('s02');
    const bill = A.grab(() => flyingBill(A, -280, 345, -14, true));
    hop(bill, null, 12, 66);
    sayC(A, T.a3, 108, 328, NAVY);
    sayC(A, T.a4, 108, 398, RED);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    const ch = A.grab(() => chartUp(A, -355, -240, 240, 185, RED));
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    sayC(A, T.b2, 145, -148, RED);
    underline(A, 145 - T.b2.width / 2, 145 + T.b2.width / 2, -120, RED, 5);
    sayC(A, T.b3, 145, -68, NAVY);
    cue('s04');
    say(A, T.b_cv, -365, 16, RED);
    bar(A, -125, -10, 480, 32, 1.0, RED);
    say(A, T.b_tg, -365, 64, GREEN);
    bar(A, -125, 38, 480, 32, 0.93, GREEN);
    const hole = A.grab(() => sayC(A, T.b4, 0, 134, RED));
    pulse(hole, boxOf(hole).c, 88, 0.05, 0, 14);
    sayC(A, T.b5, 0, 192, NAVY);
    cue('s05');
    A.line(
      [
        [-360, 224],
        [360, 224],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    bar(A, -320, 248, 640, 36, 0.92, '#E53935');
    sayC(A, T.b6, 0, 344, RED);
    sayC(A, T.b7, 0, 404, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 2, T.c1, 0, -330);
    const bill = A.grab(() => cash(A, [-335, -110], 175, 92, [20, -14]));
    float(bill, 5, 92);
    sayC(A, T.c2, -195, -36, NAVY);
    const g = A.grab(() => coins(A, 190, -105, 4, 52));
    float(g, 4, 88);
    sayC(A, T.c3, 190, -36, GREEN);
    cue('s07');
    A.line(
      [
        [-360, 10],
        [360, 10],
      ],
      { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
    );
    const clk = A.grab(() => alarmClock(A, -230, 115, 70));
    shake(clk, boxOf(clk).c, 3, 62, 14);
    sayC(A, T.c4, 125, 96, RED);
    underline(A, 125 - T.c4.width / 2, 125 + T.c4.width / 2, 122, RED, 4);
    sayC(A, T.c5, 125, 160, NAVY);
    cue('s08');
    bar(A, -355, 232, 315, 34, 0.3, GREEN);
    sayC(A, T.c6, -198, 316, GREEN);
    bar(A, 40, 232, 315, 34, 0.96, RED);
    sayC(A, T.c7, 198, 316, RED);
    sayC(A, T.c8, 0, 392, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, 3, T.d1, 0, -330);
    const bk = A.grab(() => at(A, -195, -26, () => bank(A, 0, 0, 210, T.d_bk), 0.72));
    float(bk, 4, 94);
    sayC(A, T.d2, -195, 28, NAVY);
    const calc = A.grab(() => calculator(A, 112, -216, 155, 182));
    pulse(calc, boxOf(calc).c, 90, 0.05, 0, 14);
    sayC(A, T.d3, 190, 28, RED);
    cue('s10');
    const eq = A.grab(() => title(A, T.d4, 0, 118, 'red'));
    underline(A, -T.d4.width / 2, T.d4.width / 2, 146, RED, 6);
    pulse(eq, boxOf(eq).c, 84, 0.06, 0, 14);
    sayC(A, T.d5, 0, 206, NAVY);
    bar(A, -310, 228, 620, 32, 0.95, '#E53935');
    cue('s11');
    const sh = A.grab(() => shield(A, -295, 342, 88, 102));
    pulse(sh, boxOf(sh).c, 88, 0.06, 0, 14);
    sayC(A, T.d6, 95, 322, NAVY);
    sayC(A, T.d7, 95, 386, GREEN);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -325, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -295, RED, 6);
    const w = A.grab(() => warnSign(A, 0, -172, 0.62));
    shake(w, boxOf(w).c, 4, 64, 14);
    cue('s13');
    trapCard(A, -385, -45, 770, 152, '#FDE8E8');
    const lk = A.grab(() => padlock(A, -298, 32, 0.48));
    shake(lk, boxOf(lk).c, 3, 76, 12);
    say(A, T.e2, -205, 16, RED);
    say(A, T.e3, -205, 76, NAVY);
    cue('s14');
    trapCard(A, -385, 132, 770, 152, '#FFF3CD');
    const x = A.grab(() => crossX(A, [-298, 208], 38, 13));
    pulse(x, boxOf(x).c, 82, 0.07, 0, 14);
    say(A, T.e4, -205, 193, RED);
    say(A, T.e5, -205, 253, NAVY);
    sayC(A, T.e6, 0, 372, NAVY);
    underline(A, -T.e6.width / 2, T.e6.width / 2, 398, '#F2B544', 7);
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
