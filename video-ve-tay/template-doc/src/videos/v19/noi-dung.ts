// 19 · Tặng 4,1 tỷ + 500 triệu: Bẫy "nhà 0 đồng" cuối năm 2026! — Góc nhìn đa chiều (Tuyến 2 · Cảnh báo bẫy)
import { Art, SHADOW, Txt, lin } from '../../art';
import { ctaCell, title } from '../../doc/kit';
import { grid, paperFor } from '../../doc/types';
import { BoardSpec, Cue } from '../../plan';
import { GREEN, NAVY, RED, T as GT, alarmClock, at, bank, house, redBook, sayC, underline } from '../../parts';
import { calculator, tower } from '../../parts2';
import { Pt, move, rectPts, roundRect } from '../../wb/geom';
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

/** Clean bordered panel card with soft shadow. */
const panel = (A: Art, x: number, y: number, w: number, h: number, fill: string, border = NAVY, rad = 22) => {
  const card = roundRect(x, y, w, h, rad);
  A.outlines([card], { w: 4.5, color: border, wobble: 0.6, layer: 4 });
  const cf = A.fill(card, fill, { layer: 1 });
  A.fill(move(card, 7, 9), SHADOW, { layer: 0, opacity: 0.14, with: cf });
};

/** Horizontal comparison bar with sketchy ink outline and drop shadow. */
const hBar = (A: Art, x: number, y: number, w: number, h: number, paint: ReturnType<typeof lin>) =>
  A.grab(() => {
    A.tl.group();
    const r = rectPts(x, y, w, h);
    const f = A.fill(r, paint, { layer: 1 });
    A.fill(move(r, 6, 7), SHADOW, { layer: 0, opacity: 0.15, with: f });
    A.outlines([r], { w: 4.5, sharp: true, wobble: 0.5, layer: 5 });
  });

/** Sketchy right-pointing arrow between x0 and x1 at height y. */
const flowArrow = (A: Art, x0: number, x1: number, y: number, color = NAVY) =>
  A.grab(() => {
    A.tl.group();
    A.line(
      [
        [x0, y],
        [x1, y],
      ],
      { w: 7, color, layer: 5 },
    );
    A.line(
      [
        [x1 - 18, y - 14],
        [x1, y],
        [x1 - 18, y + 14],
      ],
      { w: 7, color, layer: 5 },
    );
  });

