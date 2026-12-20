import { Action, Paint, Stop, TextItem, Timeline, Timing } from './wb/engine';
import { Pt, arcPts, dist, ellipsePts, move } from './wb/geom';
import { curve, sketch } from './wb/sketch';

export const SHADOW = '#3b2a1c';
export type Txt = TextItem & { cap: number; xh: number };

/** Linear gradient, light end first; deg = direction of the light-to-dark axis (45 = top left to bottom right). */
export const lin = (c0: string, c1: string, deg = 45, mid?: string): Paint => {
  const a = (deg * Math.PI) / 180;
  const dx = Math.cos(a) / 2;
  const dy = Math.sin(a) / 2;
  const stops: Stop[] = mid
    ? [
        [0, c0],
        [0.5, mid],
        [1, c1],
      ]
    : [
        [0, c0],
        [1, c1],
      ];
  return {
    kind: 'lin',
    stops,
    x1: 0.5 - dx,
    y1: 0.5 - dy,
    x2: 0.5 + dx,
    y2: 0.5 + dy,
  };
};

export const rad = (stops: Stop[], cx = 0.36, cy = 0.3, r = 0.8): Paint => ({
  kind: 'rad',
  stops,
  cx,
  cy,
  r,
});

export type LineOpts = Timing & {
  w?: number;
  color?: string;
  opacity?: number;
  closed?: boolean;
  sharp?: boolean;
  wobble?: number;
  step?: number;
  cap?: 'round' | 'butt';
};

/** Oblique box: front face, top face, right side; at(u, v) is a point on the top face. */
export const box = (o: Pt, w: number, h: number, D: Pt) => {
  const A: Pt = [o[0], o[1] - h];
  const B: Pt = [o[0] + w, o[1] - h];
  const C: Pt = [o[0] + w, o[1]];
  return {
    front: [o, C, B, A] as Pt[],
    top: [A, B, [B[0] + D[0], B[1] + D[1]], [A[0] + D[0], A[1] + D[1]]] as Pt[],
    side: [C, [C[0] + D[0], C[1] + D[1]], [B[0] + D[0], B[1] + D[1]], B] as Pt[],
    at: (u: number, v: number): Pt => [A[0] + (B[0] - A[0]) * u + D[0] * v, A[1] + (B[1] - A[1]) * u + D[1] * v],
  };
};

/** Outline of a thick curved arrow. */
export const fatArrow = (from: Pt, to: Pt, bend: number, w0: number, w1: number, headL: number, headW: number): Pt[] => {
  const c = curve(from, to, bend, 8);
  let k = c.length - 1;
  let acc = 0;
  while (k > 1 && acc < headL) {
    acc += dist(c[k], c[k - 1]);
    k -= 1;
  }
  const body = c.slice(0, k + 1);
  const n = body.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  body.forEach((p, i) => {
    const a = body[Math.max(0, i - 1)];
    const b = body[Math.min(n - 1, i + 1)];
    const L = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / L;
    const ny = (b[0] - a[0]) / L;
    const h = w0 + ((w1 - w0) * i) / (n - 1);
    left.push([p[0] + nx * h, p[1] + ny * h]);
    right.push([p[0] - nx * h, p[1] - ny * h]);
  });
  const e = body[n - 1];
  const pe = body[n - 2];
  const L = dist(pe, e) || 1;
  const nx = -(e[1] - pe[1]) / L;
  const ny = (e[0] - pe[0]) / L;
  return [...left, [e[0] + nx * headW, e[1] + ny * headW], to, [e[0] - nx * headW, e[1] - ny * headW], ...right.reverse()];
};

export const star = (cx: number, cy: number, R: number, r: number, n = 5): Pt[] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = ((-90 + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? r : R;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as Pt;
  });

/** Drawing vocabulary on top of the timeline. */
export class Art {
  private seed = 11;
  /** wobble seeds for props, kept apart so that adding a prop does not redraw the rest of the board */
  private propSeed = 50001;
  constructor(public tl: Timeline) {}

  /** Actions fn adds to the timeline. */
  grab(fn: () => void): Action[] {
    const i0 = this.tl.actions.length;
    fn();
    return this.tl.actions.slice(i0);
  }

  /** Props for a loop (see wb/loops): drawn with their own wobble seeds, together with `partner` (no time, no pen). */
  props(partner: Action, fn: (o: { with: Action }) => void): Action[] {
    const keep = this.seed;
    this.seed = this.propSeed;
    const acts = this.grab(() => fn({ with: partner }));
    this.propSeed = this.seed;
    this.seed = keep;
    return acts;
  }

  /** Board position of a point given in the coordinates the current part is drawn in. */
  W(p: Pt): Pt {
    const { shift, scale } = this.tl;
    return [p[0] * scale + shift[0], p[1] * scale + shift[1]];
  }

