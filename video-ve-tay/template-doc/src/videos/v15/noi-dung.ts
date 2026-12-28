// 15 · Bạc sập 66%, mất đứt 82 triệu/kg — bẫy mua bạc thay vàng tại Việt Nam!
import { Art, SHADOW, Txt, box, lin } from '../../art';
import { ctaCell, point, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, sayC, shield, underline } from '../../parts';
import { calculator, padlock, warnSign } from '../../parts2';
import { Pt, move, rectPts, roundRect } from '../../wb/geom';
import { boxOf, float, pulse, shake } from '../../wb/loops';
import textJson from './text.json';

const T = textJson as unknown as Record<string, Txt>;
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const CELL = grid(ORDER);

/** Shiny silver ingot bar in oblique view. */
const silverBar = (A: Art, x: number, y: number, w: number, h: number, label?: Txt) =>
  A.grab(() => {
    A.tl.group();
    const b = box([x, y], w, h, [28, -22]);
    A.outlines([b.front, b.top, b.side], { w: 5, sharp: true, layer: 5 });
    const f = A.fill(b.front, lin('#F3F6FA', '#94A3B8', 75), { layer: 1 });
    A.fill(b.top, lin('#FFFFFF', '#CBD5E1', 60), { layer: 1.1, with: f });
    A.fill(b.side, lin('#94A3B8', '#475569', 90), { layer: 1, with: f });
    A.soft(x + w * 0.55, y + 6, w * 0.65, 14, 0.3);
    if (label) {
      A.text(label, x + w / 2 - label.width / 2, y - h / 2 + label.cap / 2, { paint: NAVY, dur: 6 });
    }
  });

/** Plunging red line chart card. */
const chartDown = (A: Art, x: number, y: number, w: number, h: number) =>
  A.grab(() => {
    A.tl.group();
    const card = roundRect(x, y, w, h, 18);
    A.outlines([card], { w: 5, wobble: 0.8, layer: 5 });
    const f = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 9, 11), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.line(
      [
        [x + 30, y + 24],
        [x + 30, y + h - 30],
        [x + w - 24, y + h - 30],
      ],
      { w: 4, color: '#6B7280', layer: 4, sharp: true },
    );
    const pts: Pt[] = [
      [x + 54, y + 52],
      [x + w * 0.36, y + h * 0.38],
      [x + w * 0.52, y + h * 0.32],
      [x + w * 0.72, y + h * 0.66],
      [x + w - 52, y + h - 54],
    ];
    A.line(pts, { w: 9, color: RED, layer: 6, sharp: true, wobble: 0.6 });
    const t = pts[pts.length - 1];
    A.fill(
      [
        [t[0] + 18, t[1] + 22],
        [t[0] - 28, t[1] + 10],
        [t[0] + 8, t[1] - 24],
      ],
      RED,
      { layer: 6, dur: 3 },
    );
  });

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

