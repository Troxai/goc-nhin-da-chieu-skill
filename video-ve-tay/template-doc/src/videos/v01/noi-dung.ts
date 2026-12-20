// 01 · 5 điều kiện để sổ đỏ được sang tên (Luật Đất đai 2024, Điều 45)
import { Art, Txt } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { MAN, NAVY, RED, T as TC, WOMAN, alarmClock, angry, calendar, crossX, magnifier, parcelMap, person, redBook, sayC, stampMark, underline } from '../../parts';
import { docSheet, gavel, padlock } from '../../parts2';
import { boxOf, float, hop, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -310);
    const book = A.grab(() => redBook(A, -250, -230, 0.72));
    const q = A.grab(() => sayC(A, TC.q, 250, 40, RED));
    float(book, 6, 90);
    hop(q, null, 14, 70);
    cue('s02');
    const five = A.grab(() => title(A, T.a2, 0, 285, 'red'));
    underline(A, -T.a2.width / 2, T.a2.width / 2, 318, RED, 6);
    pulse(five, boxOf(five).c, 90, 0.06, 0, 16);
    cue('s03');
    sayC(A, T.a3, 0, 410, NAVY);
  },
  B: (A: Art, cue: Cue) => {
    cue('s04');
    point(A, 1, T.b1, 0, -330);
    const book = A.grab(() => redBook(A, -290, -200, 0.6));
    sayC(A, T.b2, -230, 170, NAVY);
    float(book, 6, 96);
    cue('s05');
    docSheet(A, 90, -220, 250, 320, { title: T.b3, lines: 4, sign: true });
    const x = A.grab(() => crossX(A, [215, -60], 130, 26));
    sayC(A, T.b4, 0, 335, RED);
    pulse(x, boxOf(x).c, 80, 0.08, 0, 14);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    point(A, 2, T.c1, 0, -330);
    parcelMap(A, 0, -120, 330, 220, -4);
    person(A, -300, 190, MAN, 0.75);
    person(A, 300, 190, WOMAN, 0.75);
    cue('s07');
    const a1 = A.grab(() => angry(A, -215, -10, 0.6));
    const a2 = A.grab(() => angry(A, 385, -10, 0.6));
    pulse(a1, boxOf(a1).c, 50, 0.15, 0, 12);
    pulse(a2, boxOf(a2).c, 50, 0.15, 25, 12);
    sayC(A, T.c2, -40, 340, NAVY);
    magnifier(A, 330, 300, 0.42);
  },
  D: (A: Art, cue: Cue) => {
    cue('s08');
    point(A, 3, T.d1, -215, -330);
    redBook(A, -330, -210, 0.5);
    const lock = padlock(A, -150, -20, 0.75);
    cue('s09');
    point(A, 4, T.d2, 215, -330);
    const g = gavel(A, 230, -100, 0.8);
    shake(g, boxOf(g).c, 4, 70, 14);
    shake(lock, boxOf(lock).c, 3, 90, 16);
    cue('s10');
    sayC(A, T.d3, 0, 340, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    point(A, 5, T.e1, 0, -330);
    calendar(A, -380, -235, 230, 250);
    const clock = A.grab(() => alarmClock(A, 230, -110, 95));
    shake(clock, boxOf(clock).c, 3, 60, 14);
    cue('s12');
    const st = A.grab(() => stampMark(A, 0, 150, 85, T.e2));
    sayC(A, T.e3, 0, 345, RED);
    pulse(st, boxOf(st).c, 90, 0.07, 0, 16);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 'k1', 'k2'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  loiKet: { cau: 'k2' },
  paper: paperFor(CELL),
};
