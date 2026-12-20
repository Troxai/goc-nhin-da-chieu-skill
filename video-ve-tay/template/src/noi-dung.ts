import { Art, Txt, lin } from './art';
import { Action } from './wb/engine';
import { Pt } from './wb/geom';
import { boxOf, float, hop, loop, nudge, pulse, ramp, rock, shake, slide, tickWave } from './wb/loops';
import {
  DARK,
  GREEN,
  GREY,
  MAN,
  NAVY,
  RED,
  T,
  WOMAN,
  alarmClock,
  angry,
  balance,
  bank,
  bubble,
  calendar,
  cash,
  checkbox,
  clipboard,
  commentBox,
  crossX,
  dogEar,
  fileStack,
  flyingBill,
  hands,
  heading,
  house,
  lawBook,
  magnifier,
  miniBook,
  miniChecklist,
  notEqual,
  office,
  parcelMap,
  person,
  phone,
  photocopy,
  priceTag,
  rectStamp,
  redBook,
  rings,
  roofOver,
  say,
  sayC,
  sayRot,
  scrawl,
  sheet,
  shield,
  signature,
  speedLines,
  stampMark,
  stampTool,
  stamping,
  stepBox,
  sticky,
  tick,
  tornNote,
  underline,
} from './parts';

// What this video shows: the cells on the board, the order the camera visits them, the arrows between
// them, and what the hand draws in each cell while each sentence is read. Timing, camera and the
// pull-out at the end are worked out in plan.ts from this and from data/voice.json.
//
// One sheet of paper with nine 1920x1080 cells on it, visited in a snake:
//   A B C
//   H F D      (row two runs right to left)
//   I J K
// Every cell is drawn in its own coordinates (origin = cell centre, content within ±880 x ±470).
// Each sentence of the voice-over opens a group of drawings that starts when the sentence starts.

export type CellId = 'A' | 'B' | 'C' | 'D' | 'F' | 'H' | 'I' | 'J' | 'K';
export const CELL: Record<CellId, Pt> = {
  A: [1000, 600],
  B: [3050, 600],
  C: [5100, 600],
  D: [5100, 1800],
  F: [3050, 1800],
  H: [1000, 1800],
  I: [1000, 3000],
  J: [3050, 3000],
  K: [5100, 3000],
};
export const ORDER: CellId[] = ['A', 'B', 'C', 'D', 'F', 'H', 'I', 'J', 'K'];
/** Orange arrows drawn between two cells while the camera passes (world coords); missing = plain pan. */
export const LINK: Partial<Record<string, { from: Pt; to: Pt; bend: number }>> = {
  AB: { from: [1890, 565], to: [2170, 525], bend: -24 },
  BC: { from: [3940, 565], to: [4220, 525], bend: -24 },
  CD: { from: [5830, 1105], to: [5810, 1385], bend: 20 },
  DF: { from: [4210, 1850], to: [3930, 1810], bend: 24 },
  FH: { from: [2160, 1850], to: [1880, 1810], bend: 24 },
  HI: { from: [330, 2270], to: [350, 2540], bend: -20 },
  IJ: { from: [1890, 3045], to: [2170, 3005], bend: -24 },
};
/** Arrows the hand draws during a plain pan, where the pause between two cells is too short for a halfway stop. */
export const PAN_LINK: Partial<Record<string, { from: Pt; to: Pt; bend: number }>> = {
  JK: { from: [3940, 3045], to: [4220, 3005], bend: -24 },
};

/** Opens the group of drawings that goes with one sentence of script.json. */
export type Cue = (id: string) => void;
const NAVY_SH = { dx: 3, dy: 4, color: '#B8C2D2' };
const RED_SH = { dx: 3, dy: 4, color: '#F2B9AF' };
const DEEP_SH = { dx: 5, dy: 6, color: '#8A1C1C' };
const BROWN = '#B4531A';

