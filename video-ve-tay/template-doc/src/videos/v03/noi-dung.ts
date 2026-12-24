// 03 · Hướng dẫn điều kiện mua Nhà ở xã hội 2026 (VBHN 24/VBHN-BXD, hiệu lực 07/04/2026)
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, MAN, NAVY, RED, alarmClock, balance, bank, cash, person, priceTag, sayC, shield, underline } from '../../parts';
import { chartUp, coins } from '../../parts2';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -320);
    const sh = A.grab(() => shield(A, -160, -20, 120, 140));
    const p = A.grab(() => person(A, 150, 35, MAN, 0.72));
    pulse(sh, boxOf(sh).c, 85, 0.05, 0, 14);
    float(p, 4, 92);
    cue('s02');
    const main = A.grab(() => title(A, T.a2, 0, 240, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 276, RED, 6);
    pulse(main, boxOf(main).c, 90, 0.06, 0, 16);
    sayC(A, T.a3, 0, 380, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    const sh = A.grab(() => shield(A, -180, 10, 125, 145));
    float(sh, 4, 92);
    sayC(A, T.b2, 140, -10, GREEN);
    cue('s04');
    const clk = A.grab(() => alarmClock(A, 170, 145, 72));
    shake(clk, boxOf(clk).c, 3, 62, 14);
    sayC(A, T.b3, -120, 200, RED);
    sayC(A, T.b4, 0, 350, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s05');
    point(A, 2, T.c1, 0, -330);
    const b1 = A.grab(() => cash(A, [-260, -80], 210, 110, [24, -14]));
    float(b1, 5, 90);
    cue('s06');
    const tag = A.grab(() => priceTag(A, 210, -45, -8, T.c2));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.c3, 0, 195, GREEN);
    cue('s07');
    sayC(A, T.c4, 0, 335, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s08');
    point(A, 3, T.d1, 0, -330);
    const clk = A.grab(() => alarmClock(A, -220, -110, 72));
    shake(clk, boxOf(clk).c, 3, 64, 14);
    const tag = A.grab(() => priceTag(A, 175, -110, 8, T.d2));
    pulse(tag, boxOf(tag).c, 80, 0.07, 0, 14);
    cue('s09');
    sayC(A, T.d3, 0, 55, RED);
    cue('s10');
    const sh = A.grab(() => shield(A, 0, 210, 95, 110));
    pulse(sh, boxOf(sh).c, 85, 0.06, 0, 14);
    sayC(A, T.d4, 0, 365, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    point(A, 4, T.e1, 0, -330);
    const bk = A.grab(() => bank(A, -180, 50, 250, T.e2));
    float(bk, 4, 94);
    const g = A.grab(() => coins(A, 210, 65, 5, 64));
    pulse(g, boxOf(g).c, 82, 0.06, 0, 14);
    sayC(A, T.e3, 0, 225, GREEN);
    cue('s12');
    const ch = A.grab(() => chartUp(A, 120, -180, 220, 170, GREEN));
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    sayC(A, T.e4, 0, 355, NAVY);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's13', 's13'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's13' },
};
