// 03 · Bẫy lãi suất ưu đãi 7,5% vay mua nhà: Hết 24 tháng bay thêm 10 triệu/tháng! — Góc nhìn đa chiều
import { Art, Txt } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import {
  GREEN,
  MAN,
  NAVY,
  RED,
  alarmClock,
  angry,
  bank,
  cash,
  crossX,
  flyingBill,
  house,
  person,
  priceTag,
  rectStamp,
  sayC,
  shield,
  stampMark,
  underline,
} from '../../parts';
import { bar, calculator, chartUp, docSheet, tower, warnSign } from '../../parts2';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -320);
    const h = A.grab(() => house(A, -395, 118, 0.45));
    const bk = A.grab(() => bank(A, 250, 118, 200, T.b0));
    float(h, 4, 96);
    float(bk, 5, 88);
    cue('s02');
    const w = A.grab(() => warnSign(A, 0, -10, 0.42));
    shake(w, boxOf(w).c, 4, 62, 14);
    const jump = A.grab(() => title(A, T.a2, 0, 238, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 272, RED, 6);
    pulse(jump, boxOf(jump).c, 90, 0.06, 0, 16);
    sayC(A, T.a3, 0, 365, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -325);
    const tw = A.grab(() => tower(A, -280, 68, 125, 240, 7));
    const cs = A.grab(() => cash(A, [-155, -75], 125, 68, [18, -12]));
    float(tw, 4, 96);
    float(cs, 5, 88);
    cue('s04');
    sayC(A, T.b2, -215, 145, GREEN);
    bar(A, -370, 172, 310, 42, 0.67, '#2E9E57');
    sayC(A, T.b3, -210, 268, NAVY);
    cue('s05');
    const ch = A.grab(() => chartUp(A, 68, -200, 295, 210, RED));
    pulse(ch, boxOf(ch).c, 85, 0.05, 0, 14);
    sayC(A, T.b4, 215, 145, RED);
    bar(A, 58, 172, 310, 42, 0.99, '#D32F2F');
    sayC(A, T.b5, 0, 362, RED);
    underline(A, -T.b5.width / 2, T.b5.width / 2, 384, RED, 5);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -325);
    docSheet(A, -365, -205, 215, 270, { lines: 4, sign: true });
    const tag = A.grab(() => priceTag(A, -155, 45, -10, T.c2));
    pulse(tag, boxOf(tag).c, 84, 0.07, 0, 14);
    cue('s07');
    const clk = A.grab(() => alarmClock(A, 235, -110, 70));
    shake(clk, boxOf(clk).c, 3, 60, 14);
    const st = A.grab(() => stampMark(A, 235, 88, 86, T.c3));
    pulse(st, boxOf(st).c, 88, 0.07, 0, 16);
    sayC(A, T.c4, 0, 255, RED);
    cue('s08');
    sayC(A, T.c5, 0, 360, NAVY);
    underline(A, -T.c5.width / 2, T.c5.width / 2, 382, NAVY, 5);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -325, 'red');
    const w = A.grab(() => warnSign(A, 0, -105, 0.56));
    shake(w, boxOf(w).c, 4, 65, 14);
    cue('s10');
    person(A, -255, 108, MAN, 0.68);
    sayC(A, T.d2, -235, 170, NAVY);
    cue('s11');
    house(A, 105, 108, 0.48);
    const st = A.grab(() => rectStamp(A, 225, -45, -14, T.d3));
    const x = A.grab(() => crossX(A, [215, 42], 46, 13));
    const ang = A.grab(() => angry(A, -180, -78, 0.52));
    pulse(st, boxOf(st).c, 80, 0.08, 0, 14);
    pulse(x, boxOf(x).c, 80, 0.07, 16, 14);
    pulse(ang, boxOf(ang).c, 55, 0.14, 0, 12);
    sayC(A, T.d4, 220, 170, RED);
    sayC(A, T.d5, 0, 340, RED);
    underline(A, -T.d5.width / 2, T.d5.width / 2, 364, RED, 5);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    title(A, T.e1, 0, -325, 'green');
    const bill = A.grab(() => flyingBill(A, -215, -135, -14, true));
    hop(bill, null, 14, 66);
    sayC(A, T.e2, -210, 18, RED);
    cue('s13');
    const calc = A.grab(() => calculator(A, 125, -220, 155, 215));
    float(calc, 5, 92);
    sayC(A, T.e3, 205, 58, GREEN);
    sayC(A, T.e4, 205, 122, NAVY);
    cue('s14');
    const sh = A.grab(() => shield(A, 0, 238, 96, 108));
    pulse(sh, boxOf(sh).c, 86, 0.06, 0, 14);
    sayC(A, T.e5, 0, 378, NAVY);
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