// ------------------------------------------------------------------ A: the hook
const cellA = (A: Art, cue: Cue) => {
  cue('s01');
  sayC(A, T.a_coso, -590, -262, NAVY, { shadow: NAVY_SH });
  redBook(A, -730, -205, 0.85);
  const bill = flyingBill(A, -282, -12, -14);
  flyingBill(A, -115, -172, 10);
  bill.bob.acts.push(...A.grab(() => speedLines(A, [-355, 62], [0.6, -0.8], 3, 64)));
  sayC(A, T.a_vanmat, -365, 300, RED, { shadow: RED_SH });

  cue('s02');
  const doc = dogEar(110, -330, 650, 470, 46);
  sheet(A, doc.poly, doc.ear);
  const ticks: Action[][] = [];
  [T.a_l1, T.a_l2, T.a_l3].forEach((t, i) => {
    const by = -205 + i * 105;
    say(A, t, 228, by, DARK);
    ticks.push(A.grab(() => tick(A, 172, by - 18, 46)));
  });
  signature(A, 470, 92, 230);
  tickWave(ticks);

  cue('s03');
  const why = sayC(A, T.a_visao, 440, 362, RED, { shadow: DEEP_SH });
  rock([why], boxOf([why]).c, 3, 64);
};

// ------------------------------------------------------------------ B: how it goes wrong
const cellB = (A: Art, cue: Cue) => {
  cue('s04');
  priceTag(A, -620, -300, -12, T.b_gia);
  alarmClock(A, -255, -300, 74);
  const hurry = sayC(A, T.b_homnay, -450, -112, RED, { shadow: RED_SH });
  shake([hurry], boxOf([hurry]).c, 2.5, 90, 16);

  cue('s05');
  cash(A, [60, -170], 200, 70, [48, -32]);
  nudge(
    A.grab(() => A.arrow([350, -215], [470, -215], -10, { w: 6, color: DARK })),
    [350, -215],
    [470, -215],
    8,
    50,
  );
  pulse(
    A.grab(() => stampMark(A, 600, -220, 104, T.cong)),
    A.W([600, -220]),
    100,
    0.08,
    0,
    12,
  );
  sayC(A, T.b_tien, 184, -60, NAVY);
  sayC(A, T.b_ccsau, 600, -60, NAVY);
  hop([say(A, T.ex, 738, -150, RED)], null, 10, 60, 0, 14);

  cue('s06');
  const note = dogEar(-820, 40, 170, 210, 30);
  sheet(A, note.poly, note.ear);
  scrawl(A, -795, 100, [110, 120, 90, 115], 34, '#5A6B85', 5);
  pulse(
    A.grab(() => crossX(A, [-735, 145], 62, 18)),
    A.W([-735, 145]),
    80,
    0.12,
    0,
    12,
  );
  const xs = [-520, -320, -120];
  const colors: [string, string, string][] = [
    ['#8FD3A8', '#3F9D63', '#2B6E45'],
    ['#FFD58A', '#E39A2B', '#A8671A'],
    ['#9CC2F0', '#3F72B8', '#294E80'],
  ];
  const steps = [T.d1, T.d2, T.d3].map((t, i) => {
    const b = stepBox(A, xs[i], 70, 100, t, colors[i]);
    if (i < 2)
      A.arrow([xs[i] + 128, 122], [xs[i + 1] - 12, 122], 0, {
        w: 5,
        color: DARK,
      });
    return b;
  });
  const back = A.grab(() => A.arrow([-70, 205], [-470, 205], -32, { w: 6, color: RED }));
  say(A, T.b_thutu, 50, 150, NAVY);
  // the steps hop in their order, the red arrow keeps pointing the wrong way round
  const allSteps = steps.flatMap((b) => [...b.body, b.shadow]);
  steps.forEach((b, i) => hop(b.body, b.shadow, 16, 96, i * 10, 16, { after: allSteps }));
  nudge(back, [-70, 205], [-470, 205], 9, 56);

  cue('s07');
  const x0 = -(T.b_4.width + 30 + T.b_cho.width) / 2;
  const four = say(A, T.b_4, x0, 418, RED, { shadow: DEEP_SH });
  pulse([four], boxOf([four]).c, 90, 0.1, 0, 16);
  say(A, T.b_cho, x0 + T.b_4.width + 30, 418, NAVY, { shadow: NAVY_SH });
  underline(A, x0 + T.b_4.width + 34, x0 + T.b_4.width + 30 + T.b_cho.width, 442, RED, 7);
};

