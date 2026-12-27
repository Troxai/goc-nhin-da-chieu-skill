// 13 · Tồn kho 670 nghìn tỷ, giảm 30% vẫn ế — 4 chốt chặn mua BĐS 2027 (Tuyến 4: Checklist / Quy luật)
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, house, redBook, sayC, underline } from '../../parts';
import { bar, chartUp, gavel, padlock, tower, warnSign } from '../../parts2';
import { Pt, move, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Hand-drawn falling chart card: box (x, y, w, h). */
const chartDown = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.fill(move(card, 7, 9), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(card, '#FFFFFF', { layer: 1 });
    A.outlines([card], { w: 5, wobble: 0.5, layer: 5 });
    A.line(
      [
        [x + 30, y + 22],
        [x + 30, y + h - 26],
        [x + w - 24, y + h - 26],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 54, y + 50],
      [x + w * 0.34, y + 74],
      [x + w * 0.52, y + 114],
      [x + w * 0.7, y + 96],
      [x + w - 52, y + h - 44],
    ];
    A.line(pts, { w: 8.5, color: RED, layer: 6, sharp: true, wobble: 0.5 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 16, t[1] + 9],
        [t[0] - 22, t[1] + 14],
        [t[0] - 2, t[1] - 22],
      ],
      RED,
      { layer: 6, dur: 3 },
    );
  });

/** Clean white/tinted rounded panel with sketchy outline and drop shadow. */
const panel = (A: Art, x: number, y: number, w: number, h: number, fillHex: string, borderHex = '#1D3557', r = 18) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, r);
    A.fill(move(card, 7, 9), '#3b2a1c', { layer: 0, opacity: 0.14 });
    A.fill(card, fillHex, { layer: 1 });
    A.outlines([card], { w: 5, color: borderHex, wobble: 0.5, layer: 5 });
  });

/** Vertical bar resting on baseline yBase. */
const vCol = (A: Art, x: number, yBase: number, w: number, h: number, c0: string, c1: string) =>
  A.grab(() => {
    A.tl.group();
    const r = roundRect(x, yBase - h, w, h, 8);
    A.fill(move(r, 6, 6), '#3b2a1c', { layer: 0, opacity: 0.16 });
    A.fill(r, lin(c0, c1, 90), { layer: 2 });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.4, layer: 5 });
  });

