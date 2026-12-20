import { Easing } from 'remotion';
import { Pt, Run, bboxOf, dist, hatchLines, lerp, makeRun, pointOnRun, rng, scribble, toD } from './geom';

export const INK = '#1d1d22';

export type Stop = [number, string] | [number, string, number];
export type Paint =
  | string
  | { kind: 'lin'; stops: Stop[]; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'rad'; stops: Stop[]; cx: number; cy: number; r: number };

type Base = {
  id: string;
  /** paint order: lower is painted first */
  z: number;
  start: number;
  dur: number;
  /** what the pen travels along, in order */
  runs: Run[];
  /** when each run starts / ends, as a share of the action (0..1) */
  t0: number[];
  t1: number[];
  /** runs are offset by (ox, oy) on the board, after the optional linear map m = [a, b, c, d] */
  ox: number;
  oy: number;
  m?: [number, number, number, number];
  /** false: appears together with another action, the hand ignores it */
  pen: boolean;
};
export type StrokeA = Base & { kind: 'stroke'; color: string; width: number; opacity: number; cap: 'round' | 'butt' };
export type FillA = Base & {
  kind: 'fill';
  d: string;
  box: { x: number; y: number; w: number; h: number };
  paint: Paint;
  opacity: number;
  maskW: number;
  evenOdd: boolean;
};
export type HatchA = Base & { kind: 'hatch'; color: string; width: number; opacity: number };
export type TextA = Base & {
  kind: 'text';
  d: string;
  paint: Paint;
  maskW: number[];
  ink: boolean[];
  inkColor: string;
  shadow?: { dx: number; dy: number; color: string };
};
export type Action = StrokeA | FillA | HatchA | TextA;

export type TextItem = {
  text: string;
  width: number;
  size: number;
  inkW: number;
  d: string;
  strokes: { p: Pt[]; w: number; ink: boolean }[];
};

export const end = (a: Action) => a.start + a.dur;
/** Board position of a point of one of the action's runs. */
export const toWorld = (a: Action, q: Pt): Pt =>
  a.m ? [a.ox + a.m[0] * q[0] + a.m[2] * q[1], a.oy + a.m[1] * q[0] + a.m[3] * q[1]] : [q[0] + a.ox, q[1] + a.oy];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const progress = (a: Action, frame: number) => clamp((frame - a.start) / a.dur, 0, 1);

/** Share of run i that is drawn at action progress p. */
export const runFrac = (a: Action, i: number, p: number) => {
  const span = a.t1[i] - a.t0[i];
  return span > 0 ? clamp((p - a.t0[i]) / span, 0, 1) : p >= a.t1[i] ? 1 : 0;
};

/** Runs are drawn one after the other; lifting the pen between them costs `travel` per px. */
const timing = (runs: Run[], travel = 0.35) => {
  const t0: number[] = [];
  const t1: number[] = [];
  let total = 0;
  runs.forEach((r, i) => {
    if (i > 0) total += dist(runs[i - 1].pts[runs[i - 1].pts.length - 1], r.pts[0]) * travel;
    t0.push(total);
    total += r.len;
    t1.push(total);
  });
  return { t0: t0.map((v) => v / total), t1: t1.map((v) => v / total), weight: total };
};

const lift = Easing.inOut(Easing.quad);

/** Where the pen tip is (board coords) at a frame of this action. */
export const penAt = (a: Action, frame: number): Pt => {
  const p = progress(a, frame);
  const n = a.runs.length;
  const off = (q: Pt): Pt => toWorld(a, q);
  for (let i = 0; i < n; i++) {
    if (p < a.t0[i]) {
      const from = i > 0 ? a.runs[i - 1].pts[a.runs[i - 1].pts.length - 1] : a.runs[0].pts[0];
      const s0 = i > 0 ? a.t1[i - 1] : 0;
      const u = a.t0[i] > s0 ? (p - s0) / (a.t0[i] - s0) : 1;
      return off(lerp(from, a.runs[i].pts[0], lift(clamp(u, 0, 1))));
    }
    if (p <= a.t1[i]) return off(pointOnRun(a.runs[i], runFrac(a, i, p) * a.runs[i].len));
  }
  const r = a.runs[n - 1];
  return off(r.pts[r.pts.length - 1]);
};

export type Timing = {
  /** frames; otherwise from length and speed */
  dur?: number;
  speed?: number;
  min?: number;
  max?: number;
  /** frames before this starts; otherwise from how far the pen has to travel */
  gap?: number;
  /** paint order inside the current group */
  layer?: number;
  /** appear together with this action (no time of its own, no pen) */
  with?: Action;
  /** paint in another group (its z from group()) instead of the current one */
  zAt?: number;
};