// ------------------------------------------------------------------ C: 1. looking at a photo of the book
const cellC = (A: Art, cue: Cue) => {
  cue('s08');
  heading(A, T.n1, T.c_h, -800, -392);
  phone(A, -820, -285, 170, 300, (sx, sy, sw, sh) => miniBook(A, sx + sw / 2 - 42, sy + sh / 2 - 56, 84, 112, -4));
  sayC(A, T.c_anh, -735, 70, NAVY);
  photocopy(A, -485, -130, 210, 270, 7);
  sayC(A, T.c_photo, -485, 70, NAVY);

  cue('s09');
  bank(A, -110, -5, 230, T.c_nh);
  sayC(A, T.c_thechap, -110, 70, RED);
  const b1 = A.grab(() => {
    bubble(A, 130, -290, 230, 112, [160, -130], 150, lin('#FFFFFF', '#FBE3DE', 90));
    angry(A, 205, -234, 34);
  });
  const b2 = A.grab(() => {
    bubble(A, 300, -160, 250, 112, [520, -10], 480, lin('#FFFFFF', '#E3ECF8', 90));
    angry(A, 375, -104, 34, NAVY);
  });
  // two sides arguing: each bubble swells in turn
  pulse(b1, A.W([160, -130]), 56, 0.08, 0, 14, { after: [...b1, ...b2] });
  pulse(b2, A.W([520, -10]), 56, 0.08, 28, 14, { after: [...b1, ...b2] });
  sayC(A, T.c_tranhchap, 400, 70, RED);

  cue('s10');
  office(A, -830, 455, 300, 215, T.c_vp1, T.c_vp2);
  float(
    A.grab(() => miniBook(A, -400, 285, 92, 122, -6, true)),
    7,
    70,
  );
  sayC(A, T.c_bangoc, -352, 455, NAVY);

  cue('s11');
  const lot = parcelMap(A, -50, 300, 330, 240, -4);
  // looking for the lot: the lens wanders over the map
  const lens = A.grab(() => magnifier(A, lot[0], lot[1], 0.55));
  loop({
    acts: lens,
    m: (t) => slide(16 * Math.sin((2 * Math.PI * t) / 84) * ramp(t), 9 * Math.sin((4 * Math.PI * t) / 84) * ramp(t)),
  });
  say(A, T.c_qh, 170, 228, NAVY);
  say(A, T.c_note, 245, 446, RED, { shadow: RED_SH });
};

// ------------------------------------------------------------------ D: 2. the deposit note
const cellD = (A: Art, cue: Cue) => {
  cue('s12');
  heading(A, T.n2, T.d_h, -800, -392);
  const hasty = A.grab(() => {
    tornNote(A, -830, -285, 300, 255, -3);
    sayRot(A, T.d_giay, -680, -238, -3, NAVY);
    scrawl(A, -800, -167, [230, 250, 200], 40, '#5A6B85', 9);
    signature(A, -650, -62, 120);
  });
  // a note written in a hurry, flapping on the board
  rock(hasty, A.W([-680, -285]), 1.6, 100);

  cue('s13');
  lawBook(A, -455, -290, 190, 250, [
    [T.d_l1, 92],
    [T.d_l2, 140],
    [T.d_l3, 180],
  ]);
  say(A, T.d_dieu, -205, -225, NAVY, { shadow: NAVY_SH });

  cue('s14');
  say(A, T.d_tra, -205, -165, RED);
  say(A, T.d_tru, -205, -118, GREY);

  cue('s15');
  cash(A, [-830, 235], 170, 64, [44, -30], T.d_100);
  nudge(
    A.grab(() => A.arrow([-590, 200], [-420, 200], -14, { w: 6, color: RED })),
    [-590, 200],
    [-420, 200],
    8,
    54,
  );
  sayC(A, T.d_doiy, -495, 150, RED);
  const c2 = cash(A, [-380, 235], 170, 64, [44, -30], T.d_100, 11);
  const c3 = cash(A, [-150, 235], 170, 64, [44, -30], T.d_100, 14);
  const twice = say(A, T.d_200, 95, 215, RED, { shadow: DEEP_SH });
  // paid back twice over: the two stacks hop in turn, then the sum pops
  const owed = [...c2.body, c2.shadow, ...c3.body, c3.shadow, twice];
  hop(c2.body, c2.shadow, 12, 100, 0, 16, { after: owed });
  hop(c3.body, c3.shadow, 12, 100, 10, 16, { after: owed });
  pulse([twice], boxOf([twice]).c, 100, 0.08, 24, 16, { after: owed });

  cue('s16');
  sticky(A, 610, -95, 450, 410, 3);
  say(A, T.d_can, 430, -205, NAVY);
  const ticks: Action[][] = [];
  [T.d_c1, T.d_c2, T.d_c3].forEach((t, i) => {
    const by = -125 + i * 75;
    checkbox(A, 452, by - 14, 34);
    say(A, t, 490, by, DARK);
    ticks.push(A.grab(() => tick(A, 456, by - 20, 36)));
  });
  tickWave(ticks);

  cue('s17');
  sayC(A, T.d_q, 0, 400, NAVY, { shadow: NAVY_SH });
};

