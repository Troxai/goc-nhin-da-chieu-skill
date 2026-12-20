import { Action, end, toWorld } from './engine';
import { Pt } from './geom';

// Idle motion for finished drawings. Once every action an object is made of has been drawn, the object
// keeps moving in a loop until the end of the film: a book opens, a flag waves, a clock rings.
// A loop moves whole actions (one affine map per frame) and can fade them. Props are extra actions that
// exist only for a loop (the inner pages of a book, smoke); they stay off the board until their loop starts.

/** Affine map [a, b, c, d, e, f] as in SVG matrix(): x' = a x + c y + e, y' = b x + d y + f. */
export type Mat = [number, number, number, number, number, number];
export const ID: Mat = [1, 0, 0, 1, 0, 0];

/** p after q. */
export const mul = (p: Mat, q: Mat): Mat => [
  p[0] * q[0] + p[2] * q[1],
  p[1] * q[0] + p[3] * q[1],
  p[0] * q[2] + p[2] * q[3],
  p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4],
  p[1] * q[4] + p[3] * q[5] + p[5],
];
export const slide = (dx: number, dy: number): Mat => [1, 0, 0, 1, dx, dy];
/** Linear map (x' = a x + c y, y' = b x + d y) that keeps point o where it is. */
export const around = (o: Pt, a: number, b: number, c: number, d: number): Mat => [
  a,
  b,
  c,
  d,
  o[0] - a * o[0] - c * o[1],
  o[1] - b * o[0] - d * o[1],
];
export const turn = (deg: number, o: Pt): Mat => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return around(o, c, s, -s, c);
};
export const grow = (k: number, o: Pt, ky = k): Mat => around(o, k, 0, 0, ky);

// ------------------------------------------------------------------ time shapes (t = frames into the loop)

const TAU = Math.PI * 2;
export const smooth = (x: number) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};
const cubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
/** 0 to 1 over the first n frames, so that a loop never starts with a jump. */
export const ramp = (t: number, n = 24) => smooth(t / n);
/** Sine, 0 at t = 0. */
export const wave = (t: number, P: number) => Math.sin((TAU * t) / P);
/** 0 at t = 0, 1 at half a period, 0 again at P. */
export const swell = (t: number, P: number) => 0.5 - 0.5 * Math.cos((TAU * t) / P);
/** Half-sine bump `len` frames long, `at` frames into each period of P (0 the rest of the time). */
export const bump = (t: number, P: number, at = 0, len = 14) => {
  if (t < at) return 0;
  const u = (t - at) % P;
  return u < len ? Math.sin((Math.PI * u) / len) : 0;
};
/** Value at frame u of keyframes [[frame, value], ...], eased in and out between keys. */
export const keys = (u: number, k: [number, number][]) => {
  if (u <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (u <= k[i][0]) {
      const [f0, v0] = k[i - 1];
      const [f1, v1] = k[i];
      return v0 + (v1 - v0) * cubic((u - f0) / (f1 - f0));
    }
  }
  return k[k.length - 1][1];
};

// ------------------------------------------------------------------ loops

export type Loop = {
  /** the actions it moves */
  acts: Action[];
  /** it starts when all of these are drawn (default: acts) */
  after?: Action[];
  /** ... and this many frames later */
  delay?: number;
  /** the map at t frames into the loop */
  m?: (t: number) => Mat;
  /** opacity at t (times the action's own) */
  op?: (t: number) => number;
  /** the acts are props: not on the board before the loop starts */
  prop?: boolean;
};
export const LOOPS: Loop[] = [];
/** Frames between the last stroke of an object and its first move. */
const SETTLE = 8;
export const loop = (l: Loop) => {
  LOOPS.push(l);
  return l;
};

export type Fx = { l: Loop; t0: number }[];

/** Per action, the loops that move it and when each starts (call once the timeline has its final timing). */
export const compile = (loops: Loop[]) => {
  const map = new Map<string, Fx>();
  for (const l of loops) {
    const t0 = Math.max(...(l.after ?? l.acts).map(end)) + (l.delay ?? SETTLE);
    for (const a of l.acts) {
      const fx = map.get(a.id) ?? [];
      fx.push({ l, t0 });
      map.set(a.id, fx);
    }
  }
  return map;
};

