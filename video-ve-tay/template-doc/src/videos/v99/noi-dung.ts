import { Art } from '../../art';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import {
  MAN, T, WOMAN, alarmClock, balance, bank, calendar, cash, clipboard, fileStack, flyingBill, house, lawBook, magnifier,
  miniChecklist, office, parcelMap, person, phone, rectStamp, redBook, rings, shield, stampMark,
} from '../../parts';
import { bar, calculator, chartUp, coins, crane, docSheet, gavel, keyProp, noSign, padlock, pin, qrCode, tower, warnSign } from '../../parts2';

const ORDER = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const CELL = grid(ORDER, 3);
const frame = (A: Art) => A.line([[-480, -480], [480, -480], [480, 480], [-480, 480]], { closed: true, w: 3, color: '#9CA3AF', sharp: true });
const D: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => { cue('s01'); frame(A); redBook(A, -250, -250, 0.6); house(A, 80, -150, 0.55); person(A, -200, 400, MAN, 0.7); person(A, 150, 400, WOMAN, 0.7); },
  B: (A: Art, cue: Cue) => { cue('s02'); frame(A); bank(A, -200, -60, 230, T.gcn1); office(A, -10, 120, 300, 215, T.gcn1, T.gcn2); },
  C: (A: Art, cue: Cue) => { cue('s03'); frame(A); phone(A, -380, -380, 170, 300); cash(A, [-100, -250], 200, 70, [48, -32]); flyingBill(A, 250, -250, -14); magnifier(A, 200, 150, 0.6); },
  D: (A: Art, cue: Cue) => { cue('s04'); frame(A); calendar(A, -380, -380, 200, 220); clipboard(A, -100, -380, 300, 380); balance(A, -200, 400, 9); alarmClock(A, 250, 250, 90); },
  E: (A: Art, cue: Cue) => { cue('s05'); frame(A); lawBook(A, -380, -380, 190, 250, [[T.gcn1, 26]]); stampMark(A, 200, -250, 104, T.cong); rectStamp(A, 150, 100, -12, T.hd); miniChecklist(A, -380, 50, 290, 350); },
  F: (A: Art, cue: Cue) => { cue('s06'); frame(A); parcelMap(A, -100, -150, 330, 240, -4); rings(A, 250, -250); shield(A, 250, 200, 200, 240); fileStack(A, -250, 400, 200, 5); },
  G: (A: Art, cue: Cue) => { cue('s07'); frame(A); warnSign(A, -220, -230, 1); qrCode(A, 200, -230, 240); padlock(A, -220, 200, 1); keyProp(A, 200, 200, 1); },
  H: (A: Art, cue: Cue) => { cue('s08'); frame(A); tower(A, -230, 400, 220, 520); crane(A, 120, 400, 600, 260); coins(A, 300, 400, 4, 70); },
  I: (A: Art, cue: Cue) => { cue('s09'); frame(A); chartUp(A, -420, -420, 380, 300); gavel(A, 200, -230, 1); pin(A, -300, 120, 1); calculator(A, -80, 40, 200, 290); docSheet(A, 180, 30, 240, 320, { seal: true, sign: true }); bar(A, -420, 380, 840, 44, 0.3, '#E53935'); noSign(A, -300, 130, 110); },
};
export const board: Omit<BoardSpec, 'voice'> = { cell: CELL, order: ORDER, draw: D, loiKet: { cau: 's09' }, paper: paperFor(CELL) };