// ------------------------------------------------------------------ F: 3. who may sell
const cellF = (A: Art, cue: Cue) => {
  cue('s18');
  person(A, -640, 95, MAN, 0.95, (P) => {
    const [bx, by] = P(-30, -130);
    miniBook(A, bx, by, 62, 82, 8, true);
    hands(A, [P(-36, -44), P(34, -50)]);
  });

  cue('s19');
  sayC(A, T.f_dt, -640, 160, NAVY);
  notEqual(A, -390, -50, 50);

  cue('s20');
  roofOver(A, -40, -292, 450, 125);
  // the couple lean toward each other
  person(A, -145, 95, MAN, 0.85, undefined, 3);
  person(A, 65, 95, WOMAN, 0.85, undefined, -3);
  sayC(A, T.f_qb, -40, 160, NAVY);

  cue('s21');
  rings(A, -40, -205, 24);
  sayC(A, T.f_tsc, -40, 232, BROWN);

  cue('s22');
  say(A, T.f_luat, 395, -258, NAVY, { shadow: NAVY_SH });
  const doc = dogEar(420, -205, 390, 420, 42);
  sheet(A, doc.poly, doc.ear);
  sayC(A, T.f_tt, 615, -150, NAVY);
  scrawl(A, 460, -100, [310, 280, 300], 36, '#5A6B85', 4);
  say(A, T.f_chong, 455, 75, DARK);
  signature(A, 585, 70, 170);
  say(A, T.f_vo, 455, 150, DARK);
  A.line(
    [
      [525, 152],
      [770, 150],
    ],
    { w: 2.5, color: GREY, opacity: 0.8, wobble: 0.6, layer: 4 },
  );
  hop([say(A, T.qs2, 700, 140, RED)], null, 8, 64, 0, 14);

  cue('s23');
  pulse(
    A.grab(() => rectStamp(A, 615, -25, -13, T.f_vh)),
    A.W([615, -25]),
    100,
    0.08,
    0,
    12,
  );

  cue('s24');
  heading(A, T.n3, T.f_h, -800, -392);
};

// ------------------------------------------------------------------ H: what notarisation covers
const cellH = (A: Art, cue: Cue) => {
  cue('s25');
  say(A, T.h_q, -830, -362, NAVY, { shadow: NAVY_SH });
  const tool = stampTool(A, -670, -55);
  stamping(
    tool,
    A.grab(() => stampMark(A, -400, -170, 118, T.h_cong)),
    A.W([-400, -170]),
  );

  cue('s26');
  pulse(
    A.grab(() => shield(A, -30, -150, 230, 270)),
    A.W([-30, -150]),
    90,
    0.05,
    0,
    22,
  );
  sayC(A, T.h_cuoi, -30, 42, NAVY);
  sayC(A, T.h_dn, -30, 92, RED);

  cue('s27');
  const ticks: Action[][] = [];
  [T.h_k1, T.h_k2, T.h_k3].forEach((t, i) => {
    const by = 175 + i * 82;
    say(A, t, -735, by, DARK);
    ticks.push(A.grab(() => tick(A, -790, by - 18, 44)));
  });
  tickWave(ticks);

  cue('s28');
  house(A, 330, 125, 0.7, true);
  sayC(A, T.h_ai, 250, -200, RED);
  nudge(
    A.grab(() => A.arrow([330, -185], [470, -5], -20, { w: 5, color: RED })),
    [330, -185],
    [470, -5],
    8,
    54,
  );
  sayC(A, T.h_xem, 525, 262, NAVY, { shadow: NAVY_SH });
  underline(A, 525 - T.h_xem.width / 2, 525 + T.h_xem.width / 2, 282, RED, 5);
};