/** Solid comparison bar (vertical or horizontal) with sketchy ink outline. */
const vBar = (A: Art, x: number, y: number, w: number, h: number, paint: ReturnType<typeof lin>) =>
  A.grab(() => {
    A.tl.group();
    const r = rectPts(x, y, w, h);
    const f = A.fill(r, paint, { layer: 1 });
    A.fill(move(r, 7, 8), SHADOW, { layer: 0, opacity: 0.16, with: f });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.6, layer: 5 });
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    const sBar = silverBar(A, -350, 25, 295, 130, T.a2);
    const ch = chartDown(A, 35, -185, 345, 250);
    float(sBar, 5, 92);
    pulse(ch, boxOf(ch).c, 85, 0.04, 0, 14);
    sayC(A, T.a3, 0, 140, NAVY);
    cue('s02');
    sayC(A, T.a4, 0, 235, NAVY);
    const pct = A.grab(() => {
      title(A, T.a5, 0, 350, 'red');
      underline(A, -T.a5.width / 2, T.a5.width / 2, 384, RED, 6);
    });
    pulse(pct, boxOf(pct).c, 88, 0.06, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335);
    A.line(
      [
        [-360, 45],
        [45, 45],
      ],
      { w: 5, color: NAVY, layer: 4, sharp: true },
    );
    const tall = vBar(A, -325, -205, 135, 250, lin('#E2E8F0', '#94A3B8', 90));
    sayC(A, T.b2, -257, -220, NAVY);
    const low = vBar(A, -125, -39, 135, 84, lin('#EF5350', '#B71C1C', 90));
    sayC(A, T.b3, -57, -54, RED);
    float(tall, 3, 94);
    pulse(low, boxOf(low).c, 84, 0.04, 0, 14);
    const dropTag = pill(A, 235, -135, 275, 86, RED, T.b4, '#FFFFFF', '#7F1D1D');
    pulse(dropTag, boxOf(dropTag).c, 78, 0.06, 0, 14);
    sayC(A, T.b5, 235, -25, RED);
    cue('s04');
    sayC(A, T.b6, 0, 135, RED);
    underline(A, -T.b6.width / 2, T.b6.width / 2, 160, RED, 4);
    cue('s05');
    const card = roundRect(-385, 200, 770, 185, 22);
    A.outlines([card], { w: 4.5, color: NAVY, wobble: 0.6, layer: 4 });
    const cf = A.fill(card, '#FFF8E1', { layer: 1 });
    A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.14, with: cf });
    sayC(A, T.b7, 0, 278, NAVY);
    sayC(A, T.b8, 0, 352, RED);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335, 'red');
    A.line(
      [
        [-355, -238],
        [335, -238],
      ],
      { w: 5, color: NAVY, layer: 4, sharp: true },
    );
    const gBar = vBar(A, -295, -238, 175, 130, lin('#FFE082', '#D49A14', 90));
    sayC(A, T.c2, -207, -56, NAVY);
    const sBar = vBar(A, 75, -238, 175, 260, lin('#EF5350', '#B71C1C', 90));
    sayC(A, T.c3, 162, 74, RED);
    float(gBar, 3, 96);
    pulse(sBar, boxOf(sBar).c, 84, 0.04, 0, 14);
    cue('s07');
    sayC(A, T.c4, 0, 152, NAVY);
    const pFed = pill(A, -185, 218, 290, 72, '#FEE2E2', T.c5, RED, RED);
    const pUsd = pill(A, 185, 218, 290, 72, '#E0E7FF', T.c6, NAVY, NAVY);
    shake(pFed, boxOf(pFed).c, 2, 72, 12);
    float(pUsd, 3, 90);
    cue('s08');
    sayC(A, T.c7, 0, 312, NAVY);
    sayC(A, T.c8, 0, 380, RED);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'red');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, RED, 6);
    sayC(A, T.d2, 0, -230, NAVY);
    cue('s10');
    A.badge(-345, -138, 38, GT.d1);
    sayC(A, T.d3, 25, -118, NAVY);
    const bTg = vBar(A, -365, -62, 415, 58, lin('#CBD5E1', '#64748B', 0));
    A.text(T.d4, -340, -18, { paint: '#FFFFFF', dur: 5 });
    const bVn = vBar(A, -365, 16, 540, 58, lin('#EF5350', '#B71C1C', 0));
    A.text(T.d5, -340, 60, { paint: '#FFFFFF', dur: 5 });
    const plus = pill(A, 288, 45, 175, 68, '#FEF3C7', T.d6, RED, RED);
    pulse(plus, boxOf(plus).c, 80, 0.06, 0, 14);
    sayC(A, T.d7, 0, 134, NAVY);
    void bTg;
    void bVn;
    cue('s11');
    A.badge(-345, 222, 38, GT.d2);
    sayC(A, T.d8, 25, 240, RED);
    const lk = padlock(A, -280, 330, 0.44);
    shake(lk, boxOf(lk).c, 3, 68, 12);
    sayC(A, T.d9, 70, 342, NAVY);
  },
  E: (A: Art, cue: Cue) => {
    cue('s12');
    point(A, 3, T.e1, 0, -335, 'red');
    const w = warnSign(A, -255, -155, 0.58);
    shake(w, boxOf(w).c, 3.5, 65, 14);
    sayC(A, T.e2, 95, -135, NAVY);
    cue('s13');
    const card = roundRect(-375, -45, 750, 220, 24);
    A.outlines([card], { w: 5, color: NAVY, wobble: 0.6, layer: 4 });
    const cf = A.fill(card, '#FFFFFF', { layer: 1 });
    A.fill(move(card, 8, 10), SHADOW, { layer: 0, opacity: 0.16, with: cf });
    calculator(A, -340, -15, 112, 156);
    sayC(A, T.e3, 80, 38, NAVY);
    const need = A.grab(() => {
      title(A, T.e4, 80, 132, 'red');
      underline(A, 80 - T.e4.width / 2, 80 + T.e4.width / 2, 160, RED, 5);
    });
    pulse(need, boxOf(need).c, 84, 0.05, 0, 16);
    cue('s14');
    const sh = A.grab(() => shield(A, -265, 295, 92, 108));
    pulse(sh, boxOf(sh).c, 86, 0.06, 0, 14);
    sayC(A, T.e5, 65, 272, RED);
    sayC(A, T.e6, 65, 348, GREEN);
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
