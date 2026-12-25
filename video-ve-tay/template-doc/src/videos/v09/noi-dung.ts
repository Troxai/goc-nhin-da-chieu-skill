// 09 · Bitcoin mất 64% vẫn chưa đáng sợ bằng khóa tài khoản: 4 chốt chặn 2027 — Góc nhìn đa chiều
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import {
  GREEN,
  NAVY,
  RED,
  alarmClock,
  bank,
  calendar,
  cash,
  crossX,
  priceTag,
  sayC,
  shield,
  underline,
} from '../../parts';
import { docSheet, gavel, padlock } from '../../parts2';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -325, 'red');
    const bk = A.grab(() => bank(A, -185, 25, 190, T.a_bk));
    const x = A.grab(() => crossX(A, [-185, -95], 60, 17));
    const lk = A.grab(() => padlock(A, 185, -75, 0.88));
    float(bk, 4, 96);
    pulse(x, boxOf(x).c, 80, 0.07, 0, 14);
    shake(lk, boxOf(lk).c, 3, 66, 14);
    sayC(A, T.a2, 0, 108, RED);
    cue('s02');
    sayC(A, T.a3, 0, 200, NAVY);
    cue('s03');
    sayC(A, T.a4, 0, 282, NAVY);
    const punch = A.grab(() => title(A, T.a5, 0, 368, 'red'));
    underline(A, -T.a5.width / 2, T.a5.width / 2, 392, RED, 5);
    pulse(punch, boxOf(punch).c, 88, 0.05, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s04');
    point(A, 1, T.b1, 0, -325);
    const bk = A.grab(() => bank(A, -185, 20, 195, T.b_bk));
    const x = A.grab(() => crossX(A, [-185, -100], 62, 17));
    float(bk, 4, 94);
    pulse(x, boxOf(x).c, 82, 0.07, 0, 14);
    sayC(A, T.b2, 195, -145, RED);
    sayC(A, T.b3, 195, -62, NAVY);
    sayC(A, T.b4, 195, 22, RED);
    cue('s05');
    const clk = A.grab(() => alarmClock(A, -220, 218, 56));
    shake(clk, boxOf(clk).c, 3, 62, 14);
    const tag = A.grab(() => priceTag(A, 185, 224, -4, T.b5));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.b6, 0, 344, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 2, T.c1, 0, -325);
    const doc = docSheet(A, -345, -240, 205, 215, {
      title: T.c_doc,
      titleColor: NAVY,
      lines: 4,
      seal: true,
      seed: 9,
    });
    float(doc, 4, 94);
    sayC(A, T.c2, 155, -155, RED);
    sayC(A, T.c3, 155, -72, NAVY);
    cue('s07');
    const cal = A.grab(() => calendar(A, -325, 30, 165, 152));
    pulse(cal, boxOf(cal).c, 86, 0.05, 0, 14);
    sayC(A, T.c4, 155, 88, NAVY);
    sayC(A, T.c5, 155, 168, RED);
    cue('s08');
    const gv = gavel(A, -245, 308, 0.48, -28);
    shake(gv, boxOf(gv).c, 3, 68, 14);
    sayC(A, T.c6, 155, 298, RED);
    sayC(A, T.c7, 155, 372, NAVY);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    point(A, [3, 4], T.d1, 0, -325);
    const clk = A.grab(() => alarmClock(A, -230, -162, 50));
    shake(clk, boxOf(clk).c, 3, 64, 14);
    sayC(A, T.d2, 145, -180, NAVY);
    sayC(A, T.d3, 145, -104, GREEN);
    cue('s10');
    const sh = A.grab(() => shield(A, -230, 56, 98, 110));
    pulse(sh, boxOf(sh).c, 84, 0.06, 0, 14);
    sayC(A, T.d4, 145, 38, RED);
    sayC(A, T.d5, 145, 116, NAVY);
    cue('s11');
    const money = A.grab(() => cash(A, [-320, 336], 165, 76, [20, -12]));
    float(money, 5, 92);
    sayC(A, T.d6, 145, 266, GREEN);
    sayC(A, T.d7, 145, 344, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -325, 'red');
    sayC(A, T.e2, 0, -232, NAVY);
    cue('s13');
    const lk = A.grab(() => padlock(A, -225, -88, 0.78));
    shake(lk, boxOf(lk).c, 3, 64, 14);
    sayC(A, T.e3, 155, -110, RED);
    sayC(A, T.e4, 155, -34, NAVY);
    cue('s14');
    const tag = A.grab(() => priceTag(A, -210, 178, -5, T.e5));
    pulse(tag, boxOf(tag).c, 82, 0.07, 0, 14);
    sayC(A, T.e6, 165, 154, RED);
    sayC(A, T.e7, 165, 232, NAVY);
    const end = A.grab(() => sayC(A, T.e8, 0, 354, RED));
    underline(A, -T.e8.width / 2, T.e8.width / 2, 378, RED, 5);
    pulse(end, boxOf(end).c, 86, 0.06, 0, 16);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's15', 's16'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's16' },
};