/** Builds the drawing timeline: every action starts after the previous one. */
export class Timeline {
  t: number;
  actions: Action[] = [];
  private n = 0;
  private z = 0;
  private last: Pt | null = null;
  /** Everything added from now on is moved by this much (moves a whole scene on the board). */
  shift: Pt = [0, 0];
  /** ...and scaled by this much first (line widths stay the same: one marker for the whole board). */
  scale = 1;
  private sh = (p: Pt[]): Pt[] => p.map(([x, y]) => [x * this.scale + this.shift[0], y * this.scale + this.shift[1]] as Pt);
  constructor(start = 0) {
    this.t = start;
  }
  private id(k: string) {
    this.n += 1;
    return `${k}${this.n}`;
  }
  /** Start a new object: it paints over everything drawn before it. Returns the group's z. */
  group() {
    this.z += 10;
    return this.z;
  }
  wait(frames: number) {
    this.t += frames;
    return this;
  }
  /** Forget where the pen was (after a camera move the hand comes back in). */
  lift() {
    this.last = null;
    return this;
  }
  private schedule<T extends Action>(a: T, weight: number, o: Timing, d: { speed: number; min: number; max: number; layer: number }) {
    a.z = (o.zAt ?? this.z) + (o.layer ?? d.layer);
    if (o.with) {
      a.start = o.with.start;
      a.dur = o.with.dur;
      a.pen = false;
    } else {
      const first = toWorld(a, a.runs[0].pts[0]);
      const lastRun = a.runs[a.runs.length - 1];
      const lp = lastRun.pts[lastRun.pts.length - 1];
      const travel = this.last ? dist(this.last, first) : 0;
      const gap = o.gap ?? (this.last ? clamp(Math.round(travel / 320), 1, 4) : 1);
      a.start = this.t + gap;
      a.dur = o.dur ?? clamp(Math.round(weight / (o.speed ?? d.speed)), o.min ?? d.min, o.max ?? d.max);
      this.t = a.start + a.dur;
      this.last = toWorld(a, lp);
    }
    this.actions.push(a);
    return a;
  }

  /** An ink line along the points (already sketchy). */
  stroke(pts: Pt[], o: Timing & { w: number; color?: string; opacity?: number; cap?: 'round' | 'butt' }) {
    const runs = [makeRun(this.sh(pts))];
    const tm = timing(runs);
    const a: StrokeA = {
      kind: 'stroke',
      id: this.id('s'),
      z: 0,
      start: 0,
      dur: 0,
      runs,
      t0: tm.t0,
      t1: tm.t1,
      ox: 0,
      oy: 0,
      pen: true,
      color: o.color ?? INK,
      width: o.w,
      opacity: o.opacity ?? 1,
      cap: o.cap ?? 'round',
    };
    return this.schedule(a, tm.weight, o, { speed: 190, min: 2, max: 14, layer: 5 });
  }

  /** Colour a region: the paint shows where the pen has scribbled over it. */
  fill(shape: Pt[] | Pt[][], paint: Paint, o: Timing & { W?: number; angle?: number; opacity?: number; evenOdd?: boolean } = {}) {
    const polys = ((typeof shape[0][0] === 'number' ? [shape] : shape) as Pt[][]).map(this.sh);
    const box = bboxOf(polys.flat());
    const W = o.W ?? clamp(Math.min(box.w, box.h) * 0.42, 16, 86);
    const runs = [makeRun(scribble(polys, W, o.angle ?? -58))];
    const tm = timing(runs);
    const a: FillA = {
      kind: 'fill',
      id: this.id('f'),
      z: 0,
      start: 0,
      dur: 0,
      runs,
      t0: tm.t0,
      t1: tm.t1,
      ox: 0,
      oy: 0,
      pen: true,
      d: polys.map((p) => toD(p, true)).join(''),
      box,
      paint,
      opacity: o.opacity ?? 1,
      maskW: W,
      evenOdd: o.evenOdd ?? false,
    };
    return this.schedule(a, tm.weight, o, { speed: 620, min: 3, max: 12, layer: 1 });
  }

  /** Shading lines over a region. */
  hatch(
    shape: Pt[],
    o: Timing & { space: number; angle?: number; w?: number; color?: string; opacity?: number; inset?: number; seed?: number },
  ) {
    const r = rng(o.seed ?? 7);
    const lines = hatchLines(this.sh(shape), o.space, o.angle ?? 45, o.inset ?? 0);
    if (!lines.length) return null;
    const runs = lines.map(([p, q]) => {
      const m = lerp(p, q, 0.5);
      const L = dist(p, q);
      return makeRun([p, [m[0] + (r() - 0.5) * L * 0.03, m[1] + (r() - 0.5) * L * 0.03], q]);
    });
    const tm = timing(runs, 0.6);
    const a: HatchA = {
      kind: 'hatch',
      id: this.id('h'),
      z: 0,
      start: 0,
      dur: 0,
      runs,
      t0: tm.t0,
      t1: tm.t1,
      ox: 0,
      oy: 0,
      pen: true,
      color: o.color ?? INK,
      width: o.w ?? 2.6,
      opacity: o.opacity ?? 0.55,
    };
    return this.schedule(a, tm.weight, o, { speed: 520, min: 2, max: 8, layer: 4 });
  }