/** Map and opacity of an action at this frame (loops compose in the order they were made: outer first);
 *  null while it is a prop whose loop has not started. */
export const fxAt = (fx: Fx | undefined, frame: number): { m: Mat; op: number } | null => {
  let m = ID;
  let op = 1;
  if (!fx) return { m, op };
  for (const { l, t0 } of fx) {
    const t = frame - t0;
    if (t < 0) {
      if (l.prop) return null;
      continue;
    }
    if (l.m) m = mul(m, l.m(t));
    if (l.op) op *= l.op(t);
  }
  return { m, op };
};

// ------------------------------------------------------------------ where things are

export const boxOf = (acts: Action[]) => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const a of acts)
    for (const r of a.runs)
      for (const q of r.pts) {
        const [x, y] = toWorld(a, q);
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  return { x0, y0, x1, y1, c: [(x0 + x1) / 2, (y0 + y1) / 2] as Pt };
};

// ------------------------------------------------------------------ common loops

type When = { after?: Action[]; delay?: number };

/** Grows a little and back (len frames), once every P frames. */
export const pulse = (acts: Action[], o: Pt, P = 96, amp = 0.08, at = 0, len = 16, w: When = {}) =>
  loop({ ...w, acts, m: (t) => grow(1 + amp * bump(t, P, at, len), o) });

/** Rocks around o by up to ±deg. */
export const rock = (acts: Action[], o: Pt, deg: number, P: number, w: When = {}) =>
  loop({ ...w, acts, m: (t) => turn(deg * wave(t, P) * ramp(t), o) });

/** Floats up and down by up to d px. */
export const float = (acts: Action[], d: number, P: number, w: When = {}) =>
  loop({ ...w, acts, m: (t) => slide(0, -d * wave(t, P) * ramp(t)) });

/** Pushes d px along dir and back (arrows pointing the way). */
export const nudge = (acts: Action[], from: Pt, to: Pt, d = 9, P = 54, w: When = {}) => {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const u: Pt = [(to[0] - from[0]) / L, (to[1] - from[1]) / L];
  return loop({
    ...w,
    acts,
    m: (t) => slide(u[0] * d * swell(t, P), u[1] * d * swell(t, P)),
  });
};

/** Hops h px up and lands, once every P frames; its shadow on the paper shrinks and fades while it is up. */
export const hop = (acts: Action[], shadow: Action | null, h: number, P: number, at = 0, len = 16, w: When = {}) => {
  const all = shadow ? [...acts, shadow] : acts;
  const k = (t: number) => bump(t, P, at, len);
  loop({ after: all, ...w, acts, m: (t) => slide(0, -h * k(t)) });
  if (shadow) {
    const o = boxOf([shadow]).c;
    loop({
      after: all,
      ...w,
      acts: [shadow],
      m: (t) => grow(1 - 0.28 * k(t), o),
      op: (t) => 1 - 0.4 * k(t),
    });
  }
};

/** A shake: a few quick turns around o, once every P frames. */
export const shake = (acts: Action[], o: Pt, deg: number, P: number, len = 18, w: When = {}) =>
  loop({
    ...w,
    acts,
    m: (t) => {
      const u = t % P;
      return u < len ? turn(deg * Math.sin((TAU * u) / 6) * Math.sin((Math.PI * u) / len), o) : ID;
    },
  });

/** Ticks of a list pop one after the other, once every P frames, after the whole list is there. */
export const tickWave = (ticks: Action[][], P = 120, w: When = {}) => {
  const all = ticks.flat();
  ticks.forEach((acts, i) => {
    const b = boxOf(acts);
    const foot: Pt = [b.c[0], b.y1];
    loop({
      after: all,
      delay: 10,
      ...w,
      acts,
      m: (t) => grow(1 + 0.3 * bump(t, P, i * 7, 14), foot),
    });
  });
};
