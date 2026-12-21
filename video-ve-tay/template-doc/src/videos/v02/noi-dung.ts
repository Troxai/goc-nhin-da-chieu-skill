// 01 · Tại sao Fed hạ lãi suất nhưng giá vàng lại tăng? — Góc nhìn đa chiều (Synced 1:1 with 91s storytelling script)
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, MAN, NAVY, RED, alarmClock, balance, bank, cash, crossX, flyingBill, person, priceTag, sayC, shield, underline } from '../../parts';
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
    const g = A.grab(() => coins(A, -190, 80, 5, 68));
    const ch = A.grab(() => chartUp(A, 50, -185, 290, 240, RED));
    float(g, 5, 92);
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    cue('s02');
    const mig = A.grab(() => title(A, T.a2, 0, 250, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 286, RED, 6);
    pulse(mig, boxOf(mig).c, 90, 0.06, 0, 16);
    sayC(A, T.a3, 0, 385, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    const bk = A.grab(() => bank(A, -210, 60, 260, T.b2));
    sayC(A, T.b3, -140, 145, GREEN);
    float(bk, 4, 96);
    cue('s04');
    const g = A.grab(() => coins(A, 240, 80, 4, 60));
    const x = A.grab(() => crossX(A, [240, -15], 70, 18));
    pulse(x, boxOf(x).c, 80, 0.07, 0, 14);
    cue('s05');
    const bill = A.grab(() => flyingBill(A, 20, -90, -16, true));
    hop(bill, null, 14, 66);
    sayC(A, T.b4, 0, 335, RED);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 2, T.c1, 0, -330);
    const bal = A.grab(() => balance(A, -110, 95, 16));
    float(bal, 5, 90);
    cue('s07');
    const tag = A.grab(() => priceTag(A, 235, -60, -10, T.c2));
    pulse(tag, boxOf(tag).c, 80, 0.08, 0, 14);
    sayC(A, T.c3, 0, 215, RED);
    cue('s08');
    const g2 = A.grab(() => coins(A, 235, 130, 5, 58));
    pulse(g2, boxOf(g2).c, 85, 0.06, 0, 14);
    sayC(A, T.c4, 0, 345, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, 3, T.d1, 0, -330);
    const b1 = A.grab(() => cash(A, [-350, -90], 200, 105, [24, -16]));
    sayC(A, T.d2, -220, 110, NAVY);
    float(b1, 5, 92);
    const g = A.grab(() => coins(A, 220, 45, 5, 62));
    sayC(A, T.d3, 210, 110, GREEN);
    pulse(g, boxOf(g).c, 80, 0.07, 0, 14);
    cue('s10');
    const sh = A.grab(() => shield(A, 0, 235, 110, 125));
    pulse(sh, boxOf(sh).c, 85, 0.06, 0, 14);
    sayC(A, T.d4, 0, 385, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -320, 'red');
    const w = A.grab(() => warnSign(A, -255, -75, 0.92));
    shake(w, boxOf(w).c, 4, 65, 14);
    person(A, -60, 45, MAN, 0.62);
    cue('s12');
    const clk = A.grab(() => alarmClock(A, 95, -75, 76));
    shake(clk, boxOf(clk).c, 3, 60, 14);
    sayC(A, T.e3, 0, 225, NAVY);
    cue('s13');
    const tag = A.grab(() => priceTag(A, 285, -55, 12, T.e2));
    pulse(tag, boxOf(tag).c, 80, 0.08, 0, 14);
    sayC(A, T.e4, 0, 345, RED);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's14', 's14'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's14' },
};
