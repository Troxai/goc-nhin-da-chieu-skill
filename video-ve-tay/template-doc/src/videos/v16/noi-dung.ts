// 16 · Có 500 triệu cuối năm: trả bớt nợ nhà lãi 14% hay gửi tiết kiệm 8,4%?
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, cash, house, sayC, shield, underline } from '../../parts';
import { calculator, padlock, warnSign } from '../../parts2';
import { move, rectPts, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Filled rounded pill card with centred text. */
const pill = (A: Art, cx: number, cy: number, w: number, h: number, fill: string, txt: Txt, ink: string, border = NAVY) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(24, h / 2));
    A.outlines([r], { w: 4.5, color: border, wobble: 0.5, layer: 5 });
    const f = A.fill(r, fill, { layer: 1 });
    A.fill(move(r, 6, 8), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.text(txt, cx - txt.width / 2, cy + txt.cap / 2, { paint: ink, dur: 5 });
  });

/** Solid comparison bar with sketchy ink outline and drop shadow. */
const vBar = (A: Art, x: number, y: number, w: number, h: number, paint: ReturnType<typeof lin>) =>
  A.grab(() => {
    A.tl.group();
    const r = rectPts(x, y, w, h);
    const f = A.fill(r, paint, { layer: 1 });
    A.fill(move(r, 7, 8), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.6, layer: 5 });
  });

