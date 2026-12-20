import { Pt, dist, lerp, rng, spline } from './geom';

/** Points every `step` px along a polyline (keeps both ends). */
export const resample = (pts: Pt[], step: number): Pt[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const L = cum[cum.length - 1];
  if (L < 1e-6) return [pts[0]];
  const n = Math.max(1, Math.round(L / step));
  const out: Pt[] = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n;
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const seg = cum[j + 1] - cum[j];
    out.push(lerp(pts[j], pts[j + 1], seg > 0 ? (s - cum[j]) / seg : 0));
  }
  return out;
};

export type SketchOpts = {
  seed: number;
  /** max sideways wander, px */
  wobble?: number;
  /** distance between wobble points, px */
  step?: number;
  closed?: boolean;
  /** keep the polygon corners crisp (walls, boxes) */
  sharp?: boolean;
  /** closed shapes: how far the pen runs past its start, px */
  over?: number;
};

/** A hand-drawn version of a line: low-frequency wobble, smooth curve, closed shapes overshoot a little. */
export const sketch = (pts: Pt[], o: SketchOpts): Pt[] => {
  const { seed, wobble = 2, step = 60, closed = false, sharp = false, over = 14 } = o;
  const r = rng(seed);
  const jit = (p: Pt, k = 1): Pt => [p[0] + (r() - 0.5) * 2 * wobble * k, p[1] + (r() - 0.5) * 2 * wobble * k];
  const ring = closed ? [...pts, pts[0]] : pts;
  let out: Pt[];
  if (sharp) {
    const corners = ring.map((p) => jit(p, 0.4));
    if (closed) corners[corners.length - 1] = corners[0];
    out = [corners[0]];
    for (let i = 0; i < corners.length - 1; i++) {
      const a = corners[i];
      const b = corners[i + 1];
      const side = resample([a, b], step);
      const ctrl = side.map((p, k) => (k === 0 ? a : k === side.length - 1 ? b : jit(p)));
      const seg = ctrl.length > 2 ? spline(ctrl, false, 5) : ctrl;
      out.push(...seg.slice(1));
    }
  } else {
    // follow the shape closely; the hand-made feel is a slow sideways wave along it
    const fine = resample(ring, 4);
    const n = fine.length;
    if (n < 3) {
      out = fine;
    } else {
      let L = 0;
      for (let i = 1; i < n; i++) L += dist(fine[i - 1], fine[i]);
      const nk = Math.max(2, Math.round(L / step)) + 1;
      const knots = Array.from({ length: nk }, (_, k) => (r() - 0.5) * 2 * wobble * (!closed && (k === 0 || k === nk - 1) ? 0.3 : 1));
      if (closed) knots[nk - 1] = knots[0];
      out = fine.map((p, i) => {
        const t = (i / (n - 1)) * (nk - 1);
        const k = Math.min(nk - 2, Math.floor(t));
        const w = (1 - Math.cos(Math.PI * (t - k))) / 2;
        const off = knots[k] + (knots[k + 1] - knots[k]) * w;
        const a = fine[i > 0 ? i - 1 : closed ? n - 2 : 0];
        const b = fine[i < n - 1 ? i + 1 : closed ? 1 : n - 1];
        const len = dist(a, b) || 1;
        return [p[0] - ((b[1] - a[1]) / len) * off, p[1] + ((b[0] - a[0]) / len) * off] as Pt;
      });
    }
  }
  if (closed && over > 0 && out.length > 3) {
    const a = out[0];
    let k = 1;
    while (k < out.length - 2 && dist(a, out[k]) < over) k++;
    out = [...out, ...out.slice(1, k + 1).map((p, i) => [p[0], p[1] + (i + 1) * 0.35] as Pt)];
  }
  return out;
};

/** Quadratic curve from a to b bending sideways by `bend` px. */
export const curve = (a: Pt, b: Pt, bend: number, step = 6): Pt[] => {
  const L = dist(a, b) || 1;
  const nx = -(b[1] - a[1]) / L;
  const ny = (b[0] - a[0]) / L;
  const c: Pt = [(a[0] + b[0]) / 2 + nx * bend * 2, (a[1] + b[1]) / 2 + ny * bend * 2];
  const n = Math.max(2, Math.ceil(L / step));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(lerp(lerp(a, c, t), lerp(c, b, t), t));
  }
  return out;
};