// ------------------------------------------------------------------ I: 4. paying first, and the safe order
const cellI = (A: Art, cue: Cue) => {
  cue('s29');
  heading(A, T.n4, T.i_h, -800, -392);
  cash(A, [290, -330], 130, 52, [36, -24]);
  A.arrow([470, -372], [560, -372], -6, { w: 5, color: DARK });
  pulse(
    A.grab(() => stampMark(A, 690, -372, 88, T.cong)),
    A.W([690, -372]),
    100,
    0.08,
    0,
    12,
  );
  pulse(
    A.grab(() => crossX(A, [515, -372], 46, 16)),
    A.W([515, -372]),
    80,
    0.14,
    0,
    12,
  );

  cue('s30');
  clipboard(A, -560, -225, 1120, 670);
  sayC(A, T.i_title, 0, -88, RED, { shadow: RED_SH });
  underline(A, -190, 190, -68, RED, 5);

  const rows: [string, Txt][] = [
    ['s31', T.i_1],
    ['s32', T.i_2],
    ['s33', T.i_3],
    ['s34', T.i_4],
  ];
  const ticks: Action[][] = [];
  rows.forEach(([id, t], i) => {
    cue(id);
    const by = 10 + i * 100;
    checkbox(A, -440, by - 14, 40);
    say(A, t, -395, by, DARK);
    ticks.push(A.grab(() => tick(A, -436, by - 20, 42)));
  });
  tickWave(ticks);
};

// ------------------------------------------------------------------ J: days against years
const cellJ = (A: Art, cue: Cue) => {
  cue('s35');
  const bal = balance(A, 0, 235, 9);
  const [pl, pr] = bal.pans;
  const days = A.grab(() => calendar(A, pl.x - 62, pl.y - 146, 124, 140));
  const years = A.grab(() => fileStack(A, pr.x - 100, pr.y - 4, 170, 9));
  // the scale keeps weighing: it sways, the side of the years stays down
  rock([...bal.arm, ...days, ...years], bal.pivot, 2.5, 120);
  sayC(A, T.j_ngay, pl.x, pl.y + 110, GREEN);
  sayC(A, T.j_nam, pr.x, pr.y + 110, RED);

  cue('s36');
  sayC(A, T.j_q, 0, 400, NAVY, { shadow: NAVY_SH });
};

// ------------------------------------------------------------------ K: the call to comment
const cellK = (A: Art, cue: Cue) => {
  cue('s37');
  say(A, T.k_bl, -580, -112, NAVY);
  commentBox(A, -600, -75, 560, 132, T.k_coc);
  nudge(
    A.grab(() => A.arrow([0, -10], [190, -20], -22, { w: 7, color: RED })),
    [0, -10],
    [190, -20],
    9,
    50,
  );
  tickWave(miniChecklist(A, 235, -200, 290, 350));
  sayC(A, T.k_nhan, 380, 225, NAVY);
};

/** Every cell's drawing, in the order of ORDER. */
export const DRAW: Record<CellId, (A: Art, cue: Cue) => void> = {
  A: cellA,
  B: cellB,
  C: cellC,
  D: cellD,
  F: cellF,
  H: cellH,
  I: cellI,
  J: cellJ,
  K: cellK,
};

/** The closing line: read while the camera pulls out over the whole board, and shown on screen until the end. */
export const LOI_KET = {
  cau: 's38',
  chu: 'Đây là thông tin tham khảo, không phải khuyến nghị đầu tư hay tư vấn pháp lý.',
};
