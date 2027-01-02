// 26 · USD thế giới tăng 8,56% lên đỉnh gần 2 năm, sao đô la ở Việt Nam lại giảm? (Tuyến 1 · Cơ chế dòng tiền)
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, MAN, NAVY, RED, alarmClock, bank, cash, flyingBill, person, priceTag, sayC, shield, underline } from '../../parts';
import { bar, chartUp, coins, tower, warnSign } from '../../parts2';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -320);
    const g = A.grab(() => coins(A, -210, 40, 5, 60));
    const ch = A.grab(() => chartUp(A, 45, -205, 290, 225, RED));
    float(g, 5, 90);
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    sayC(A, T.a2, -210, 125, RED);
    sayC(A, T.a3, 190, 125, NAVY);
    cue('s02');
    const drop = A.grab(() => title(A, T.a4, 0, 260, 'green'));
    underline(A, -T.a4.width / 2, T.a4.width / 2, 292, GREEN, 6);
    pulse(drop, boxOf(drop).c, 90, 0.06, 0, 16);
    sayC(A, T.a5, 0, 365, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -352, 'red');
    const w = A.grab(() => warnSign(A, -220, -192, 0.58));
    shake(w, boxOf(w).c, 4, 65, 14);
    const tag = A.grab(() => priceTag(A, 165, -182, -5, T.b2));
    pulse(tag, boxOf(tag).c, 80, 0.07, 0, 14);
    sayC(A, T.b3, 0, -42, NAVY);
    cue('s04');
    const bk = A.grab(() => bank(A, -210, 305, 210, T.b4));
    float(bk, 3, 96);
    const bill = A.grab(() => cash(A, [45, 205], 195, 86, [22, -16]));
    float(bill, 5, 90);
    sayC(A, T.b5, 165, 275, GREEN);
    cue('s05');
    sayC(A, T.b6, 0, 385, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -320);
    sayC(A, T.c2, 0, -225, NAVY);
    cue('s07');
    sayC(A, T.c3, -380 + T.c3.width / 2, -105, GREEN);
    const b1 = bar(A, -380, -72, 760, 48, 0.88, lin('#48D597', '#17824A', 90));
    pulse(b1, boxOf(b1).c, 92, 0.02, 0, 14);
    sayC(A, T.c4, -380 + T.c4.width / 2, 42, NAVY);
    const b2 = bar(A, -380, 75, 760, 48, 0.52, lin('#5AA9FF', '#1F4B99', 90));
    void b2;
    const gap = A.grab(() => sayC(A, T.c5, 0, 185, RED));
    pulse(gap, boxOf(gap).c, 82, 0.06, 0, 14);
    cue('s08');
    const fly = A.grab(() => flyingBill(A, -205, 315, -10, true));
    hop(fly, null, 12, 68);
    sayC(A, T.c6, 130, 325, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -320);
    const tw = tower(A, -195, 75, 150, 225, 7, true);
    float(tw, 3, 94);
    const sh = A.grab(() => shield(A, 185, -38, 145, 165));
    pulse(sh, boxOf(sh).c, 85, 0.06, 0, 14);
    sayC(A, T.d2, 0, 148, NAVY);
    cue('s10');
    const hit = A.grab(() => title(A, T.d3, 0, 265, 'red'));
    underline(A, -T.d3.width / 2, T.d3.width / 2, 297, RED, 6);
    pulse(hit, boxOf(hit).c, 86, 0.06, 0, 14);
    sayC(A, T.d4, 0, 368, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -320, 'red');
    const w = A.grab(() => warnSign(A, -260, -135, 0.68));
    shake(w, boxOf(w).c, 4, 64, 14);
    const p = person(A, -10, -35, MAN, 0.52);
    float(p, 3, 92);
    const clk = A.grab(() => alarmClock(A, 245, -125, 66));
    shake(clk, boxOf(clk).c, 3, 60, 14);
    cue('s12');
    sayC(A, T.e2, 0, 58, RED);
    const cost = A.grab(() => title(A, T.e3, 0, 168, 'red'));
    underline(A, -T.e3.width / 2, T.e3.width / 2, 200, RED, 5);
    pulse(cost, boxOf(cost).c, 86, 0.06, 0, 14);
    cue('s13');
    const tag = A.grab(() => priceTag(A, -245, 322, -6, T.e4));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.e5, 185, 295, NAVY);
    sayC(A, T.e6, 185, 365, RED);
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
