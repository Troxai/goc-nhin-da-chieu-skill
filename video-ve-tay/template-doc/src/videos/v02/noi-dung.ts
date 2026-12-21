// 01 · Tại sao Fed hạ lãi suất nhưng giá vàng lại tăng? — Góc nhìn đa chiều
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, alarmClock, balance, bank, cash, flyingBill, priceTag, sayC, underline } from '../../parts';
import { chartUp, coins, warnSign } from '../../parts2';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -320);
    const bk = A.grab(() => bank(A, -180, 70, 290, T.b2));
    const ch = A.grab(() => chartUp(A, 60, -190, 290, 240, RED));
    float(bk, 5, 95);
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    cue('s02');
    const peak = A.grab(() => title(A, T.a2, 0, 250, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 286, RED, 6);
    pulse(peak, boxOf(peak).c, 90, 0.06, 0, 16);
    sayC(A, T.a3, 0, 385, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    cue('s04');
    const bk = A.grab(() => bank(A, -220, 60, 260, T.b2));
    sayC(A, T.b3, -220, 145, RED);
    float(bk, 4, 96);
    cue('s05');
    const bill = A.grab(() => flyingBill(A, 20, -60, -14, true));
    hop(bill, null, 12, 68);
    cue('s06');
    const g = A.grab(() => coins(A, 240, 110, 5, 68));
    pulse(g, boxOf(g).c, 80, 0.06, 0, 14);
    sayC(A, T.b4, 0, 335, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s07');
    point(A, 2, T.c1, 0, -330);
    cue('s08');
    const bal = A.grab(() => balance(A, 0, 95, 14));
    float(bal, 5, 90);
    cue('s09');
    sayC(A, T.c2, 0, 205, RED);
    cue('s10');
    const g1 = A.grab(() => coins(A, -250, 95, 4, 52));
    const g2 = A.grab(() => coins(A, 250, 95, 5, 56));
    pulse(g1, boxOf(g1).c, 85, 0.06, 0, 14);
    pulse(g2, boxOf(g2).c, 85, 0.06, 20, 14);
    sayC(A, T.c3, 0, 345, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s11');
    point(A, 3, T.d1, 0, -330);
    const b1 = A.grab(() => cash(A, [-330, -80], 210, 110, [26, -18]));
    const b2 = A.grab(() => flyingBill(A, -180, -170, 12, true));
    sayC(A, T.d2, -210, 165, NAVY);
    hop(b2, null, 14, 64);
    float(b1, 5, 92);
    cue('s12');
    const g = A.grab(() => coins(A, 220, 90, 6, 66));
    sayC(A, T.d3, 210, 165, GREEN);
    pulse(g, boxOf(g).c, 80, 0.07, 0, 14);
  },
  E: (A: Art, cue: Cue) => {
    cue('s13');
    title(A, T.e1, 0, -320, 'red');
    const w = A.grab(() => warnSign(A, -240, -60, 1.0));
    shake(w, boxOf(w).c, 4, 65, 14);
    cue('s14');
    const clk = A.grab(() => alarmClock(A, 20, -60, 88));
    shake(clk, boxOf(clk).c, 3, 60, 14);
    cue('s15');
    const tag = A.grab(() => priceTag(A, 265, -40, 12, T.e2));
    pulse(tag, boxOf(tag).c, 80, 0.08, 0, 14);
    sayC(A, T.e3, 0, 315, RED);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's16', 's16'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  ket: { cau: 's16', dong: [] },
};