  line(pts: Pt[], o: LineOpts = {}) {
    const { w = 5, color, opacity, closed, sharp, wobble = 1.6, step = 80, cap, ...t } = o;
    return this.tl.stroke(sketch(pts, { seed: this.seed++, wobble, step, closed, sharp }), { w, color, opacity, cap, ...t });
  }

  /** Several outlines drawn in one go (same paint order). */
  outlines(polys: Pt[][], o: LineOpts = {}) {
    const { w = 5, color, opacity, closed = true, sharp, wobble = 1.6, step = 80, ...t } = o;
    const paths = polys.map((p) => sketch(p, { seed: this.seed++, wobble, step, closed, sharp }));
    return this.tl.lines(paths, { w, color, opacity, ...t });
  }

  fill(shape: Pt[] | Pt[][], paint: Paint, o: Parameters<Timeline['fill']>[2] = {}) {
    return this.tl.fill(shape, paint, o);
  }

  hatch(shape: Pt[], o: Parameters<Timeline['hatch']>[1]) {
    return this.tl.hatch(shape, o);
  }

  text(item: TextItem, x: number, y: number, o: Parameters<Timeline['text']>[3] = {}) {
    return this.tl.text(item, x, y, o);
  }

  /** Soft shadow on the paper. */
  soft(cx: number, cy: number, rx: number, ry: number, op = 0.3, o: Timing = {}) {
    return this.tl.fill(
      ellipsePts(cx, cy, rx, ry, 0, 40),
      rad(
        [
          [0, SHADOW, op],
          [0.6, SHADOW, op * 0.55],
          [1, SHADOW, 0],
        ],
        0.5,
        0.5,
        0.5,
      ),
      { layer: 0, W: Math.max(14, ry * 1.1), angle: 0, dur: 4, ...o },
    );
  }

  /** Thin hand-drawn arrow: curved shaft, then the two head strokes. */
  arrow(from: Pt, to: Pt, bend: number, o: LineOpts = {}) {
    const shaft = curve(from, to, bend);
    const s = this.line(shaft, { w: 6, step: 90, wobble: 1.2, ...o });
    const n = shaft.length;
    const tip = shaft[n - 1];
    const back = shaft[Math.max(0, n - 8)];
    const ang = Math.atan2(tip[1] - back[1], tip[0] - back[0]);
    const L = Math.min(44, dist(from, to) * 0.2);
    const h1: Pt = [tip[0] - L * Math.cos(ang - 0.5), tip[1] - L * Math.sin(ang - 0.5)];
    const h2: Pt = [tip[0] - L * Math.cos(ang + 0.5), tip[1] - L * Math.sin(ang + 0.5)];
    this.tl.lines(
      [
        [h1, tip],
        [tip, h2],
      ],
      { w: o.w ?? 6, color: o.color, gap: 0, layer: o.layer },
    );
    return s;
  }

  /** Thick arrow with volume: outline, colour, shadow on the paper. */
  bigArrow(from: Pt, to: Pt, bend: number, paint: Paint, s = 1) {
    this.tl.group();
    const shape = fatArrow(from, to, bend, 15 * s, 24 * s, 74 * s, 50 * s);
    this.outlines([shape], { w: 5, sharp: true, wobble: 1, layer: 5 });
    const f = this.fill(shape, paint, { layer: 1 });
    this.fill(move(shape, 8, 11), SHADOW, { layer: 0, opacity: 0.2, with: f });
    this.line(
      shape.slice(2, Math.floor(shape.length / 2) - 3).map(([x, y]) => [x + 4, y + 6] as Pt),
      { w: 4, color: '#FFFFFF', opacity: 0.45, layer: 2, wobble: 0.6 },
    );
  }

  /** Numbered red disc with thickness, a highlight and the number written on it. */
  badge(cx: number, cy: number, r: number, num: Txt) {
    this.tl.group();
    const disc = ellipsePts(cx, cy, r, r, -100, 44);
    this.line(disc, { closed: true, w: 5, step: 60, wobble: 1, layer: 5 });
    const f = this.fill(
      disc,
      rad([
        [0, '#FF8A70'],
        [0.55, '#E53935'],
        [1, '#B71C1C'],
      ]),
      { layer: 1 },
    );
    this.fill(move(disc, 6, 7), '#7E1616', { layer: 0, with: f });
    this.line(arcPts(cx, cy, r * 0.74, r * 0.74, 196, 250), {
      w: 7,
      color: '#FFFFFF',
      opacity: 0.7,
      layer: 3,
      wobble: 0.4,
    });
    this.text(num, cx - num.width / 2, cy + num.cap / 2, {
      paint: '#FFF6E6',
      dur: 6,
    });
  }
}