/** Clean bordered panel card with soft shadow. */
const panel = (A: Art, x: number, y: number, w: number, h: number, fill: string, border = NAVY, rad = 22) => {
  const card = roundRect(x, y, w, h, rad);
  A.outlines([card], { w: 4.5, color: border, wobble: 0.6, layer: 4 });
  const cf = A.fill(card, fill, { layer: 1 });
  A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.14, with: cf });
};

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    const bundle = A.grab(() => cash(A, [-355, 25], 245, 110, [26, -20], T.a2, 9));
    float(bundle, 5, 92);
    const saveTag = pill(A, 195, -35, 340, 128, '#FEF3C7', T.a3, NAVY, '#D97706');
    pulse(saveTag, boxOf(saveTag).c, 82, 0.04, 0, 14);
    sayC(A, T.a4, 195, 76, NAVY);
    cue('s02');
    sayC(A, T.a5, 0, 198, NAVY);
    sayC(A, T.a6, 0, 266, NAVY);
    const vs = pill(A, 0, 345, 510, 74, '#FEE2E2', T.a7, RED, RED);
    pulse(vs, boxOf(vs).c, 86, 0.05, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335);
    panel(A, -380, -245, 360, 440, '#FFFFFF', GREEN, 22);
    sayC(A, T.b2, -200, -188, GREEN);
    const pBig4 = pill(A, -200, -96, 304, 78, '#ECFDF5', T.b3, NAVY, GREEN);
    float(pBig4, 2.5, 92);
    sayC(A, T.b4, -200, -12, GREEN);
    cue('s04');
    const pCctg = pill(A, -200, 70, 304, 78, '#FEF3C7', T.b5, NAVY, '#D97706');
    pulse(pCctg, boxOf(pCctg).c, 80, 0.04, 0, 14);
    sayC(A, T.b6, -200, 152, NAVY);
    cue('s05');
    panel(A, 20, -245, 360, 440, '#FFFFFF', RED, 22);
    sayC(A, T.b7, 200, -188, RED);
    const hProp = A.grab(() => house(A, 118, 22, 0.36));
    float(hProp, 3, 94);
    const pLoan = pill(A, 200, 88, 304, 80, '#FEE2E2', T.b8, RED, RED);
    shake(pLoan, boxOf(pLoan).c, 2.5, 70, 12);
    sayC(A, T.b9, 200, 162, NAVY);
    panel(A, -380, 232, 760, 150, '#FFF8E1', NAVY, 22);
    sayC(A, T.b10, 0, 294, RED);
    sayC(A, T.b11, 0, 354, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335);
    A.line(
      [
        [-365, 22],
        [365, 22],
      ],
      { w: 5, color: NAVY, layer: 4, sharp: true },
    );
    const b1 = vBar(A, -325, -80, 148, 102, lin('#CBD5E1', '#64748B', 90));
    sayC(A, T.c2, -251, -96, NAVY);
    sayC(A, T.c3, -251, 62, NAVY);
    const b2 = vBar(A, -74, -104, 148, 126, lin('#6EE7B7', '#059669', 90));
    sayC(A, T.c4, 0, -120, GREEN);
    sayC(A, T.c5, 0, 62, GREEN);
    const b3 = vBar(A, 177, -188, 148, 210, lin('#EF5350', '#B71C1C', 90));
    sayC(A, T.c6, 251, -204, RED);
    sayC(A, T.c7, 251, 62, RED);
    float(b1, 2, 96);
    float(b2, 2.5, 92);
    pulse(b3, boxOf(b3).c, 84, 0.04, 0, 14);
    cue('s07');
    const loss1 = pill(A, -195, 138, 350, 82, '#FEE2E2', T.c8, RED, RED);
    const loss2 = pill(A, 195, 138, 350, 82, '#FEE2E2', T.c9, RED, '#7F1D1D');
    shake(loss1, boxOf(loss1).c, 2, 72, 12);
    shake(loss2, boxOf(loss2).c, 2.5, 68, 12);
    cue('s08');
    panel(A, -385, 214, 770, 168, '#ECFDF5', GREEN, 24);
    calculator(A, -352, 238, 86, 120);
    sayC(A, T.c10, 48, 276, NAVY);
    sayC(A, T.c11, 48, 342, GREEN);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    sayC(A, T.d2, 0, -230, NAVY);
    cue('s10');
    A.badge(-338, -118, 36, GT.d1);
    sayC(A, T.d3, 36, -102, RED);
    const lk = padlock(A, -262, 18, 0.48);
    shake(lk, boxOf(lk).c, 3, 68, 12);
    sayC(A, T.d4, 96, -12, NAVY);
    sayC(A, T.d5, 96, 56, RED);
    cue('s11');
    const w = warnSign(A, -262, 242, 0.56);
    shake(w, boxOf(w).c, 3.5, 64, 14);
    panel(A, -148, 142, 530, 206, '#FEE2E2', RED, 24);
    sayC(A, T.d6, 117, 204, NAVY);
    const hot = A.grab(() => {
      sayC(A, T.d7, 117, 268, RED);
      underline(A, 117 - T.d7.width / 2, 117 + T.d7.width / 2, 286, RED, 5);
    });
    pulse(hot, boxOf(hot).c, 82, 0.05, 0, 14);
    sayC(A, T.d8, 117, 324, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    A.badge(-338, -332, 36, GT.d2);
    sayC(A, T.e1, 32, -314, RED);
    panel(A, -385, -248, 770, 134, '#FEF3C7', '#D97706', 22);
    sayC(A, T.e2, 0, -196, NAVY);
    sayC(A, T.e3, 0, -140, RED);
    cue('s13');
    sayC(A, T.e4, 0, -52, NAVY);
    panel(A, -382, -2, 272, 160, '#ECFDF5', GREEN, 22);
    sayC(A, T.e5, -246, 54, GREEN);
    sayC(A, T.e6, -246, 102, NAVY);
    sayC(A, T.e7, -246, 138, GREEN);
    cue('s14');
    panel(A, -84, -2, 466, 160, '#FEE2E2', RED, 22);
    sayC(A, T.e8, 149, 54, RED);
    sayC(A, T.e9, 149, 102, NAVY);
    sayC(A, T.e10, 149, 138, RED);
    const sh = A.grab(() => shield(A, -264, 276, 98, 116));
    pulse(sh, boxOf(sh).c, 86, 0.06, 0, 14);
    sayC(A, T.e11, 74, 258, GREEN);
    sayC(A, T.e12, 74, 326, NAVY);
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