const draw: BoardSpec['draw'] = {
  A: (A: Art, cue: Cue) => {
    cue('s01');
    title(A, T.a1, 0, -335, 'red');
    underline(A, -T.a1.width / 2, T.a1.width / 2, -298, RED, 6);
    // Left: Free 4.1 ty + 500tr cash card + house
    panel(A, -385, -262, 344, 340, '#ECFDF5', GREEN, 22);
    const leftPill = pill(A, -213, -198, 310, 74, '#FFFFFF', T.a2, GREEN, GREEN);
    sayC(A, T.a3, -213, -120, NAVY);
    const hLeft = A.grab(() => house(A, -268, 56, 0.25));
    float(leftPill, 3, 92);
    float(hLeft, 4, 88);
    // Center question mark
    sayC(A, T.a6, 0, -96, RED);
    // Right: Carry 9.5 ty debt card + bank
    panel(A, 41, -262, 344, 340, '#FEE2E2', RED, 22);
    const rightPill = pill(A, 213, -198, 310, 74, '#FFFFFF', T.a4, RED, RED);
    sayC(A, T.a5, 213, -120, RED);
    const bRight = A.grab(() => at(A, 213, 56, () => bank(A, 0, 0, 260), 0.42));
    pulse(rightPill, boxOf(rightPill).c, 82, 0.045, 0, 14);
    shake(bRight, boxOf(bRight).c, 2.2, 70, 12);
    // Bottom paradox banner
    cue('s02');
    panel(A, -385, 116, 770, 256, '#FEF3C7', '#D97706', 24);
    sayC(A, T.a7, 0, 190, NAVY);
    sayC(A, T.a8, 0, 256, NAVY);
    const badge = pill(A, 0, 326, 480, 60, '#FEE2E2', T.a9, RED, RED);
    pulse(badge, boxOf(badge).c, 80, 0.04, 0, 16);
  },
  B: (A: Art, cue: Cue) => {
    cue('s03');
    title(A, T.b1, 0, -335, 'navy');
    underline(A, -T.b1.width / 2, T.b1.width / 2, -298, NAVY, 5);
    // Dan Phuong townhouse 13.6 ty bar split (30% equity / 70% loan)
    panel(A, -385, -262, 770, 174, '#FFFFFF', NAVY, 22);
    sayC(A, T.b2, 0, -218, NAVY);
    const eqBar = hBar(A, -350, -186, 210, 48, lin('#48A96D', '#1F6F3D', 0));
    const loanBar = hBar(A, -134, -186, 484, 48, lin('#EF5350', '#B71C1C', 0));
    float(eqBar, 2, 96);
    pulse(loanBar, boxOf(loanBar).c, 84, 0.03, 0, 14);
    sayC(A, T.b3, -245, -110, GREEN);
    sayC(A, T.b4, 108, -110, RED);
    // Transfer of burden: Seller vs Buyer
    cue('s04');
    panel(A, -385, -62, 344, 184, '#FEE2E2', RED, 22);
    sayC(A, T.b5, -213, -6, NAVY);
    const outPill = pill(A, -213, 62, 286, 62, '#FFFFFF', T.b6, RED, RED);
    shake(outPill, boxOf(outPill).c, 2.5, 68, 12);

    flowArrow(A, -34, 34, 30, RED);

    panel(A, 41, -62, 344, 184, '#FFF8E1', '#D97706', 22);
    sayC(A, T.b7, 213, -6, NAVY);
    const inPill = pill(A, 213, 62, 286, 62, '#FFFFFF', T.b8, RED, '#D97706');
    pulse(inPill, boxOf(inPill).c, 80, 0.04, 0, 14);
    // Gia Lam apartment 4.2 ty
    cue('s05');
    panel(A, -385, 148, 770, 224, '#F1F5F9', NAVY, 22);
    const tw = A.grab(() => tower(A, -278, 344, 108, 166, 6, true));
    float(tw, 3, 94);
    sayC(A, T.b9, 92, 208, NAVY);
    const cut = A.grab(() => {
      sayC(A, T.b10, 92, 268, RED);
      underline(A, 92 - T.b10.width / 2, 92 + T.b10.width / 2, 286, RED, 5);
    });
    pulse(cut, boxOf(cut).c, 84, 0.035, 0, 14);
    sayC(A, T.b11, 92, 330, NAVY);
  },
  C: (A: Art, cue: Cue) => {
    cue('s06');
    title(A, T.c1, 0, -335, 'red');
    underline(A, -T.c1.width / 2, T.c1.width / 2, -298, RED, 6);
    panel(A, -385, -262, 770, 154, '#FFFFFF', NAVY, 22);
    const calc = A.grab(() => calculator(A, -342, -250, 96, 130));
    shake(calc, boxOf(calc).c, 2.2, 72, 12);
    sayC(A, T.c2, 68, -206, RED);
    sayC(A, T.c3, 68, -148, NAVY);
    // Monthly interest hit: 95 - 119M vs 2-3% rental yield
    cue('s07');
    panel(A, -385, -80, 770, 196, '#FEE2E2', RED, 22);
    const hit = A.grab(() => {
      sayC(A, T.c4, 0, -14, RED);
      underline(A, -T.c4.width / 2, T.c4.width / 2, 4, RED, 5);
    });
    pulse(hit, boxOf(hit).c, 82, 0.045, 0, 14);
    sayC(A, T.c5, 0, 46, NAVY);
    sayC(A, T.c6, 0, 96, GREEN);
    // Real VnExpress 2 ty loan jump: 21M -> 31M (+44%)
    cue('s08');
    panel(A, -385, 144, 770, 228, '#FEF3C7', '#D97706', 22);
    sayC(A, T.c7, 0, 186, NAVY);
    const b1 = hBar(A, -350, 214, 210, 48, lin('#48A96D', '#1F6F3D', 0));
    sayC(A, T.c8, 154, 248, GREEN);
    const b2 = hBar(A, -350, 286, 304, 48, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.c9, 174, 320, RED);
    float(b1, 2, 96);
    pulse(b2, boxOf(b2).c, 82, 0.05, 0, 14);
  },
  D: (A: Art, cue: Cue) => {
    cue('s09');
    title(A, T.d1, 0, -335, 'navy');
    underline(A, -T.d1.width / 2, T.d1.width / 2, -298, NAVY, 5);
    panel(A, -385, -262, 770, 156, '#ECFDF5', NAVY, 22);
    const bk = A.grab(() => at(A, -278, -122, () => bank(A, 0, 0, 240), 0.40));
    float(bk, 3, 94);
    sayC(A, T.d2, 66, -198, RED);
    sayC(A, T.d3, 66, -140, NAVY);
    // Credit mismatch bars: +19.59% developers vs +1% homebuyers
    cue('s10');
    panel(A, -385, -76, 770, 252, '#FFFFFF', NAVY, 22);
    const bar1 = hBar(A, -350, -40, 420, 48, lin('#EF5350', '#B71C1C', 0));
    sayC(A, T.d4, 226, -4, RED);
    const bar2 = hBar(A, -350, 32, 34, 48, lin('#48A96D', '#1F6F3D', 0));
    sayC(A, T.d5, -158, 68, GREEN);
    pulse(bar1, boxOf(bar1).c, 84, 0.03, 0, 14);
    float(bar2, 2, 96);
    const midPill = pill(A, 0, 134, 680, 56, '#FEE2E2', T.d6, RED, RED);
    shake(midPill, boxOf(midPill).c, 2, 72, 12);
    // Apartment inventory surge >70,600 units (+300%)
    panel(A, -385, 206, 770, 166, '#FFF8E1', '#D97706', 22);
    const tw = A.grab(() => tower(A, -278, 348, 92, 118, 5, false));
    float(tw, 3, 92);
    sayC(A, T.d7, 72, 268, NAVY);
    sayC(A, T.d8, 72, 330, RED);
  },
  E: (A: Art, cue: Cue) => {
    cue('s11');
    title(A, T.e1, 0, -335, 'red');
    underline(A, -T.e1.width / 2, T.e1.width / 2, -298, RED, 6);
    A.badge(-332, -214, 34, GT.n1);
    sayC(A, T.e2, 32, -198, RED);
    cue('s12');
    panel(A, -385, -154, 770, 202, '#FEE2E2', RED, 22);
    const rb = A.grab(() => redBook(A, -342, -110, 0.28));
    shake(rb, boxOf(rb).c, 2.5, 68, 12);
    sayC(A, T.e3, 66, -104, NAVY);
    const hit = A.grab(() => {
      sayC(A, T.e4, 66, -42, RED);
      underline(A, 66 - T.e4.width / 2, 66 + T.e4.width / 2, -24, RED, 5);
    });
    pulse(hit, boxOf(hit).c, 82, 0.045, 0, 14);
    sayC(A, T.e5, 66, 20, NAVY);
    cue('s13');
    A.badge(-332, 98, 34, GT.n2);
    sayC(A, T.e6, 32, 114, RED);
    panel(A, -385, 166, 770, 206, '#FEF3C7', '#D97706', 22);
    const clk = A.grab(() => alarmClock(A, -278, 268, 52));
    shake(clk, boxOf(clk).c, 2.8, 64, 12);
    sayC(A, T.e7, 72, 218, NAVY);
    const squeeze = A.grab(() => {
      sayC(A, T.e8, 72, 280, RED);
      underline(A, 72 - T.e8.width / 2, 72 + T.e8.width / 2, 298, RED, 5);
    });
    pulse(squeeze, boxOf(squeeze).c, 82, 0.04, 0, 14);
    sayC(A, T.e9, 72, 342, NAVY);
  },
  F: (A: Art, cue: Cue) => ctaCell(A, cue, 's14', 's15'),
};

export const board: Omit<BoardSpec, 'voice'> = {
  cell: CELL,
  order: ORDER,
  draw,
  paper: paperFor(CELL),
  loiKet: { cau: 's15' },
};
