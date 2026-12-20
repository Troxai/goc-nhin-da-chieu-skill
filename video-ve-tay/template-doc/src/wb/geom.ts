export type Pt = [number, number];

export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const move = (pts: Pt[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);
export const rotate = (pts: Pt[], deg: number, c: Pt): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  return pts.map(([x, y]) => [c[0] + (x - c[0]) * cs - (y - c[1]) * sn, c[1] + (x - c[0]) * sn + (y - c[1]) * cs]);
};

/** Small deterministic random generator. */
export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
export const toD = (pts: Pt[], closed = false) => {
  let s = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) s += `L${f1(pts[i][0])} ${f1(pts[i][1])}`;
  return closed ? `${s}Z` : s;
};

/** A polyline the pen can travel along. */
export type Run = { pts: Pt[]; cum: number[]; len: number; d: string };

export const makeRun = (pts: Pt[]): Run => {
  const p = pts.length === 1 ? [pts[0], [pts[0][0] + 0.6, pts[0][1] + 0.6] as Pt] : pts;
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + dist(p[i - 1], p[i]));
  return { pts: p, cum, len: Math.max(0.6, cum[cum.length - 1]), d: toD(p) };
};

export const pointOnRun = (r: Run, s: number): Pt => {
  if (s <= 0) return r.pts[0];
  if (s >= r.cum[r.cum.length - 1]) return r.pts[r.pts.length - 1];
  let lo = 0;
  let hi = r.cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (r.cum[mid] <= s) lo = mid;
    else hi = mid;
  }
  const seg = r.cum[hi] - r.cum[lo];
  return lerp(r.pts[lo], r.pts[hi], seg > 0 ? (s - r.cum[lo]) / seg : 0);
};

/** Catmull-Rom curve through the points, sampled every `step` px. */
export const spline = (ctrl: Pt[], closed = false, step = 5): Pt[] => {
  const n = ctrl.length;
  if (n < 3) return ctrl.slice();
  const get = (i: number) => (closed ? ctrl[(i + n) % n] : ctrl[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  const out: Pt[] = [];
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const m = Math.max(1, Math.ceil(dist(p1, p2) / step));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (a: number, b: number, cc: number, d: number) =>
        0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(closed ? ctrl[0] : ctrl[n - 1]);
  return out;
};

// ---------------------------------------------------------------- shapes

export const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export const ellipsePts = (cx: number, cy: number, rx: number, ry: number, startDeg = -100, n = 0): Pt[] => {
  const k = n || Math.max(16, Math.round((Math.PI * (rx + ry)) / 9));
  const out: Pt[] = [];
  for (let i = 0; i < k; i++) {
    const a = ((startDeg + (360 * i) / k) * Math.PI) / 180;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
};

export const arcPts = (cx: number, cy: number, rx: number, ry: number, fromDeg: number, toDeg: number, step = 6): Pt[] => {
  const len = (Math.abs(toDeg - fromDeg) * Math.PI * (rx + ry)) / 360;
  const k = Math.max(2, Math.ceil(len / step));
  const out: Pt[] = [];
  for (let i = 0; i <= k; i++) {
    const a = ((fromDeg + ((toDeg - fromDeg) * i) / k) * Math.PI) / 180;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
};

/** Rounds every corner of a closed polygon (quadratic fillet). */
export const roundPoly = (pts: Pt[], r: number, steps = 6): Pt[] => {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const la = dist(p, a);
    const lb = dist(p, b);
    const t = Math.min(r, la * 0.45, lb * 0.45);
    const pa = lerp(p, a, t / la);
    const pb = lerp(p, b, t / lb);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const q0 = lerp(pa, p, u);
      const q1 = lerp(p, pb, u);
      out.push(lerp(q0, q1, u));
    }
  }
  return out;
};

export const roundRect = (x: number, y: number, w: number, h: number, r: number) => roundPoly(rectPts(x, y, w, h), r);

/** Thick band around a centre line (variable half width), closed outline. */
export const band = (center: Pt[], half: (t: number) => number): Pt[] => {
  const left: Pt[] = [];
  const right: Pt[] = [];
  const n = center.length;
  for (let i = 0; i < n; i++) {
    const a = center[Math.max(0, i - 1)];
    const b = center[Math.min(n - 1, i + 1)];
    const L = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / L;
    const ny = (b[0] - a[0]) / L;
    const h = half(i / (n - 1));
    left.push([center[i][0] + nx * h, center[i][1] + ny * h]);
    right.push([center[i][0] - nx * h, center[i][1] - ny * h]);
  }
  return [...left, ...right.reverse()];
};

export const bboxOf = (pts: Pt[]) => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};

// ---------------------------------------------------------------- scan lines

/** Where a horizontal line (in a frame rotated by `deg`) crosses the polygons: [min, max] along the line. */
const scan = (rot: Pt[][], v: number): [number, number] | null => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const poly of rot) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      if ((p[1] - v) * (q[1] - v) <= 0 && p[1] !== q[1]) {
        const u = p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
        lo = Math.min(lo, u);
        hi = Math.max(hi, u);
      }
    }
  }
  return lo <= hi ? [lo, hi] : null;
};

const toFrame = (polys: Pt[][], deg: number) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const rot = polys.map((p) => p.map(([x, y]) => [x * c + y * s, -x * s + y * c] as Pt));
  const back = (u: number, v: number): Pt => [u * c - v * s, u * s + v * c];
  let vmin = Infinity;
  let vmax = -Infinity;
  for (const p of rot)
    for (const q of p) {
      vmin = Math.min(vmin, q[1]);
      vmax = Math.max(vmax, q[1]);
    }
  return { rot, back, vmin, vmax };
};

/** Back-and-forth colouring path that covers the polygons with a marker of width W. */
export const scribble = (polys: Pt[][], W: number, deg: number): Pt[] => {
  const { rot, back, vmin, vmax } = toFrame(polys, deg);
  const gap = W * 0.62;
  const span = vmax - vmin;
  const k = Math.max(1, Math.ceil((span - W * 0.5) / gap) + 1);
  const step = k > 1 ? (span - W * 0.5) / (k - 1) : 0;
  const pts: Pt[] = [];
  for (let i = 0; i < k; i++) {
    const v = k > 1 ? vmin + W * 0.25 + step * i : (vmin + vmax) / 2;
    const r = scan(rot, v) ?? scan(rot, (vmin + vmax) / 2);
    if (!r) continue;
    let [u0, u1] = r;
    const inset = Math.min(W * 0.18, (u1 - u0) / 2);
    u0 += inset;
    u1 -= inset;
    if (i % 2) pts.push(back(u1, v), back(u0, v));
    else pts.push(back(u0, v), back(u1, v));
  }
  return pts.length ? pts : [polys[0][0]];
};

/** Parallel hatch lines clipped to the polygon, alternating direction. */
export const hatchLines = (poly: Pt[], gap: number, deg: number, inset = 0): [Pt, Pt][] => {
  const { rot, back, vmin, vmax } = toFrame([poly], deg);
  const out: [Pt, Pt][] = [];
  let i = 0;
  for (let v = vmin + gap * 0.6; v < vmax - gap * 0.3; v += gap) {
    const r = scan(rot, v);
    if (!r) continue;
    const u0 = r[0] + inset;
    const u1 = r[1] - inset;
    if (u1 - u0 < gap * 0.6) continue;
    out.push(i % 2 ? [back(u1, v), back(u0, v)] : [back(u0, v), back(u1, v)]);
    i += 1;
  }
  return out;
};
