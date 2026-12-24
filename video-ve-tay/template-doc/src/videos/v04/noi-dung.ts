// 04 · Quy trình mua Nhà ở xã hội từ con số 0 (Bản chi tiết vẽ tay 2026 — 2p28s)
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, MAN, NAVY, RED, alarmClock, bank, cash, person, priceTag, sayC, shield, underline } from '../../parts';
import { coins } from '../../parts2';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -330);
    const sh = A.grab(() => shield(A, -170, -145, 95, 110));
    const p = A.grab(() => person(A, 165, -100, MAN, 0.56));
    pulse(sh, boxOf(sh).c, 85, 0.05, 0, 14);
    float(p, 4, 92);
    cue('s02');
    sayC(A, T.a2, 0, 40, NAVY);
    sayC(A, T.a3, 0, 130, NAVY);
    sayC(A, T.a4, 0, 220, GREEN);
    cue('s03');
    const dt = A.grab(() => title(A, T.a5, 0, 340, 'red'));
    underline(A, -T.a5.width / 2, T.a5.width / 2, 368, RED, 5);
    pulse(dt, boxOf(dt).c, 90, 0.05, 0, 14);
  },
  B: (A: Art, cue: Cue) => {
    cue('s04');
    point(A, 1, T.b1, 0, -330);
    cue('s05');
    const sh = A.grab(() => shield(A, -245, -150, 82, 96));
    float(sh, 4, 92);
    sayC(A, T.b2, 75, -150, GREEN);
    cue('s06');
    sayC(A, T.b3, 0, -10, RED);
    cue('s07');
    sayC(A, T.b4, 0, 110, GREEN);
    sayC(A, T.b5, 0, 200, RED);
    cue('s08');
    const clk = A.grab(() => alarmClock(A, -260, 330, 52));
    shake(clk, boxOf(clk).c, 3, 64, 14);
    sayC(A, T.b6, 55, 330, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, 2, T.c1, 0, -330);
    const b1 = A.grab(() => cash(A, [-260, -170], 185, 95, [22, -12]));
    float(b1, 5, 90);
    cue('s10');
    const tag = A.grab(() => priceTag(A, 205, -135, -8, T.c2));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.c3, 0, 20, GREEN);
    sayC(A, T.c4, 0, 115, GREEN);
    cue('s11');
    sayC(A, T.c5, 0, 235, NAVY);
    sayC(A, T.c6, 0, 335, RED);
  },
  D: (A: Art, cue: Cue) => {
    cue('s12');
    point(A, [3, 4], T.d1, 0, -330);
    cue('s13');
    const clk = A.grab(() => alarmClock(A, -210, -145, 64));
    shake(clk, boxOf(clk).c, 3, 64, 14);
    const tag = A.grab(() => priceTag(A, 175, -145, 8, T.d2));
    pulse(tag, boxOf(tag).c, 80, 0.07, 0, 14);
    sayC(A, T.d3, 0, -5, NAVY);
    cue('s14');
    sayC(A, T.d4, 0, 110, RED);
    sayC(A, T.d5, 0, 230, GREEN);
    sayC(A, T.d6, 0, 340, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s15');
    point(A, 5, T.e1, 0, -330);
    const bk = A.grab(() => bank(A, -185, -35, 210, T.e2));
    float(bk, 4, 94);
    const g = A.grab(() => coins(A, 205, -25, 4, 52));
    pulse(g, boxOf(g).c, 82, 0.06, 0, 14);
    sayC(A, T.e3, 0, 130, GREEN);
    cue('s16');
    sayC(A, T.e4, 0, 240, NAVY);
    sayC(A, T.e5, 0, 340, RED);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's17', 's18'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's18' },
};
