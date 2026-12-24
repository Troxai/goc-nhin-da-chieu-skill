// 08 · Có 3 tỷ đồng: Gửi tiết kiệm (210 tr/năm) vs Mua căn hộ cho thuê (60 tr/năm) — Góc nhìn đa chiều
import { Art, SHADOW, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, alarmClock, at, bank, cash, magnifier, say, sayC, underline } from '../../parts';
import { bar, calculator, chartUp, coins, keyProp, padlock, tower, warnSign } from '../../parts2';
import { move, roundRect } from '../../wb/geom';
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

const divider = (A: Art, y: number) =>
  A.line(
    [
      [-365, y],
      [365, y],
    ],
    { w: 4, color: '#C9BFA9', layer: 3, sharp: true },
  );

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -325);
    const bk = A.grab(() => at(A, -215, -38, () => bank(A, 0, 0, 230), 0.72));
    float(bk, 4, 96);
    sayC(A, T.a_bank, -215, 18, GREEN);
    sayC(A, T.a_bank_sub, -215, 62, NAVY);

    const vs = A.grab(() => sayC(A, T.a_vs, 0, -120, RED));
    pulse(vs, boxOf(vs).c, 84, 0.08, 0, 14);

    const tw = A.grab(() => tower(A, 215, -38, 130, 190, 5, true));
    float(tw, 4, 92);
    sayC(A, T.a_rent, 215, 18, RED);
    sayC(A, T.a_rent_sub, 215, 62, NAVY);

    const q = A.grab(() => title(A, T.a2, 0, 152, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 184, RED, 6);
    pulse(q, boxOf(q).c, 90, 0.05, 0, 16);

    cue('s02');
    divider(A, 214);
    const mg = A.grab(() => magnifier(A, -260, 316, 0.56, true));
    shake(mg, boxOf(mg).c, 3, 74, 14);
    sayC(A, T.a3, 95, 304, NAVY);
    sayC(A, T.a4, 95, 368, RED);
  },

  B: (A: Art, cue: Cue) => {
    cue('s03');
    point(A, 1, T.b1, 0, -330);
    const bk = A.grab(() => at(A, -225, -32, () => bank(A, 0, 0, 230), 0.76));
    float(bk, 4, 96);
    sayC(A, T.b2, 135, -192, NAVY);
    const v210 = A.grab(() => sayC(A, T.b3, 135, -110, GREEN));
    underline(A, 135 - T.b3.width / 2, 135 + T.b3.width / 2, -82, GREEN, 5);
    pulse(v210, boxOf(v210).c, 86, 0.05, 0, 14);
    sayC(A, T.b4, 135, -36, NAVY);

    cue('s04');
    divider(A, 18);
    say(A, T.b_25, -370, 88, '#555E6B');
    bar(A, -165, 60, 520, 34, 0.52, '#7D8AA0');
    say(A, T.b_26, -370, 150, GREEN);
    bar(A, -165, 122, 520, 34, 1.0, GREEN);

    divider(A, 188);
    const cn = A.grab(() => coins(A, -245, 355, 5, 52));
    float(cn, 4, 88);
    const v276 = A.grab(() => sayC(A, T.b5, 115, 286, GREEN));
    pulse(v276, boxOf(v276).c, 84, 0.05, 0, 14);
    sayC(A, T.b6, 115, 348, NAVY);
  },

  C: (A: Art, cue: Cue) => {
    cue('s05');
    point(A, 2, T.c1, 0, -330);
    const tw = A.grab(() => tower(A, -230, -36, 130, 195, 6, true));
    float(tw, 4, 96);
    const rate = A.grab(() => sayC(A, T.c2, 135, -162, RED));
    underline(A, 135 - T.c2.width / 2, 135 + T.c2.width / 2, -134, RED, 5);
    pulse(rate, boxOf(rate).c, 86, 0.05, 0, 14);
    sayC(A, T.c3, 135, -88, NAVY);

    cue('s06');
    divider(A, -4);
    const cs = A.grab(() => cash(A, [-335, 140], 165, 82, [18, -12]));
    float(cs, 5, 92);
    sayC(A, T.c4, 125, 76, RED);
    sayC(A, T.c5, 125, 136, NAVY);

    cue('s07');
    divider(A, 174);
    say(A, T.c_gui, -370, 232, GREEN);
    bar(A, -205, 204, 565, 34, 1.0, GREEN);
    say(A, T.c_thue, -370, 288, RED);
    bar(A, -205, 260, 565, 34, 0.32, '#E53935');
    const gap = A.grab(() => sayC(A, T.c6, 0, 356, GREEN));
    pulse(gap, boxOf(gap).c, 84, 0.05, 0, 14);
    sayC(A, T.c7, 0, 412, RED);
    underline(A, -T.c7.width / 2, T.c7.width / 2, 434, RED, 4);
  },

  D: (A: Art, cue: Cue) => {
    cue('s08');
    point(A, 3, T.d1, 0, -330);
    const ch = A.grab(() => chartUp(A, -360, -242, 235, 176, GREEN));
    pulse(ch, boxOf(ch).c, 88, 0.05, 0, 14);
    sayC(A, T.d2, 130, -198, NAVY);
    sayC(A, T.d3, 130, -134, RED);
    underline(A, 130 - T.d3.width / 2, 130 + T.d3.width / 2, -108, RED, 5);
    sayC(A, T.d4, 130, -68, NAVY);

    cue('s09');
    divider(A, -20);
    say(A, T.d_m92, -375, 42, '#C97B0E');
    bar(A, -170, 14, 530, 32, 0.32, '#F09A12');
    say(A, T.d_m22, -375, 98, RED);
    bar(A, -170, 70, 530, 32, 1.0, '#E53935');
    sayC(A, T.d5, 0, 158, NAVY);
    const req = A.grab(() => sayC(A, T.d6, 0, 212, RED));
    underline(A, -T.d6.width / 2, T.d6.width / 2, 238, RED, 5);
    pulse(req, boxOf(req).c, 86, 0.05, 0, 14);

    cue('s10');
    divider(A, 256);
    const calc = A.grab(() => calculator(A, -340, 278, 114, 138));
    float(calc, 4, 92);
    const v600 = A.grab(() => sayC(A, T.d7, 100, 332, RED));
    pulse(v600, boxOf(v600).c, 84, 0.05, 0, 14);
    sayC(A, T.d8, 100, 392, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -330, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, RED, 6);
    const w = A.grab(() => warnSign(A, 0, -182, 0.56));
    shake(w, boxOf(w).c, 4, 64, 14);

    cue('s12');
    trapCard(A, -395, -72, 790, 144, '#FDE8E8');
    const lk = A.grab(() => padlock(A, -305, 0, 0.44));
    shake(lk, boxOf(lk).c, 3, 76, 12);
    say(A, T.e2, -210, -12, RED);
    say(A, T.e3, -210, 44, NAVY);

    cue('s13');
    trapCard(A, -395, 94, 790, 144, '#FFF3CD');
    const clk = A.grab(() => alarmClock(A, -305, 166, 48));
    shake(clk, boxOf(clk).c, 3, 62, 14);
    say(A, T.e4, -210, 154, RED);
    say(A, T.e5, -210, 210, NAVY);

    cue('s14');
    trapCard(A, -395, 260, 790, 142, '#E8F5E9');
    const ky = A.grab(() => keyProp(A, -305, 331, 0.42, -20));
    float(ky, 4, 90);
    say(A, T.e6, -210, 320, GREEN);
    say(A, T.e7, -210, 376, NAVY);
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