const draw: Record<string, (A: Art, cue: Cue) => void> = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -345, 'navy');
    chartDown(A, -372, -272, 342, 198);
    sayC(A, T.a_down, -201, -20, RED);
    sayC(A, T.a_down2, -201, 24, NAVY);

    chartUp(A, 30, -272, 342, 198, RED);
    sayC(A, T.a_up, 201, -20, RED);
    sayC(A, T.a_up2, 201, 24, NAVY);

    cue('s02');
    panel(A, -380, 68, 760, 152, '#FFFDF7', NAVY);
    sayC(A, T.a_inv, 0, 130, NAVY);
    sayC(A, T.a_val, 0, 192, RED);

    cue('s03');
    sayC(A, T.a_price, 0, 282, NAVY);
    const punch = A.grab(() => title(A, T.a_q, 0, 354, 'red'));
    underline(A, -T.a_q.width / 2, T.a_q.width / 2, 380, RED, 5);
    pulse(punch, boxOf(punch).c, 84, 0.05, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s04');
    title(A, T.b1, 0, -345, 'navy');
    panel(A, -380, -278, 760, 250, '#FFFDF7', NAVY);
    sayC(A, T.b_cred, 0, -220, NAVY);

    sayC(A, T.b_l1, -345 + T.b_l1.width / 2, -162, NAVY);
    bar(A, -345, -148, 460, 38, 0.96, lin('#FF8A65', '#D32F2F', 0));
    sayC(A, T.b_v1, 240, -116, RED);

    sayC(A, T.b_l2, -345 + T.b_l2.width / 2, -84, NAVY);
    bar(A, -345, -70, 460, 38, 0.09, lin('#6EE7B7', '#1E8A52', 0));
    sayC(A, T.b_v2, 240, -38, GREEN);

    cue('s05');
    panel(A, -380, 0, 760, 286, '#FFF5F5', RED);
    const tw = tower(A, -272, 252, 126, 192, 7, false);
    float(tw, 3, 98);
    sayC(A, T.b_dn, 108, 66, NAVY);
    const debt = A.grab(() => title(A, T.b_debt, 108, 134, 'red'));
    pulse(debt, boxOf(debt).c, 84, 0.04, 0, 14);
    sayC(A, T.b_int, 108, 194, RED);
    sayC(A, T.b_liq, 108, 252, NAVY);

    const end = A.grab(() => title(A, T.b_end, 0, 348, 'navy'));
    underline(A, -T.b_end.width / 2, T.b_end.width / 2, 376, RED, 5);
    pulse(end, boxOf(end).c, 86, 0.04, 0, 14);
  },

  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -345, 'navy');
    sayC(A, T.c_sub, 0, -280, RED);

    cue('s07');
    panel(A, -385, -242, 770, 264, '#F2FBF5', GREEN);
    A.badge(-315, -184, 38, T.num1);
    const rb = A.grab(() => redBook(A, -338, -118, 0.27));
    float(rb, 3, 92);
    title(A, T.c_t1, 88, -168, 'green');
    sayC(A, T.c_t1a, 88, -104, NAVY);
    sayC(A, T.c_t1b, 88, -50, RED);
    sayC(A, T.c_t1c, 88, -2, NAVY);

    cue('s08');
    panel(A, -385, 50, 770, 266, '#FFF9EE', '#D97706');
    A.badge(-315, 110, 38, T.num2);
    const gv = gavel(A, -290, 224, 0.44, -22);
    float(gv, 3, 96);
    title(A, T.c_t2, 88, 126, 'red');
    sayC(A, T.c_t2a, 88, 190, RED);
    sayC(A, T.c_t2b, 88, 240, NAVY);
    sayC(A, T.c_t2c, 88, 286, NAVY);

    sayC(A, T.c_end, 0, 368, NAVY);
  },

  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -345, 'navy');
    panel(A, -385, -280, 770, 336, '#FFF5F5', RED);
    A.badge(-315, -220, 38, T.num3);
    title(A, T.d_t3, 55, -206, 'red');
    sayC(A, T.d_ex, 0, -148, NAVY);

    A.line(
      [
        [-330, -2],
        [330, -2],
      ],
      { w: 5, color: '#6B7280', layer: 4, sharp: true },
    );
    sayC(A, T.d_b1l, -185, -84, GREEN);
    vCol(A, -245, -2, 120, 68, '#6EE7B7', '#1E8A52');
    sayC(A, T.d_b1v, -185, 34, GREEN);

    sayC(A, T.d_jmp, 0, -40, RED);

    sayC(A, T.d_b2l, 185, -116, RED);
    const bar2 = vCol(A, 125, -2, 120, 102, '#FF8A65', '#D32F2F');
    pulse(bar2, boxOf(bar2).c, 86, 0.03, 0, 14);
    sayC(A, T.d_b2v, 185, 34, RED);

    cue('s10');
    panel(A, -385, 86, 770, 240, '#F2FBF5', GREEN);
    A.badge(-315, 146, 38, T.num4);
    const hs = A.grab(() => house(A, -335, 304, 0.22));
    float(hs, 3, 94);
    title(A, T.d_t4, 88, 162, 'green');
    sayC(A, T.d_t4a, 88, 224, NAVY);
    sayC(A, T.d_t4b, 88, 272, GREEN);
    sayC(A, T.d_t4c, 88, 310, RED);

    sayC(A, T.d_end, 0, 368, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -345, 'red');
    sayC(A, T.e_sub, 0, -274, NAVY);

    cue('s12');
    panel(A, -385, -220, 770, 232, '#FFF5F5', RED);
    const w = warnSign(A, -280, -104, 0.5);
    shake(w, boxOf(w).c, 3, 66, 14);
    sayC(A, T.e_t1, 98, -148, RED);
    sayC(A, T.e_t1a, 98, -90, NAVY);
    sayC(A, T.e_t1b, 98, -32, RED);

    cue('s13');
    panel(A, -385, 44, 770, 232, '#FFFDF2', '#D97706');
    const pk = padlock(A, -280, 162, 0.62);
    float(pk, 4, 92);
    sayC(A, T.e_t2, 98, 114, RED);
    sayC(A, T.e_t2a, 98, 172, NAVY);
    sayC(A, T.e_t2b, 98, 230, RED);

    const end = A.grab(() => title(A, T.e_end, 0, 344, 'red'));
    underline(A, -T.e_end.width / 2, T.e_end.width / 2, 372, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  F: (A: Art, cue: Cue) => {
    cue('s14');
    sayC(A, T.f1, 150, -356, NAVY);
    sayC(A, T.f2, 150, -302, GREEN);
    ctaCell(A, cue, 's14', 's15');
  },
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's15' },
};
