// 12 · 1 tỷ cuối năm: Gửi tiết kiệm VND 7% hay ôm USD 0%? — Góc nhìn đa chiều (Tuyến 3: So sánh A vs B)
import { Art, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, at, bank, cash, sayC, shield, underline } from '../../parts';
import { bar, calculator, chartUp, warnSign } from '../../parts2';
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
      [x + 54, y + 52],
      [x + w * 0.34, y + 76],
      [x + w * 0.52, y + 112],
      [x + w * 0.7, y + 96],
      [x + w - 52, y + h - 46],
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
    title(A, T.a1, 0, -335, 'navy');
    chartUp(A, -365, -262, 330, 198, GREEN);
    sayC(A, T.a_dxy, -200, -10, GREEN);
    sayC(A, T.a_dxy2, -200, 34, NAVY);

    chartDown(A, 35, -262, 330, 198);
    sayC(A, T.a_vn, 200, -10, RED);
    sayC(A, T.a_vn2, 200, 34, RED);

    cue('s02');
    panel(A, -370, 78, 740, 146, '#FFFDF7', NAVY);
    sayC(A, T.a_gia, 0, 134, NAVY);
    sayC(A, T.a_low, 0, 194, RED);

    cue('s03');
    const punch = A.grab(() => title(A, T.a_q, 0, 318, 'red'));
    underline(A, -T.a_q.width / 2, T.a_q.width / 2, 346, RED, 5);
    pulse(punch, boxOf(punch).c, 84, 0.05, 0, 16);
  },

  B: (A: Art, cue: Cue) => {
    cue('s04');
    title(A, T.b1, 0, -342, 'navy');
    panel(A, -395, -276, 370, 536, '#F2FBF5', GREEN);
    sayC(A, T.b_vnd, -210, -214, GREEN);
    const bk = A.grab(() => at(A, -210, 26, () => bank(A, 0, 0, 190, T.b_vnd_bk), 0.68));
    float(bk, 4, 92);
    const r1 = A.grab(() => title(A, T.b_vnd_r, -210, 114, 'green'));
    pulse(r1, boxOf(r1).c, 86, 0.04, 0, 14);
    sayC(A, T.b_vnd_v, -210, 178, GREEN);
    sayC(A, T.b_vnd_ok, -210, 232, NAVY);

    cue('s05');
    panel(A, 25, -276, 370, 536, '#FFF5F5', RED);
    sayC(A, T.b_usd, 210, -214, RED);
    const cs = A.grab(() => cash(A, [118, -28], 144, 72, [42, -30], T.b_usd_tag, 9));
    float(cs, 4, 96);
    sayC(A, T.b_usd_r, 210, 114, RED);
    sayC(A, T.b_usd_v, 210, 178, RED);
    sayC(A, T.b_usd_sp, 210, 232, NAVY);

    const punch = A.grab(() => title(A, T.b_gap, 0, 340, 'red'));
    underline(A, -T.b_gap.width / 2, T.b_gap.width / 2, 368, RED, 5);
    pulse(punch, boxOf(punch).c, 82, 0.05, 0, 16);
  },

  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -346, 'navy');
    calculator(A, -352, -284, 122, 168);
    sayC(A, T.c_sub1, 90, -234, NAVY);
    sayC(A, T.c_sub2, 90, -176, GREEN);
    sayC(A, T.c_sub3, 90, -126, NAVY);

    cue('s07');
    panel(A, -385, -88, 770, 130, '#FFF6F5', RED);
    sayC(A, T.c_buy, 0, -40, NAVY);
    const sell = A.grab(() => title(A, T.c_sell, 0, 18, 'red'));
    pulse(sell, boxOf(sell).c, 84, 0.04, 0, 14);

    cue('s08');
    A.line(
      [
        [-355, 302],
        [355, 302],
      ],
      { w: 5, color: '#6B7280', layer: 4, sharp: true },
    );
    vCol(A, -300, 302, 130, 82, '#93C5FD', '#2563EB');
    sayC(A, T.c_v1, -235, 204, NAVY);
    sayC(A, T.c_k1, -235, 340, NAVY);

    vCol(A, -65, 302, 130, 102, '#FCD34D', '#D97706');
    sayC(A, T.c_v2, 0, 184, NAVY);
    sayC(A, T.c_k2, 0, 340, NAVY);

    const b3 = vCol(A, 170, 302, 130, 166, '#FF8A65', '#D32F2F');
    pulse(b3, boxOf(b3).c, 86, 0.03, 0, 14);
    sayC(A, T.c_v3, 235, 120, RED);
    sayC(A, T.c_k3, 235, 340, RED);

    sayC(A, T.c_end, 0, 388, RED);
  },

  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -342, 'green');
    sayC(A, T.d_fed, 0, -264, RED);
    sayC(A, T.d_sup, 0, -194, NAVY);

    sayC(A, T.d_l1, -360 + T.d_l1.width / 2, -126, NAVY);
    bar(A, -360, -106, 480, 40, 0.94, lin('#5CE09A', '#1E8A52', 0));
    sayC(A, T.d_v1, 255, -72, GREEN);

    sayC(A, T.d_l2, -360 + T.d_l2.width / 2, -10, NAVY);
    bar(A, -360, 10, 480, 40, 0.64, lin('#93C5FD', '#2563EB', 0));
    sayC(A, T.d_v2, 255, 44, NAVY);

    cue('s10');
    sayC(A, T.d_l3, -360 + T.d_l3.width / 2, 108, NAVY);
    bar(A, -360, 128, 480, 40, 0.56, lin('#6EE7B7', '#059669', 0));
    sayC(A, T.d_v3, 255, 162, GREEN);

    panel(A, -375, 220, 750, 128, '#F2FBF5', GREEN);
    const out = A.grab(() => title(A, T.d_out, 0, 276, 'green'));
    underline(A, -T.d_out.width / 2, T.d_out.width / 2, 294, GREEN, 4.5);
    pulse(out, boxOf(out).c, 84, 0.04, 0, 14);
    sayC(A, T.d_out2, 0, 330, NAVY);
  },

  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -342, 'red');
    sayC(A, T.e_sub, 0, -270, NAVY);

    cue('s12');
    panel(A, -390, -216, 780, 222, '#FFF5F5', RED);
    const w = warnSign(A, -280, -106, 0.52);
    shake(w, boxOf(w).c, 3, 66, 14);
    sayC(A, T.e_t1, 105, -144, RED);
    sayC(A, T.e_t1a, 105, -88, NAVY);
    sayC(A, T.e_t1b, 105, -36, RED);

    cue('s13');
    panel(A, -390, 40, 780, 224, '#FFFDF2', '#D97706');
    const sh = A.grab(() => shield(A, -280, 152, 126, 148));
    float(sh, 4, 92);
    sayC(A, T.e_t2, 105, 112, RED);
    sayC(A, T.e_t2a, 105, 168, NAVY);
    sayC(A, T.e_t2b, 105, 220, NAVY);

    const end = A.grab(() => title(A, T.e_end, 0, 338, 'red'));
    underline(A, -T.e_end.width / 2, T.e_end.width / 2, 366, RED, 5);
    pulse(end, boxOf(end).c, 84, 0.05, 0, 16);
  },

  F: (A: Art, cue: Cue) => {
    cue('s14');
    sayC(A, T.f1, 150, -354, NAVY);
    sayC(A, T.f2, 150, -298, GREEN);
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