  /** Several ink lines drawn one after the other as one action. */
  lines(paths: Pt[][], o: Timing & { w: number; color?: string; opacity?: number }) {
    const runs = paths.map((p) => makeRun(this.sh(p)));
    const tm = timing(runs, 0.6);
    const a: HatchA = {
      kind: 'hatch',
      id: this.id('l'),
      z: 0,
      start: 0,
      dur: 0,
      runs,
      t0: tm.t0,
      t1: tm.t1,
      ox: 0,
      oy: 0,
      pen: true,
      color: o.color ?? INK,
      width: o.w,
      opacity: o.opacity ?? 1,
    };
    return this.schedule(a, tm.weight, o, { speed: 210, min: 3, max: 18, layer: 5 });
  }

  /** Hand-written text: letter strokes in writing order (from tools/make_text.py). */
  text(
    item: TextItem,
    x: number,
    y: number,
    o: Timing & {
      paint?: Paint;
      ink?: string;
      shadow?: { dx: number; dy: number; color: string };
      m?: [number, number, number, number];
    } = {},
  ) {
    const runs = item.strokes.map((s) => makeRun(s.p));
    const tm = timing(runs, 0.3);
    const a: TextA = {
      kind: 'text',
      id: this.id('t'),
      z: 0,
      start: 0,
      dur: 0,
      runs,
      t0: tm.t0,
      t1: tm.t1,
      ox: x * this.scale + this.shift[0],
      oy: y * this.scale + this.shift[1],
      m: this.scale !== 1 ? ((o.m ?? [1, 0, 0, 1]).map((v) => v * this.scale) as [number, number, number, number]) : o.m,
      pen: true,
      d: item.d,
      paint: o.paint ?? INK,
      maskW: item.strokes.map((s) => s.w),
      ink: item.strokes.map((s) => s.ink),
      inkColor: o.ink ?? (typeof o.paint === 'string' ? o.paint : INK),
      shadow: o.shadow,
    };
    // px of letter stroke per frame: bigger letters move the hand a bit faster
    return this.schedule(a, tm.weight, o, { speed: 44 + item.size * 0.08, min: 5, max: 90, layer: 6 });
  }
}

// ---------------------------------------------------------------- camera

/** dip: on the way to this key the camera pulls back by this share at mid-move (long travels). */
export type CamKey = { f: number; x: number; y: number; z: number; dip?: number };

const camEase = Easing.inOut(Easing.cubic);

export const cameraAt = (keys: CamKey[], frame: number): CamKey => {
  if (frame <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.f) {
      const t = b.f === a.f ? 1 : camEase((frame - a.f) / (b.f - a.f));
      return {
        f: frame,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t) * (1 - ((b.dip ?? 0) * (1 - Math.cos(2 * Math.PI * t))) / 2),
      };
    }
  }
  return keys[keys.length - 1];
};

export const toScreen = (cam: CamKey, p: Pt, W: number, H: number): Pt => [(p[0] - cam.x) * cam.z + W / 2, (p[1] - cam.y) * cam.z + H / 2];

// ---------------------------------------------------------------- hand

const SHORT_GAP = 36; // frames: up to this pause the hand stays on the board and moves to the next spot
const EXIT = 9; // frames to slide out / in
const handEase = Easing.inOut(Easing.quad);

/** Screen position of the pen tip, or null when the hand is off screen. `pens` = actions with pen, in time order. */
export const handAt = (pens: Action[], keys: CamKey[], frame: number, W: number, H: number): Pt | null => {
  const cam = cameraAt(keys, frame);
  const off: Pt = [W + 260, H + 520];
  let prev: Action | undefined;
  let next: Action | undefined;
  for (const a of pens) {
    if (frame >= a.start && frame < end(a)) return toScreen(cam, penAt(a, frame), W, H);
    if (end(a) <= frame) prev = a;
    else if (a.start > frame) {
      next = a;
      break;
    }
  }
  if (prev && next && next.start - end(prev) <= SHORT_GAP) {
    // move over at a hand's pace, then wait above the next spot
    const a = penAt(prev, end(prev));
    const b = penAt(next, next.start);
    const travel = Math.min(next.start - end(prev), Math.max(5, Math.round(5 + dist(a, b) / 90)));
    const t = handEase(Math.min(1, (frame - end(prev)) / travel));
    return toScreen(cam, lerp(a, b, t), W, H);
  }
  if (prev && frame - end(prev) < EXIT) {
    const t = handEase((frame - end(prev)) / EXIT);
    return lerp(toScreen(cam, penAt(prev, end(prev)), W, H), off, t);
  }
  if (next && next.start - frame <= EXIT) {
    const t = handEase(1 - (next.start - frame) / EXIT);
    return lerp(off, toScreen(cam, penAt(next, next.start), W, H), t);
  }
  return null;
};
