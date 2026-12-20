import textJson from './data/text.json';
import { Art, LineOpts, SHADOW, Txt, box, lin, rad, star } from './art';
import { Action, Paint } from './wb/engine';
import { Pt, arcPts, band, ellipsePts, lerp, move, rectPts, rotate, roundPoly, roundRect, spline } from './wb/geom';
import {
  Mat,
  around,
  boxOf,
  bump,
  grow,
  hop,
  keys,
  loop,
  mul,
  pulse,
  ramp,
  rock,
  shake,
  slide,
  smooth,
  swell,
  turn,
  wave,
} from './wb/loops';
import { curve } from './wb/sketch';

// Drawing parts for the board. Every part opens its own paint group, so it covers what was drawn before it.
// Parts with a life of their own also set up their idle loop here (wb/loops): it starts once the part is drawn.

export const T = textJson as unknown as Record<string, Txt>;
export const NAVY = '#1D3557';
export const RED = '#D32F2F';
export const DARK = '#2B2B30';
export const GREEN = '#2E9E4F';
export const GREY = '#6B7280';
export const ORANGE = lin('#FFC56E', '#EE7418', 90);
const SKIN = rad([
  [0, '#FFEBD8'],
  [0.65, '#F5C7A0'],
  [1, '#D99A6C'],
]);

const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];

/** Moments the sound track marks with an effect (the action's start, after retiming). */
export type Mark = { kind: 'tick' | 'stamp' | 'cross'; a: Action };
export const MARKS: Mark[] = [];

/** Points of a drawn run, back in the coordinates the part was written in. */
export const local = (A: Art, pts: Pt[]): Pt[] => {
  const { shift, scale } = A.tl;
  return pts.map(([x, y]) => [(x - shift[0]) / scale, (y - shift[1]) / scale] as Pt);
};

/** Run fn with its origin moved to (dx, dy) of the current frame and scaled by s. */
export const at = (A: Art, dx: number, dy: number, fn: () => void, s = 1) => {
  const { shift, scale } = A.tl;
  A.tl.shift = [shift[0] + dx * scale, shift[1] + dy * scale];
  A.tl.scale = scale * s;
  fn();
  A.tl.shift = shift;
  A.tl.scale = scale;
};

type TOpts = Parameters<Art['text']>[3];
/** Text with its baseline starting at (x, y). */
export const say = (A: Art, t: Txt, x: number, y: number, paint: Paint, o: TOpts = {}) => A.text(t, x, y, { paint, ...o });
/** Text centred on cx, baseline at y. */
export const sayC = (A: Art, t: Txt, cx: number, y: number, paint: Paint, o: TOpts = {}) => A.text(t, cx - t.width / 2, y, { paint, ...o });
/** Text centred on (cx, cy) and turned by deg. */
export const sayRot = (A: Art, t: Txt, cx: number, cy: number, deg: number, paint: Paint, o: TOpts = {}) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const lx = -t.width / 2;
  const ly = t.cap / 2;
  return A.text(t, cx + lx * c - ly * s, cy + lx * s + ly * c, {
    paint,
    m: [c, s, -s, c],
    ...o,
  });
};

export const underline = (A: Art, x0: number, x1: number, y: number, color: string, w = 5) =>
  A.line(curve([x0, y], [x1, y - 4], 3), {
    w,
    color,
    opacity: 0.9,
    layer: 4.5,
    wobble: 1,
  });

// ------------------------------------------------------------------ marks

export const tick = (A: Art, x: number, y: number, s = 44, color = GREEN, dark = '#17602F') => {
  A.tl.group();
  const m = A.line(
    [
      [x - s * 0.55, y - s * 0.02],
      [x - s * 0.14, y + s * 0.42],
      [x + s * 0.62, y - s * 0.58],
    ],
    { w: s * 0.24, color, sharp: true, wobble: 0.5, step: 400, layer: 6 },
  );
  A.tl.stroke(move(local(A, m.runs[0].pts), 2.5, 3.5), {
    w: s * 0.24,
    color: dark,
    layer: 5.5,
    with: m,
  });
  MARKS.push({ kind: 'tick', a: m });
  return m;
};

export const crossX = (A: Art, c: Pt, r: number, w = 24) => {
  A.tl.group();
  const one = (a: Pt, b: Pt) => {
    const m = A.line([a, b], {
      w,
      color: '#E53935',
      layer: 2,
      wobble: 2,
      step: 110,
    });
    MARKS.push({ kind: 'cross', a: m });
    const pts = local(A, m.runs[0].pts);
    A.tl.stroke(move(pts, 4, 6), { w, color: '#7B0F14', layer: 1, with: m });
    A.tl.stroke(
      pts.slice(Math.floor(pts.length * 0.15), Math.floor(pts.length * 0.8)).map(([x, y]) => [x - 4, y - 5] as Pt),
      { w: w * 0.22, color: '#FF9D92', opacity: 0.9, layer: 3, with: m },
    );
  };
  one([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]);
  one([c[0] + r, c[1] - r], [c[0] - r, c[1] + r]);
};

/** Numbered badge, then the heading written next to it and underlined. */
export const heading = (A: Art, num: Txt, t: Txt, x: number, y: number) => {
  const badge = A.grab(() => A.badge(x, y, 54, num));
  pulse(badge, A.W([x, y]), 110, 0.12, 0, 16);
  A.tl.group();
  const base = y + t.cap / 2;
  A.text(t, x + 86, base, {
    paint: NAVY,
    shadow: { dx: 4, dy: 5, color: '#B8C2D2' },
  });
  A.line(curve([x + 88, base + 20], [x + 86 + t.width, base + 16], 3), {
    w: 5,
    color: NAVY,
    opacity: 0.85,
    layer: 4,
  });
};

export const checkbox = (A: Art, x: number, y: number, s = 44) =>
  A.line(roundRect(x - s / 2, y - s / 2, s, s, 8), {
    closed: true,
    w: 4.5,
    color: NAVY,
    wobble: 0.6,
    layer: 5,
  });

export const notEqual = (A: Art, cx: number, cy: number, s = 56) => {
  A.tl.group();
  A.outlines(
    [
      [
        [cx - s, cy - s * 0.32],
        [cx + s, cy - s * 0.32],
      ],
      [
        [cx - s, cy + s * 0.32],
        [cx + s, cy + s * 0.32],
      ],
    ],
    { w: 12, closed: false, color: NAVY, wobble: 0.8, layer: 5 },
  );
  const slash = A.line(
    [
      [cx + s * 0.42, cy - s * 0.85],
      [cx - s * 0.42, cy + s * 0.85],
    ],
    { w: 12, color: RED, wobble: 0.6, layer: 6 },
  );
  shake([slash], A.W([cx, cy]), 9, 80, 18);
};

// ------------------------------------------------------------------ paper things

export const dogEar = (x: number, y: number, w: number, h: number, e = 40) => ({
  poly: [
    [x, y],
    [x + w - e, y],
    [x + w, y + e],
    [x + w, y + h],
    [x, y + h],
  ] as Pt[],
  ear: [
    [x + w - e, y],
    [x + w - e, y + e],
    [x + w, y + e],
  ] as Pt[],
});

/** A sheet lying on the board: outline, paper colour, shadow, folded corner. */
export const sheet = (A: Art, poly: Pt[], ear?: Pt[], paint: Paint = lin('#FFFFFF', '#EAE3D6', 60)) => {
  A.tl.group();
  A.outlines(ear ? [poly, ear] : [poly], {
    w: 4.5,
    sharp: true,
    wobble: 1,
    layer: 5,
  });
  const pf = A.fill(poly, paint, { layer: 1 });
  A.fill(move(poly, 13, 15), SHADOW, { layer: 0, opacity: 0.16, with: pf });
  if (ear) A.fill(ear, lin('#F4EFE6', '#C9BFAC', 45), { layer: 2, W: 14, with: pf });
  return pf;
};

/** Lines of quick handwriting (not meant to be read). */
export const scrawl = (A: Art, x: number, y: number, widths: number[], gap: number, color = '#5A6B85', seed = 3, o: LineOpts = {}) => {
  const paths = widths.map((w, i) => {
    const pts: Pt[] = [];
    const yy = y + i * gap;
    let k = 0;
    for (let xx = x; xx <= x + w; xx += 4, k++) {
      const amp = 5 + 2.5 * Math.sin(k * 0.21 + seed + i);
      pts.push([xx, yy + Math.sin(k * 0.95 + i * 2 + seed) * amp - Math.abs(Math.sin(k * 0.33 + i)) * 4]);
    }
    return pts;
  });
  return A.outlines(paths, {
    w: 3,
    color,
    closed: false,
    wobble: 0.3,
    step: 40,
    layer: 4,
    ...o,
  });
};

export const signature = (A: Art, x: number, y: number, w: number, color = '#1F3F8F', o: LineOpts = {}) =>
  A.line(
    spline(
      [
        [x, y],
        [x + w * 0.1, y - 30],
        [x + w * 0.16, y + 6],
        [x + w * 0.27, y - 24],
        [x + w * 0.33, y + 10],
        [x + w * 0.47, y - 14],
        [x + w * 0.6, y + 8],
        [x + w * 0.78, y - 20],
        [x + w, y - 6],
      ],
      false,
      4,
    ),
    { w: 4, color, wobble: 0.5, step: 50, layer: 6, ...o },
  );

export const sticky = (A: Art, cx: number, cy: number, w: number, h: number, deg: number) => {
  const p = rotate(rectPts(cx - w / 2, cy - h / 2, w, h), deg, [cx, cy]);
  sheet(A, p, undefined, lin('#FFF7AE', '#F6D24A', 70));
  const tape = rotate(rectPts(cx - 60, cy - h / 2 - 18, 120, 36), deg - 4, [cx, cy - h / 2]);
  A.fill(tape, '#FFFFFF', { layer: 3, opacity: 0.55, W: 18, dur: 2 });
  A.line(tape, {
    closed: true,
    w: 2,
    color: '#B9B2A0',
    opacity: 0.8,
    layer: 3.5,
    sharp: true,
    wobble: 0.4,
  });
};

// ------------------------------------------------------------------ books and papers

/** Hard-cover book standing up: page block on top and right, cover, spine shadow, gloss. */
export const book = (A: Art, x: number, y: number, w: number, h: number, o: { cover: Paint; edge: string; frame?: string }) => {
  A.tl.group();
  const E: Pt = [24, -18];
  const TL: Pt = [x, y];
  const TR: Pt = [x + w, y];
  const BR: Pt = [x + w, y + h];
  const top: Pt[] = [TL, TR, add(TR, E), add(TL, E)];
  const right: Pt[] = [TR, add(TR, E), add(BR, E), BR];
  const cover = roundRect(x, y, w, h, 10);
  A.outlines([cover], { w: 5.5, wobble: 1.1, layer: 3.5 });
  A.outlines([top, right], { w: 4.5, sharp: true, layer: 1.5 });
  const pages = A.fill(top, lin('#FFF8E4', '#E6D2A6', 90), { layer: 1, W: 16 });
  A.fill(right, lin('#F7E9C9', '#C2A97B', 0), { layer: 1, W: 18, with: pages });
  A.hatch(right, {
    space: 6,
    angle: 90,
    w: 1.4,
    opacity: 0.45,
    inset: 2,
    layer: 1.2,
    color: '#8C7350',
    seed: 5,
  });
  A.line([add(TL, E), add(TR, E), add(BR, E)], {
    w: 6,
    color: o.edge,
    layer: 1.6,
    sharp: true,
    wobble: 0.6,
  });
  A.fill(cover, o.cover, { layer: 3 });
  A.fill(
    rectPts(x + 2, y + 6, w * 0.09, h - 12),
    {
      kind: 'lin',
      stops: [
        [0, o.edge, 0.65],
        [1, o.edge, 0],
      ],
      x1: 0,
      y1: 0.5,
      x2: 1,
      y2: 0.5,
    },
    { layer: 3.1, W: 16, dur: 2 },
  );
  if (o.frame)
    A.line(roundRect(x + w * 0.15, y + h * 0.07, w * 0.77, h * 0.86, 6), {
      closed: true,
      w: 3.5,
      color: o.frame,
      layer: 3.4,
      sharp: true,
      wobble: 0.8,
    });
  A.fill(
    band(
      [
        [x + 6, y + h * 0.4],
        [x + w * 0.52, y + 8],
      ],
      () => w * 0.045,
    ),
    '#FFFFFF',
    { layer: 3.3, opacity: 0.2, W: 16, dur: 3 },
  );
  return A.soft(x + w * 0.62, y + h + 4, w * 0.75, 18, 0.32);
};

/** The red land-use certificate from the draft, top-left corner of the cover at (x, y). */
export const redBook = (A: Art, x: number, y: number, s = 1) => at(A, x, y, () => at(A, -2390, -560, () => redBookAt(A)), s);

const redBookAt = (A: Art) => {
  const { tl } = A;
  // outside of the front cover: all of it swings open with the cover
  const cov: Action[] = [];
  const C = <T extends Action>(a: T) => {
    cov.push(a);
    return a;
  };
  let coverFill: Action | null = null;
  const all = A.grab(() => {
    tl.group();
    const E: Pt = [32, -24];
    const TL: Pt = [2390, 560];
    const TR: Pt = [2720, 560];
    const BR: Pt = [2720, 1000];
    const top: Pt[] = [TL, TR, add(TR, E), add(TL, E)];
    const right: Pt[] = [TR, add(TR, E), add(BR, E), BR];
    const cover = roundRect(2390, 560, 330, 440, 12);
    C(A.outlines([cover], { w: 6, wobble: 1.2, layer: 3.5 }));
    A.outlines([top, right], { w: 5, sharp: true, layer: 1.5 });
    const pages = A.fill(top, lin('#FFF8E4', '#E6D2A6', 90), {
      layer: 1,
      W: 22,
    });
    A.fill(right, lin('#F7E9C9', '#C2A97B', 0), {
      layer: 1,
      W: 26,
      with: pages,
    });
    A.hatch(right, {
      space: 6,
      angle: 90,
      w: 1.6,
      opacity: 0.45,
      inset: 2,
      layer: 1.2,
      color: '#8C7350',
      seed: 5,
    });
    A.line([add(TL, E), add(TR, E), add(BR, E)], {
      w: 7,
      color: '#7D1F16',
      layer: 1.6,
      sharp: true,
      wobble: 0.6,
    });
    coverFill = C(A.fill(cover, lin('#E65C4C', '#9E2219', 55), { layer: 3 }));
    C(
      A.fill(
        rectPts(2392, 566, 30, 428),
        {
          kind: 'lin',
          stops: [
            [0, '#5E140E', 0.6],
            [1, '#5E140E', 0],
          ],
          x1: 0,
          y1: 0.5,
          x2: 1,
          y2: 0.5,
        },
        { layer: 3.1, W: 20, dur: 2 },
      ),
    );
    C(
      A.line(
        [
          [2422, 574],
          [2422, 988],
        ],
        { w: 2.5, opacity: 0.45, layer: 3.6, step: 200 },
      ),
    );
    C(
      A.line(roundRect(2436, 592, 258, 376, 8), {
        closed: true,
        w: 4,
        color: '#EFC45A',
        layer: 3.4,
        sharp: true,
        wobble: 0.8,
      }),
    );
    const em: Pt = [2565, 690];
    const emOut = ellipsePts(em[0], em[1], 62, 62, -90, 40);
    const emIn = ellipsePts(em[0], em[1], 45, 45, -90, 32);
    C(A.outlines([emOut], { w: 4, wobble: 0.8, layer: 4.5 }));
    C(
      A.fill(
        emOut,
        rad(
          [
            [0, '#FFF2BE'],
            [0.6, '#EBC052'],
            [1, '#AE7A1E'],
          ],
          0.38,
          0.32,
          0.75,
        ),
        { layer: 4 },
      ),
    );
    const emRed = C(A.fill(emIn, lin('#D83C2D', '#9A1E16', 60), { layer: 4.1 }));
    C(
      A.fill(star(em[0], em[1], 30, 12), '#F8DA7C', {
        layer: 4.2,
        W: 14,
        with: emRed,
      }),
    );
    C(
      A.line(emIn, {
        closed: true,
        w: 2.5,
        color: '#8A5A12',
        layer: 4.3,
        wobble: 0.5,
      }),
    );
    C(
      A.text(T.gcn1, em[0] - T.gcn1.width / 2, 812, {
        paint: '#F6D16E',
        shadow: { dx: 1.5, dy: 2, color: '#6B140E' },
      }),
    );
    C(
      A.text(T.gcn2, em[0] - T.gcn2.width / 2, 850, {
        paint: '#F6D16E',
        shadow: { dx: 1.5, dy: 2, color: '#6B140E' },
      }),
    );
    C(
      A.fill(
        band(
          [
            [2396, 726],
            [2554, 566],
          ],
          () => 15,
        ),
        '#FFFFFF',
        { layer: 3.3, opacity: 0.2, W: 20, dur: 3 },
      ),
    );
    C(
      A.fill(
        band(
          [
            [2396, 780],
            [2604, 566],
          ],
          () => 5,
        ),
        '#FFFFFF',
        { layer: 3.3, opacity: 0.18, W: 10, dur: 2 },
      ),
    );
    A.soft(2650, 1004, 310, 30, 0.34);
  });
  bookOpens(A, all, cov, coverFill!);
};

/** Book seen in the board's oblique view (depth runs up and to the right): the cover and the pages turn about
 *  the spine toward the viewer, so a turned leaf narrows, shears down and shows its back once past edge-on. */
const KX = 0.24;
const KY = 0.18;
const leafAt = (spine: Pt, deg: number): Mat => {
  const r = (deg * Math.PI) / 180;
  return around(spine, Math.cos(r) - KX * Math.sin(r), KY * Math.sin(r), 0, 1);
};
const faceUp = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return Math.cos(r) - KX * Math.sin(r) >= 0;
};

/** The red book, once drawn, opens: the cover swings out, a page turns to the land plot, both close; on a loop. */
const bookOpens = (A: Art, all: Action[], cov: Action[], partner: Action) => {
  const spine = A.W([2390, 560]);
  const cover = roundRect(2390, 560, 330, 440, 12);
  const leaf = roundRect(2394, 566, 318, 428, 6);
  const ink = '#5A6B85';
  const P = 164;
  const coverDeg = (t: number) =>
    keys(t % P, [
      [0, 0],
      [22, 112],
      [90, 112],
      [112, 0],
    ]);
  const leafDeg = (t: number) =>
    keys(t % P, [
      [0, 0],
      [32, 0],
      [54, 102],
      [70, 102],
      [90, 0],
    ]);
  // page two, under the turning leaf: the land plot, with its seal
  const base = A.props(partner, (w) => {
    A.fill(leaf, lin('#FFF9F1', '#F0D9C5', 60), { layer: 1.7, W: 40, ...w });
    A.line(curve([2473, 612], [2633, 610], 2), {
      w: 6,
      color: '#C62828',
      layer: 1.71,
      wobble: 0.5,
      ...w,
    });
    scrawl(A, 2432, 652, [250, 205], 36, ink, 21, { layer: 1.71, ...w });
    const plot: Pt[] = [
      [2450, 748],
      [2652, 730],
      [2670, 902],
      [2462, 922],
    ];
    A.fill(plot, lin('#FFD08A', '#F28C28', 60), { layer: 1.72, W: 30, ...w });
    A.hatch(plot, {
      space: 12,
      angle: 45,
      w: 2,
      color: '#C2410C',
      opacity: 0.4,
      layer: 1.725,
      seed: 41,
      ...w,
    });
    A.outlines([plot], {
      w: 4,
      color: '#D9480F',
      sharp: true,
      wobble: 0.6,
      layer: 1.73,
      ...w,
    });
    const seal = ellipsePts(2648, 955, 24, 24, -90, 24);
    A.fill(seal, '#D32F2F', { layer: 1.72, opacity: 0.14, W: 14, ...w });
    A.outlines([seal], {
      w: 3,
      color: '#D32F2F',
      wobble: 0.5,
      layer: 1.73,
      opacity: 0.85,
      ...w,
    });
    A.outlines([leaf], { w: 4, wobble: 0.8, layer: 1.74, ...w });
  });
  // inside of the cover
  const lining = A.props(partner, (w) => {
    A.fill(cover, lin('#F8D8CE', '#DB9A8C', 0), { layer: 1.8, W: 40, ...w });
    A.line(roundRect(2412, 584, 286, 392, 8), {
      closed: true,
      w: 3,
      color: '#E9B3A6',
      layer: 1.82,
      sharp: true,
      wobble: 0.6,
      ...w,
    });
    A.outlines([cover], { w: 5.5, wobble: 1, layer: 1.84, ...w });
  });
  // the leaf that turns: first page (emblem, title, lines, signature) and its back
  const front = A.props(partner, (w) => {
    A.fill(leaf, lin('#FFF9F2', '#F2D8C9', 60), { layer: 1.9, W: 40, ...w });
    const e = ellipsePts(2553, 642, 34, 34, -90, 28);
    A.fill(
      e,
      rad([
        [0, '#FFD970'],
        [0.6, '#E53935'],
        [1, '#A31B1B'],
      ]),
      { layer: 1.91, W: 16, ...w },
    );
    A.fill(star(2553, 642, 17, 7), '#FFE08A', { layer: 1.915, W: 8, ...w });
    A.outlines([e], { w: 3, color: '#8A5A12', wobble: 0.4, layer: 1.92, ...w });
    A.line(curve([2463, 712], [2643, 710], 2), {
      w: 6,
      color: '#C62828',
      layer: 1.92,
      wobble: 0.5,
      ...w,
    });
    scrawl(A, 2430, 756, [270, 236, 258, 180], 38, ink, 27, {
      layer: 1.92,
      ...w,
    });
    signature(A, 2580, 950, 104, '#1F3F8F', { layer: 1.925, ...w });
    A.outlines([leaf], { w: 4, wobble: 0.8, layer: 1.94, ...w });
  });
  const back = A.props(partner, (w) => {
    A.fill(leaf, lin('#FBEDE3', '#E3C3B2', 120), { layer: 1.95, W: 40, ...w });
    scrawl(A, 2440, 640, [240, 260, 220, 250, 160], 44, '#BCA79C', 33, {
      layer: 1.96,
      opacity: 0.7,
      ...w,
    });
    A.outlines([leaf], { w: 4, wobble: 0.8, layer: 1.97, ...w });
  });
  // the cover darkens as it turns away from the light, the leaf a little less
  const [coverShade] = A.props(partner, (w) => A.fill(cover, '#3A0B07', { layer: 6.5, W: 40, ...w }));
  const [leafShade] = A.props(partner, (w) => A.fill(leaf, '#4A2A1A', { layer: 1.935, W: 40, ...w }));
  const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);

  loop({
    acts: cov,
    after: all,
    m: (t) => leafAt(spine, coverDeg(t)),
    op: (t) => (faceUp(coverDeg(t)) ? 1 : 0),
  });
  loop({
    acts: [coverShade],
    after: all,
    prop: true,
    m: (t) => leafAt(spine, coverDeg(t)),
    op: (t) => (faceUp(coverDeg(t)) ? 0.5 * sin(coverDeg(t)) : 0),
  });
  loop({
    acts: lining,
    after: all,
    prop: true,
    m: (t) => leafAt(spine, coverDeg(t)),
    op: (t) => (faceUp(coverDeg(t)) ? 0 : 1),
  });
  loop({ acts: base, after: all, prop: true });
  loop({
    acts: front,
    after: all,
    prop: true,
    m: (t) => leafAt(spine, leafDeg(t)),
    op: (t) => (faceUp(leafDeg(t)) ? 1 : 0),
  });
  loop({
    acts: [leafShade],
    after: all,
    prop: true,
    m: (t) => leafAt(spine, leafDeg(t)),
    op: (t) => (faceUp(leafDeg(t)) ? 0.35 * sin(leafDeg(t)) : 0),
  });
  loop({
    acts: back,
    after: all,
    prop: true,
    m: (t) => leafAt(spine, leafDeg(t)),
    op: (t) => (faceUp(leafDeg(t)) ? 0 : 1),
  });
};

/** Small flat red book (icons on screens, in hands). */
export const miniBook = (A: Art, x: number, y: number, w: number, h: number, deg = 0, own = false) => {
  const c: Pt = [x + w / 2, y + h / 2];
  if (own) {
    A.tl.group();
    A.soft(c[0] + 6, y + h + 3, w * 0.62, 9, 0.3);
  }
  const R = (p: Pt[]) => rotate(p, deg, c);
  const cover = R(roundRect(x, y, w, h, 5));
  A.outlines([cover], { w: 3.5, wobble: 0.5, layer: 5 });
  A.fill(cover, lin('#EC6A58', '#A3261C', 55), { layer: 2, W: 14 });
  A.fill(R(ellipsePts(c[0], y + h * 0.36, w * 0.17, w * 0.17, -90, 16)), '#F3C95A', { layer: 2.5, W: 8, dur: 2 });
  A.line(R(roundRect(x + w * 0.14, y + h * 0.08, w * 0.72, h * 0.84, 3)), {
    closed: true,
    w: 2,
    color: '#F3C95A',
    layer: 2.6,
    sharp: true,
    wobble: 0.3,
  });
};

export const magnifier = (A: Art, cx: number, cy: number, s = 1, q = false) => at(A, cx, cy, () => magnifierAt(A, q), s);

const magnifierAt = (A: Art, q: boolean) => {
  A.tl.group();
  const ringO = ellipsePts(0, 0, 120, 120, -90, 64);
  const ringI = ellipsePts(0, 0, 97, 97, -90, 56);
  const u: Pt = [Math.SQRT1_2, Math.SQRT1_2];
  const on = (d: number): Pt => [u[0] * d, u[1] * d];
  const collar = band([on(114), on(150)], () => 23);
  const g0 = on(150);
  const g1 = on(290);
  const grip: Pt[] = [
    [g0[0] - u[1] * 21, g0[1] + u[0] * 21],
    ...arcPts(g1[0], g1[1], 21, 21, 135, -45),
    [g0[0] + u[1] * 21, g0[1] - u[0] * 21],
  ];
  A.outlines([ringO, ringI], { w: 5, wobble: 1, layer: 5 });
  A.outlines([collar, grip], { w: 4.5, sharp: true, wobble: 0.8, layer: 5 });
  A.fill(ringI, lin('#E8F7FE', '#98CFE9', 45), { layer: 1, opacity: 0.5 });
  const ringF = A.fill([ringO, ringI], lin('#F6F8FA', '#5B6672', 45, '#B6BFC9'), { layer: 2, evenOdd: true, W: 40 });
  A.fill(collar, lin('#F0F3F6', '#5F6A76', 135), {
    layer: 2,
    W: 22,
    with: ringF,
  });
  A.fill(
    grip,
    {
      kind: 'lin',
      stops: [
        [0, '#9A6B50'],
        [0.4, '#6A4532'],
        [1, '#24160F'],
      ],
      x1: 0.15,
      y1: 0.85,
      x2: 0.85,
      y2: 0.15,
    },
    { layer: 2 },
  );
  if (q)
    A.text(T.q, -T.q.width / 2, T.q.cap / 2, {
      paint: RED,
      dur: 10,
      layer: 1.5,
    });
  const glint = A.line(arcPts(0, 0, 78, 78, 200, 250), {
    w: 10,
    color: '#FFFFFF',
    opacity: 0.85,
    layer: 3,
    wobble: 0.4,
  });
  A.line(arcPts(0, 0, 78, 78, 258, 268), {
    w: 10,
    color: '#FFFFFF',
    opacity: 0.85,
    layer: 3,
    wobble: 0.2,
    with: glint,
  });
  A.line(
    [on(170), on(282)].map(([x, y]) => [x - 9, y + 9] as Pt),
    { w: 5, color: '#E2BFA8', opacity: 0.6, layer: 3, wobble: 0.4 },
  );
  A.soft(180, 197, 92, 16, 0.32);
};

// ------------------------------------------------------------------ money

/** Stack of banknote bundles in oblique view; label is printed on the top note. */
export const cash = (A: Art, o: Pt, w: number, h: number, D: Pt, label?: Txt, seed = 8) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const bx = box(o, w, h, D);
  A.outlines([bx.front, bx.top, bx.side], { w: 4.5, sharp: true, layer: 5 });
  A.fill(bx.front, lin('#62C6B7', '#2C8075', 90), { layer: 1 });
  const sideF = A.fill(bx.side, lin('#2E8A7E', '#174F48', 0), {
    layer: 1,
    W: 26,
  });
  A.fill(bx.top, lin('#B2EDE2', '#5FC0B1', 30), { layer: 1, with: sideF });
  A.hatch(bx.front, {
    space: 5,
    angle: 0,
    w: 1.3,
    color: '#E6FBF7',
    opacity: 0.55,
    inset: 3,
    layer: 2,
    seed,
  });
  A.hatch(bx.side, {
    space: 5,
    angle: (Math.atan2(D[1], D[0]) * 180) / Math.PI,
    w: 1.3,
    color: '#D2F1EC',
    opacity: 0.35,
    inset: 3,
    layer: 2,
    seed: seed + 1,
  });
  const seams = [1 / 3, 2 / 3].map((f) => {
    const yy = o[1] - h * f;
    return [
      [o[0], yy],
      [o[0] + w, yy],
      [o[0] + w + D[0], yy + D[1]],
    ] as Pt[];
  });
  A.outlines(seams, { w: 3, closed: false, sharp: true, layer: 5 });
  const b0 = 0.5;
  const b1 = 0.62;
  const bandFront = rectPts(o[0] + w * b0, o[1] - h, w * (b1 - b0), h);
  const bandTop: Pt[] = [bx.at(b0, 0), bx.at(b1, 0), bx.at(b1, 1), bx.at(b0, 1)];
  const bandF = A.fill([bandFront, bandTop], lin('#FFF7E2', '#DCCBA2', 90), {
    layer: 3,
    W: 18,
  });
  A.outlines([bandFront, bandTop], {
    w: 2.5,
    sharp: true,
    wobble: 0.5,
    layer: 5,
  });
  const oval = ellipsePts(0, 0, 1, 1, 0, 24).map(([c, s]) => bx.at(0.82 + 0.08 * c, 0.5 + 0.26 * s));
  A.fill(oval, '#D6F5EF', { layer: 3.5, W: 12, with: bandF });
  A.outlines([[bx.at(0.035, 0.12), bx.at(0.965, 0.12), bx.at(0.965, 0.88), bx.at(0.035, 0.88)], oval], {
    w: 2.2,
    color: '#2A7A6F',
    sharp: true,
    wobble: 0.4,
    layer: 4,
  });
  if (label) {
    const dl = Math.hypot(D[0], D[1]);
    const t0 = bx.at(0.06, 0.24);
    A.text(label, t0[0], t0[1], {
      paint: '#1E6157',
      m: [1, 0, -D[0] / dl, -D[1] / dl],
      layer: 4.5,
    });
  }
  const shadow = A.soft(o[0] + (w + D[0]) * 0.5, o[1] + 6, (w + D[0]) * 0.56, 16, 0.34);
  return {
    bx,
    shadow,
    body: A.tl.actions.slice(i0).filter((a) => a !== shadow),
  };
};

/** A banknote flying off, with little wings. */
export const flyingBill = (A: Art, cx: number, cy: number, deg: number, wings = true) => {
  const R = (p: Pt[]) => rotate(move(p, cx, cy), deg, [cx, cy]);
  const bill = R(rectPts(-75, -36, 150, 72));
  const inner = R(rectPts(-64, -26, 128, 52));
  const oval = R(ellipsePts(34, 0, 14, 20, 0, 16));
  let wing: Action[] = [];
  const acts = A.grab(() => {
    A.tl.group();
    if (wings) {
      const wl: Pt[] = [
        [-10, -35],
        [-36, -76],
        [-84, -104],
        [-132, -102],
        [-108, -87],
        [-122, -73],
        [-92, -64],
        [-104, -51],
        [-64, -44],
        [-36, -36],
      ];
      const wr = wl.map(([x, y]) => [-x, y] as Pt);
      wing = A.grab(() => {
        A.outlines([R(wl), R(wr)], {
          w: 3.5,
          sharp: true,
          wobble: 0.5,
          layer: 5,
        });
        A.fill([R(wl), R(wr)], lin('#FFFFFF', '#C9D3DD', 80), {
          layer: 1,
          W: 16,
        });
        A.outlines(
          [
            R([
              [-30, -52],
              [-80, -86],
            ]),
            R([
              [-44, -45],
              [-98, -68],
            ]),
            R([
              [30, -52],
              [80, -86],
            ]),
            R([
              [44, -45],
              [98, -68],
            ]),
          ],
          { w: 2, closed: false, color: '#8A97A6', wobble: 0.3, layer: 4 },
        );
      });
    }
    A.outlines([bill], { w: 4, sharp: true, layer: 5 });
    A.fill(bill, lin('#A8E8DC', '#49A898', 30), { layer: 2, W: 24 });
    A.outlines([inner, oval], {
      w: 2.2,
      color: '#2A7A6F',
      sharp: true,
      wobble: 0.4,
      layer: 4.5,
    });
  });
  // flight: it rises and dips with a little roll (things that trail it can join `bob`), and the wings beat
  const c = A.W([cx, cy]);
  const bob = loop({
    acts: [...acts],
    m: (t) => mul(slide(0, -9 * wave(t, 52) * ramp(t)), turn(3.5 * wave(t + 9, 52) * ramp(t), c)),
  });
  if (wing.length) {
    const root = A.W(R([[0, -36]])[0]);
    const r = (deg * Math.PI) / 180;
    const cs = Math.cos(r);
    const sn = Math.sin(r);
    // squash along the note's own up axis, so both wings fold toward its top edge
    loop({
      acts: wing,
      after: acts,
      m: (t) => {
        const k = 1 - 0.5 * swell(t, 14);
        return around(root, cs * cs + sn * sn * k, cs * sn * (1 - k), cs * sn * (1 - k), sn * sn + cs * cs * k);
      },
    });
  }
  return { acts, bob };
};

/** Short speed lines behind something that moves along `dir` (unit vector). */
export const speedLines = (A: Art, p: Pt, dir: Pt, n = 3, len = 70) => {
  const nrm: Pt = [-dir[1], dir[0]];
  const paths = Array.from({ length: n }, (_, i) => {
    const off = (i - (n - 1) / 2) * 26;
    const a: Pt = [p[0] + nrm[0] * off - dir[0] * (i % 2) * 18, p[1] + nrm[1] * off - dir[1] * (i % 2) * 18];
    return [a, [a[0] - dir[0] * len, a[1] - dir[1] * len]] as Pt[];
  });
  A.tl.group();
  return A.outlines(paths, {
    w: 4,
    closed: false,
    opacity: 0.7,
    wobble: 0.5,
    layer: 5,
  });
};

// ------------------------------------------------------------------ people

export type Who = { shirt: [string, string]; hair: string; long?: boolean };
export const MAN: Who = { shirt: ['#7DB3E3', '#2C5A93'], hair: '#33241B' };
export const WOMAN: Who = {
  shirt: ['#F7A596', '#C44A3A'],
  hair: '#3E2418',
  long: true,
};

/** Head-and-shoulders figure, bottom of the shirt on `base`. `extra` draws in front of it (P maps figure coords). */
/** `lean`: the head leans this many degrees and back (toward someone); otherwise it rocks gently. */
export const person = (
  A: Art,
  cx: number,
  base: number,
  who: Who,
  s = 1,
  extra?: (P: (x: number, y: number) => Pt) => void,
  lean?: number,
) => {
  const P = (x: number, y: number): Pt => [cx + x * s, base + y * s];
  const head: Action[] = [];
  const H = <T extends Action>(a: T) => {
    head.push(a);
    return a;
  };
  let eyesA: Action | null = null;
  const all = A.grab(() => {
    A.tl.group();
    const hc = P(0, -232);
    const head = ellipsePts(hc[0], hc[1], 46 * s, 52 * s, -90, 40);
    const body = spline(
      [P(-104, 0), P(-101, -64), P(-88, -122), P(-50, -156), P(0, -164), P(50, -156), P(88, -122), P(101, -64), P(104, 0)],
      false,
      5,
    );
    const neck: Pt[] = [P(-16, -194), P(16, -194), P(17, -158), P(-17, -158)];
    const hairTop: Pt[] = [
      ...arcPts(hc[0], hc[1] - 3 * s, 51 * s, 58 * s, 178, 362, 5),
      P(47, -238),
      P(26, -256),
      P(2, -247),
      P(-22, -262),
      P(-47, -240),
    ];
    const back: Pt[] = [P(68, -148), ...arcPts(hc[0], hc[1] - 2 * s, 62 * s, 64 * s, 28, -208, 6), P(-68, -148), P(-30, -172), P(30, -172)];
    const outl = who.long ? [back, head, hairTop] : [head, hairTop];
    H(A.outlines(outl, { w: 4.5, wobble: 0.6, layer: 5 }));
    A.outlines([body, neck], { w: 4.5, wobble: 0.8, layer: 4.8 });
    if (who.long) H(A.fill(back, lin('#6A3E28', who.hair, 90), { layer: 0.6, W: 22 }));
    A.fill(body, lin(who.shirt[0], who.shirt[1], 70), { layer: 1 });
    A.fill(neck, '#E0A57C', { layer: 1.2, W: 14, dur: 2 });
    H(A.fill(head, SKIN, { layer: 2 }));
    H(A.fill(hairTop, lin('#6A4A38', who.hair, 80), { layer: 2.5, W: 22 }));
    A.line([P(-22, -158), P(0, -130), P(22, -158)], {
      w: 3.5,
      layer: 4.9,
      sharp: true,
      wobble: 0.4,
    });
    A.line(spline([P(-86, -110), P(-60, -146), P(-28, -158)], false, 4), {
      w: 5,
      color: '#FFFFFF',
      opacity: 0.45,
      layer: 3,
      wobble: 0.3,
    });
    const eyes = [ellipsePts(...P(-16, -222), 4.5 * s, 6.5 * s, 0, 12), ellipsePts(...P(16, -222), 4.5 * s, 6.5 * s, 0, 12)];
    const e = H(A.fill(eyes, DARK, { layer: 3, W: 6, dur: 2 }));
    eyesA = e;
    H(
      A.fill([ellipsePts(...P(-28, -203), 9 * s, 6 * s, 0, 12), ellipsePts(...P(28, -203), 9 * s, 6 * s, 0, 12)], '#F08C7E', {
        layer: 2.8,
        opacity: 0.45,
        W: 8,
        with: e,
      }),
    );
    H(
      A.line(arcPts(hc[0], hc[1] + 12 * s, 15 * s, 9 * s, 25, 155, 4), {
        w: 3.5,
        layer: 3.2,
        wobble: 0.3,
      }),
    );
    if (extra) extra(P);
  });
  // alive: the head tilts about the neck, the eyes blink now and then (each person on its own beat)
  const neck = A.W(P(0, -176));
  const P1 = 150;
  loop({
    acts: head,
    after: all,
    m: (t) => turn(lean !== undefined ? lean * swell(t, P1) : 1.8 * wave(t, P1) * ramp(t), neck),
  });
  const eyeLine = A.W(P(0, -222));
  const beat = 24 + (Math.abs(Math.round(cx * 7)) % 60);
  loop({
    acts: [eyesA!],
    after: all,
    m: (t) => grow(1, eyeLine, 1 - 0.9 * bump(t, 118, beat, 7)),
  });
  return all;
};

// ------------------------------------------------------------------ buildings

/** House from the draft (lawn included), its front-left foot at (x, y). */
export const house = (A: Art, x: number, y: number, s = 1, inWindow = false) =>
  at(A, x, y, () => at(A, -200, -840, () => houseAt(A, inWindow)), s);

const houseAt = (A: Art, inWindow: boolean) => {
  const { tl } = A;
  const i0 = tl.actions.length;
  let someone: Action | null = null;
  const zLawn = tl.group();
  tl.group();
  const FL: Pt = [200, 840];
  const FR: Pt = [470, 840];
  const ER: Pt = [470, 600];
  const AP: Pt = [335, 462];
  const EL: Pt = [200, 600];
  const D: Pt = [200, -100];
  const front: Pt[] = [FL, FR, ER, AP, EL];
  const side: Pt[] = [FR, add(FR, D), add(ER, D), ER];
  const R0: Pt = [335, 446];
  const R1: Pt = [502, 618];
  const roof: Pt[] = [R0, R1, add(R1, D), add(R0, D)];
  const fascia: Pt[][] = [
    [R0, R1, [R1[0], R1[1] + 16], [R0[0], R0[1] + 16]],
    [R0, [R0[0], R0[1] + 16], [168, 634], [168, 618]],
  ];
  const chim: Pt[][] = [
    [
      [486, 356],
      [526, 356],
      [526, 459],
      [486, 418],
    ],
    [
      [526, 356],
      [546, 346],
      [546, 449],
      [526, 459],
    ],
  ];
  const chimTop: Pt[] = [
    [486, 356],
    [526, 356],
    [546, 346],
    [506, 346],
  ];
  const door = rectPts(305, 728, 60, 112);
  const win1 = rectPts(222, 666, 60, 56);
  const win2 = rectPts(388, 666, 60, 56);
  const gable = ellipsePts(335, 545, 26, 26, -90, 28);
  const sw = (t: number, h: number): Pt => [470 + 200 * t, 840 - 100 * t - h];
  const sideWin: Pt[] = [sw(0.28, 125), sw(0.7, 125), sw(0.7, 205), sw(0.28, 205)];

  A.outlines([front, side], { w: 6, sharp: true, layer: 1.2 });
  A.outlines([roof, ...fascia], { w: 6, sharp: true, layer: 2.5 });
  A.outlines([...chim, chimTop], { w: 5, sharp: true, layer: 2.8 });
  A.outlines([door, win1, win2, gable, sideWin], {
    w: 4.5,
    sharp: true,
    layer: 1.6,
  });
  A.fill(front, lin('#FFF4DC', '#EFD09C', 65), { layer: 1 });
  A.fill(side, lin('#E0B57A', '#B07E4B', 15), { layer: 1 });
  const roofFill = A.fill(roof, lin('#F07049', '#AA331D', 30, '#D64D2E'), {
    layer: 2,
  });
  A.fill(fascia, '#7A2414', { layer: 2.4, W: 18, with: roofFill });
  const chimFill = A.fill(chim, lin('#CC6A42', '#76301B', 0), {
    layer: 2.6,
    W: 24,
  });
  A.fill(chimTop, '#3A170D', { layer: 2.7, W: 12, with: chimFill });
  const glass = A.fill([win1, win2, gable, sideWin], lin('#E6F6FD', '#7FB8D8', 60), { layer: 1.4, W: 30 });
  A.fill(door, lin('#A86E49', '#5E361C', 80), {
    layer: 1.4,
    W: 34,
    with: glass,
  });
  if (inWindow) {
    // someone is home: a silhouette behind the right window
    const head = ellipsePts(418, 688, 13, 15, -90, 20);
    const sh: Pt[] = [
      [394, 722],
      [398, 706],
      [418, 699],
      [438, 706],
      [442, 722],
    ];
    someone = A.fill([head, sh], '#2B3A55', {
      layer: 1.5,
      opacity: 0.85,
      W: 12,
      dur: 3,
    });
  }
  A.fill(
    [
      [AP, ER, [ER[0], ER[1] + 28], [AP[0], AP[1] + 28]],
      [AP, EL, [EL[0], EL[1] + 28], [AP[0], AP[1] + 28]],
    ],
    '#7A4A1C',
    { layer: 1.05, opacity: 0.32, W: 22, dur: 3 },
  );
  A.hatch(side, {
    space: 13,
    angle: 62,
    w: 2.4,
    opacity: 0.3,
    inset: 6,
    layer: 1.3,
    seed: 3,
  });
  A.outlines(
    [
      [
        [252, 666],
        [252, 722],
      ],
      [
        [222, 694],
        [282, 694],
      ],
      [
        [418, 666],
        [418, 722],
      ],
      [
        [388, 694],
        [448, 694],
      ],
      [
        [335, 519],
        [335, 571],
      ],
      [
        [309, 545],
        [361, 545],
      ],
      [lerp(sideWin[0], sideWin[1], 0.5), lerp(sideWin[3], sideWin[2], 0.5)],
      rectPts(315, 742, 40, 36),
      rectPts(315, 792, 40, 36),
    ],
    { w: 3, closed: false, sharp: true, wobble: 0.6, layer: 1.7 },
  );
  A.outlines(
    [
      [
        [232, 714],
        [262, 674],
      ],
      [
        [320, 560],
        [340, 530],
      ],
    ],
    {
      w: 5,
      closed: false,
      color: '#FFFFFF',
      opacity: 0.85,
      wobble: 0.3,
      layer: 1.65,
    },
  );
  A.fill(ellipsePts(356, 790, 5, 5, 0, 12), '#E9B949', {
    layer: 1.75,
    W: 10,
    with: glass,
  });
  const lawn = ellipsePts(480, 822, 410, 96, 180);
  A.line(lawn, {
    closed: true,
    w: 5,
    step: 120,
    wobble: 2.4,
    zAt: zLawn,
    layer: 5,
  });
  A.fill(lawn, lin('#BCE082', '#67A040', 90), { zAt: zLawn, layer: 1 });
  A.fill(
    [
      [FR, add(FR, D), [780, 778], [580, 878]],
      [FL, FR, [FR[0] + 8, FR[1] + 12], [FL[0] + 4, FL[1] + 10]],
    ],
    '#2C4A18',
    { zAt: zLawn, layer: 2, opacity: 0.3, W: 40, dur: 3 },
  );
  const tuft = (x: number, y: number): Pt[] => [
    [x - 12, y - 12],
    [x - 4, y],
    [x, y - 17],
    [x + 5, y],
    [x + 13, y - 11],
  ];
  A.outlines([tuft(170, 862), tuft(290, 895), tuft(620, 896), tuft(748, 852)], {
    w: 3.5,
    closed: false,
    color: '#355E1F',
    wobble: 0.5,
    zAt: zLawn,
    layer: 5.5,
  });
  const all = tl.actions.slice(i0);
  const k = tl.scale;
  // someone walks about behind the window
  if (someone)
    loop({
      acts: [someone],
      after: all,
      m: (t) => slide(4.5 * k * wave(t, 130) * ramp(t), 0),
    });
  // smoke: puffs leave the chimney, drift up, swell and fade
  const top = A.W([516, 336]);
  for (let i = 0; i < 3; i++) {
    const puff = A.props(chimFill, (w) => {
      const c = ellipsePts(516, 336, 15, 13, -90, 20);
      A.fill(c, lin('#FFFFFF', '#D5D9E0', 70), { layer: 2.9, W: 14, ...w });
      A.outlines([c], {
        w: 3,
        color: '#8A919C',
        opacity: 0.8,
        wobble: 0.5,
        layer: 2.95,
        ...w,
      });
    });
    const v = (t: number) => ((t + i * 22) % 66) / 66;
    loop({
      acts: puff,
      after: all,
      prop: true,
      m: (t) => mul(slide(16 * k * Math.sin(v(t) * 4.2), -118 * k * v(t)), grow(1 + 1.5 * v(t), top)),
      op: (t) => ramp(t, 30) * smooth(v(t) / 0.14) * (1 - v(t)) ** 1.3,
    });
  }
};

/** Bank with columns; label on the beam. */
export const bank = (A: Art, cx: number, base: number, w: number, label?: Txt) => {
  A.tl.group();
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const colH = 150;
  const colTop = base - 30 - colH;
  const step1 = rectPts(x0 - 16, base - 16, w + 32, 16);
  const step2 = rectPts(x0 - 4, base - 30, w + 8, 14);
  const ent = rectPts(x0 - 8, colTop - 32, w + 16, 32);
  const ped: Pt[] = [
    [x0 - 18, colTop - 32],
    [cx, colTop - 32 - 82],
    [x1 + 18, colTop - 32],
  ];
  const cw = 26;
  const cols = [0, 1, 2, 3].map((i) => rectPts(x0 + 16 + (i * (w - 32 - cw)) / 3, colTop, cw, colH));
  A.outlines([step1, step2, ent, ped], { w: 4.5, sharp: true, layer: 5 });
  A.outlines(cols, { w: 3.5, sharp: true, layer: 5 });
  A.fill(rectPts(x0, colTop, w, colH), lin('#8D877C', '#5B564E', 90), {
    layer: 0.5,
    W: 30,
    dur: 3,
  });
  const sf = A.fill([step1, step2, ent], lin('#F7F4EE', '#B9B3A6', 80), {
    layer: 1,
    W: 16,
  });
  A.fill(ped, lin('#F7F4EE', '#A39C8E', 70), { layer: 1, W: 26, with: sf });
  A.fill(cols, lin('#FFFFFF', '#A7A195', 0), { layer: 1, W: 12 });
  A.line(ellipsePts(cx, colTop - 62, 15, 15, -90, 18), {
    closed: true,
    w: 3.5,
    color: '#B8860B',
    layer: 5.5,
    wobble: 0.3,
  });
  if (label)
    A.text(label, cx - label.width / 2, colTop - 16 + label.cap / 2, {
      paint: '#5A4E3A',
      layer: 6,
    });
  A.soft(cx + 12, base + 4, w * 0.64, 14, 0.3);
};

/** Government office in oblique view: windows, door, sign board with two lines, flag on the roof. */
export const office = (A: Art, x: number, base: number, w: number, h: number, l1: Txt, l2: Txt) => {
  A.tl.group();
  const D: Pt = [64, -40];
  const bx = box([x, base], w, h, D);
  A.outlines([bx.front, bx.side, bx.top], { w: 5, sharp: true, layer: 5 });
  A.fill(bx.front, lin('#FFF6E2', '#E4D2AA', 80), { layer: 1 });
  const sf = A.fill(bx.side, lin('#D8C090', '#A88B58', 0), { layer: 1, W: 30 });
  A.fill(bx.top, lin('#C9CDD3', '#8E959E', 30), { layer: 1, with: sf });
  A.hatch(bx.side, {
    space: 12,
    angle: 70,
    w: 2,
    opacity: 0.25,
    inset: 5,
    layer: 1.3,
    seed: 6,
  });
  const wins: Pt[][] = [];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 4; c++) wins.push(rectPts(x + 24 + (c * (w - 48 - 44)) / 3, base - h + 96 + r * 66, 44, 44));
  const sideWins = [0, 1].map((r) => {
    const y0 = base - h + 96 + r * 66;
    return [
      [x + w + D[0] * 0.25, y0 + D[1] * 0.25],
      [x + w + D[0] * 0.7, y0 + D[1] * 0.7],
      [x + w + D[0] * 0.7, y0 + 44 + D[1] * 0.7],
      [x + w + D[0] * 0.25, y0 + 44 + D[1] * 0.25],
    ] as Pt[];
  });
  A.outlines([...wins, ...sideWins], {
    w: 3,
    sharp: true,
    wobble: 0.5,
    layer: 5.1,
  });
  A.fill([...wins, ...sideWins], lin('#E9F6FD', '#7FB2D6', 60), {
    layer: 1.5,
    W: 18,
  });
  const door = rectPts(x + w / 2 - 40, base - 86, 80, 86);
  A.outlines([door], { w: 3.5, sharp: true, layer: 5.1 });
  A.fill(door, lin('#9A6A45', '#5A361E', 80), { layer: 1.5, W: 22 });
  A.line(
    [
      [x + w / 2, base - 86],
      [x + w / 2, base],
    ],
    { w: 3, layer: 5.2, wobble: 0.3 },
  );
  const sign = rectPts(x + 18, base - h + 16, w - 36, 62);
  A.outlines([sign], { w: 3.5, sharp: true, layer: 5.2 });
  A.fill(sign, lin('#2A4F8C', '#132A50', 90), { layer: 2, W: 24 });
  A.text(l1, x + w / 2 - l1.width / 2, base - h + 16 + 27, {
    paint: '#FFF3D6',
    layer: 6,
  });
  A.text(l2, x + w / 2 - l2.width / 2, base - h + 16 + 54, {
    paint: '#FFF3D6',
    layer: 6,
  });
  const t = bx.at(0.5, 0.5);
  const pole: Pt[] = [t, [t[0], t[1] - 130]];
  const flag: Pt[] = spline(
    [
      [t[0], t[1] - 128],
      [t[0] + 40, t[1] - 138],
      [t[0] + 84, t[1] - 124],
      [t[0] + 84, t[1] - 78],
      [t[0] + 42, t[1] - 90],
      [t[0], t[1] - 80],
    ],
    true,
    5,
  );
  A.line(pole, { w: 5, color: '#5B6672', layer: 5.3, wobble: 0.3 });
  const flagActs = A.grab(() => {
    A.outlines([flag], { w: 3.5, wobble: 0.5, layer: 5.3 });
    const ff = A.fill(flag, lin('#F25A4A', '#B3141C', 60), {
      layer: 2.2,
      W: 18,
    });
    A.fill(star(t[0] + 42, t[1] - 108, 12, 5), '#FFD54F', {
      layer: 2.3,
      W: 8,
      with: ff,
    });
  });
  A.soft(x + (w + D[0]) / 2, base + 4, (w + D[0]) * 0.6, 16, 0.3);
  // the flag flaps on its pole: the free end rises and falls, the cloth gathers a little
  const hinge = A.W([t[0], t[1] - 128]);
  loop({
    acts: flagActs,
    m: (u) => around(hinge, 1 - 0.08 * swell(u, 38), 0.13 * wave(u, 38) * ramp(u, 16), 0, 1),
  });
};

// ------------------------------------------------------------------ objects

export const phone = (
  A: Art,
  x: number,
  y: number,
  w: number,
  h: number,
  screen?: (sx: number, sy: number, sw: number, sh: number) => void,
) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const body = roundRect(x, y, w, h, 28);
  const scr = roundRect(x + 13, y + 46, w - 26, h - 100, 10);
  const spk = roundRect(x + w / 2 - 26, y + 20, 52, 9, 4);
  const btn = ellipsePts(x + w / 2, y + h - 27, 13, 13, -90, 16);
  A.outlines([body], { w: 5.5, wobble: 0.9, layer: 5 });
  const bf = A.fill(body, lin('#5A606C', '#14161A', 60), { layer: 1 });
  A.fill(move(body, 9, 11), SHADOW, { layer: 0, opacity: 0.22, with: bf });
  A.outlines([scr, spk, btn], { w: 3, wobble: 0.5, layer: 5.2 });
  const sf = A.fill(scr, lin('#F2FAFF', '#A9CFEA', 70), { layer: 2 });
  const shown = screen ? A.grab(() => screen(x + 13, y + 46, w - 26, h - 100)) : [];
  A.fill(
    band(
      [
        [x + 18, y + h * 0.62],
        [x + w - 18, y + h * 0.3],
      ],
      () => 16,
    ),
    '#FFFFFF',
    { layer: 6.5, opacity: 0.2, W: 18, dur: 2 },
  );
  // a photo is taken: the screen flashes white, the picture on it jumps a little
  const all = A.tl.actions.slice(i0);
  const [flash] = A.props(sf, (o) => A.fill(scr, '#FFFFFF', { layer: 4, W: 30, ...o }));
  const P = 100;
  loop({
    acts: [flash],
    after: all,
    prop: true,
    op: (t) => {
      const u = t % P;
      return u < 3 ? 0.9 * (u / 3) : u < 18 ? 0.9 * (1 - (u - 3) / 15) : 0;
    },
  });
  if (shown.length) pulse(shown, boxOf(shown).c, P, 0.07, 2, 18, { after: all });
};

/** Grey photocopy of the certificate on a loose sheet. */
export const photocopy = (A: Art, cx: number, cy: number, w: number, h: number, deg: number) => {
  const i0 = A.tl.actions.length;
  const R = (p: Pt[]) => rotate(p, deg, [cx, cy]);
  sheet(A, R(rectPts(cx - w / 2, cy - h / 2, w, h)));
  A.tl.group();
  const bk = R(roundRect(cx - w * 0.3, cy - h * 0.36, w * 0.6, h * 0.6, 6));
  A.outlines([bk], { w: 3, color: '#6E737B', wobble: 0.8, layer: 5 });
  A.fill(bk, lin('#BFC3C9', '#7C8189', 60), { layer: 2, W: 20 });
  A.line(R(ellipsePts(cx, cy - h * 0.16, w * 0.11, w * 0.11, -90, 20)), {
    closed: true,
    w: 2.5,
    color: '#5E636B',
    layer: 5,
  });
  A.hatch(bk, {
    space: 7,
    angle: 28,
    w: 1.3,
    color: '#4E535B',
    opacity: 0.3,
    layer: 3,
    seed: 12,
  });
  const lines: Pt[][] = [0, 1, 2].map((i) =>
    R([
      [cx - w * 0.32, cy + h * 0.32 + i * 14],
      [cx + w * (0.32 - i * 0.12), cy + h * 0.32 + i * 14],
    ]),
  );
  A.outlines(lines, {
    w: 3,
    closed: false,
    color: '#9AA0A8',
    wobble: 0.6,
    layer: 4,
  });
  const all = A.tl.actions.slice(i0);
  const [bar] = A.props(all[all.length - 1], (o) =>
    A.fill(R(rectPts(cx - w / 2 + 8, cy - h / 2 + 8, w - 16, 14)), '#8FE3A0', {
      layer: 4.5,
      opacity: 0.6,
      W: 14,
      ...o,
    }),
  );
  const r = (deg * Math.PI) / 180;
  const span = (h - 30) * A.tl.scale;
  const P = 96;
  loop({
    acts: [bar],
    after: all,
    prop: true,
    m: (t) => {
      const v = smooth(Math.min(1, (t % P) / 44));
      return slide(-Math.sin(r) * span * v, Math.cos(r) * span * v);
    },
    op: (t) => {
      const u = t % P;
      return u < 44 ? Math.sin((Math.PI * u) / 44) ** 0.6 : 0;
    },
  });
};

/** Speech bubble; tail points at `tail` from the bottom edge around x = tailX. */
export const bubble = (A: Art, x: number, y: number, w: number, h: number, tail: Pt, tailX: number, paint: Paint) => {
  A.tl.group();
  const shape = roundPoly([[x, y], [x + w, y], [x + w, y + h], [tailX + 36, y + h], tail, [tailX, y + h], [x, y + h]], 22);
  A.outlines([shape], { w: 4.5, wobble: 1, layer: 5 });
  const f = A.fill(shape, paint, { layer: 1 });
  A.fill(move(shape, 8, 10), SHADOW, { layer: 0, opacity: 0.15, with: f });
  return shape;
};

export const priceTag = (A: Art, cx: number, cy: number, deg: number, label: Txt) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const R = (p: Pt[]) => rotate(move(p, cx, cy), deg, [cx, cy]);
  const tag = R(
    roundPoly(
      [
        [-110, -72],
        [170, -72],
        [170, 72],
        [-110, 72],
        [-182, 0],
      ],
      14,
    ),
  );
  const hole = R(ellipsePts(-122, 0, 15, 15, -90, 18));
  const str = R(
    spline(
      [
        [-122, 0],
        [-170, -40],
        [-200, -110],
        [-178, -160],
      ],
      false,
      5,
    ),
  );
  A.outlines([tag, hole], { w: 5, wobble: 0.8, layer: 5 });
  const tf = A.fill(tag, lin('#FFE48A', '#F0A01A', 60), { layer: 1 });
  A.fill(move(tag, 10, 12), SHADOW, { layer: 0, opacity: 0.2, with: tf });
  A.fill(hole, '#FBF6EC', { layer: 2, W: 12, dur: 2 });
  A.line(str, { w: 3.5, color: '#8A6A3C', layer: 5.5, wobble: 0.5 });
  A.line(R(roundRect(-96, -56, 252, 112, 10)), {
    closed: true,
    w: 2.5,
    color: '#C4740E',
    opacity: 0.8,
    layer: 4,
    sharp: true,
    wobble: 0.4,
  });
  const c = R([[30, 4]])[0];
  sayRot(A, label, c[0], c[1], deg, '#B3141C', { layer: 6 });
  rock(A.tl.actions.slice(i0), A.W(R([[-178, -160]])[0]), 4.5, 86);
};

export const alarmClock = (A: Art, cx: number, cy: number, R: number) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const body = ellipsePts(cx, cy, R, R, -90, 44);
  const face = ellipsePts(cx, cy, R * 0.8, R * 0.8, -90, 40);
  const bell = (side: number): Pt[] =>
    rotate([...arcPts(cx + side * R * 0.62, cy - R * 0.86, R * 0.38, R * 0.32, 180, 360, 5)], side * 28, [
      cx + side * R * 0.62,
      cy - R * 0.86,
    ]);
  const legs: Pt[][] = [
    [
      [cx - R * 0.5, cy + R * 0.82],
      [cx - R * 0.78, cy + R * 1.14],
    ],
    [
      [cx + R * 0.5, cy + R * 0.82],
      [cx + R * 0.78, cy + R * 1.14],
    ],
  ];
  A.outlines([bell(-1), bell(1)], { w: 4.5, wobble: 0.5, layer: 5 });
  A.fill([bell(-1), bell(1)], lin('#FFE9A8', '#C8901E', 60), {
    layer: 1,
    W: 14,
  });
  A.outlines(legs, { w: 7, closed: false, layer: 5, wobble: 0.3 });
  A.outlines([body, face], { w: 5, wobble: 0.8, layer: 5 });
  const bf = A.fill(
    [body, face],
    rad([
      [0, '#FF8A70'],
      [0.6, '#E53935'],
      [1, '#9E1B1B'],
    ]),
    { layer: 1.5, evenOdd: true, W: 26 },
  );
  A.fill(face, lin('#FFFFFF', '#EDE6D6', 60), { layer: 1.6, with: bf });
  A.outlines(
    [0, 90, 180, 270].map((d) => {
      const a = (d * Math.PI) / 180;
      return [
        [cx + Math.cos(a) * R * 0.66, cy + Math.sin(a) * R * 0.66],
        [cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76],
      ] as Pt[];
    }),
    { w: 4, closed: false, layer: 5, wobble: 0.2 },
  );
  A.outlines(
    [
      [
        [cx, cy],
        [cx, cy - R * 0.55],
      ],
      [
        [cx, cy],
        [cx + R * 0.38, cy + R * 0.12],
      ],
    ],
    { w: 5.5, closed: false, layer: 5.5, wobble: 0.2 },
  );
  A.line(arcPts(cx, cy, R * 0.92, R * 0.92, 200, 250), {
    w: 6,
    color: '#FFFFFF',
    opacity: 0.6,
    layer: 3,
    wobble: 0.3,
  });
  A.outlines(
    [
      arcPts(cx, cy, R * 1.28, R * 1.28, -160, -128),
      arcPts(cx, cy, R * 1.48, R * 1.48, -154, -134),
      arcPts(cx, cy, R * 1.28, R * 1.28, -52, -20),
      arcPts(cx, cy, R * 1.48, R * 1.48, -46, -26),
    ],
    { w: 4, closed: false, layer: 5, wobble: 0.3 },
  );
  // ringing: it rattles on its legs for a moment, then rests
  shake(A.tl.actions.slice(i0), A.W([cx, cy + R * 1.12]), 7, 84, 22);
};

/** Round red ink stamp with the label across the middle. */
export const stampMark = (A: Art, cx: number, cy: number, R: number, label: Txt, color = '#CF2A2A') => {
  A.tl.group();
  const outer = ellipsePts(cx, cy, R, R, -90, 48);
  const inner = ellipsePts(cx, cy, R * 0.8, R * 0.8, -90, 40);
  A.fill(inner, color, { layer: 0.5, opacity: 0.07, W: 30, dur: 3 });
  MARKS.push({
    kind: 'stamp',
    a: A.outlines([outer], {
      w: Math.max(5, R * 0.07),
      color,
      wobble: 1,
      layer: 5,
      opacity: 0.9,
    }),
  });
  A.outlines([inner], { w: 3, color, wobble: 0.8, layer: 5, opacity: 0.85 });
  A.fill(star(cx, cy - R * 0.42, R * 0.17, R * 0.07), color, {
    layer: 4,
    W: 10,
    opacity: 0.9,
    dur: 3,
  });
  A.text(label, cx - label.width / 2, cy + label.cap / 2 + R * 0.06, {
    paint: color,
    layer: 6,
  });
  A.outlines(
    [
      [
        [cx - R * 0.5, cy + R * 0.38],
        [cx + R * 0.5, cy + R * 0.38],
      ],
    ],
    { w: 3, closed: false, color, opacity: 0.85, layer: 5, wobble: 0.4 },
  );
};

/** Rubber stamp standing on its pad: rubber, wooden block, neck, round knob. */
export const stampTool = (A: Art, cx: number, base: number) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const D: Pt = [28, -18];
  const rub = box([cx - 72, base], 144, 22, D);
  const blk = box([cx - 72, base - 22], 144, 44, D);
  const tc = blk.at(0.5, 0.5);
  const neck = rectPts(tc[0] - 17, tc[1] - 74, 34, 74);
  const knob = ellipsePts(tc[0], tc[1] - 110, 46, 40, -90, 40);
  A.outlines([rub.front, rub.side, blk.front, blk.side, blk.top], {
    w: 4.5,
    sharp: true,
    layer: 5,
  });
  A.outlines([neck, knob], { w: 4.5, wobble: 0.6, layer: 5.2 });
  const rf = A.fill([rub.front], lin('#D2463E', '#7A1E1A', 90), {
    layer: 1,
    W: 16,
  });
  A.fill(rub.side, '#5E1512', { layer: 1, W: 14, with: rf });
  const wf = A.fill(blk.front, lin('#E2AE73', '#9A6233', 90), { layer: 1 });
  A.fill(blk.side, lin('#A86F3C', '#6E4220', 0), { layer: 1, W: 16, with: wf });
  A.fill(blk.top, lin('#F3D2A2', '#D2A06A', 30), { layer: 1, W: 16, with: wf });
  A.fill(neck, lin('#E9C08C', '#8C5A2E', 0), { layer: 2, W: 16 });
  A.fill(
    knob,
    rad(
      [
        [0, '#F7DCB4'],
        [0.6, '#C98B4E'],
        [1, '#7A4A22'],
      ],
      0.38,
      0.32,
      0.75,
    ),
    { layer: 2.5 },
  );
  A.hatch(blk.front, {
    space: 9,
    angle: 6,
    w: 1.6,
    color: '#7A4A22',
    opacity: 0.3,
    inset: 3,
    layer: 1.4,
    seed: 9,
  });
  const shadow = A.soft(cx + 14, base + 4, 104, 12, 0.3);
  return {
    body: A.tl.actions.slice(i0).filter((a) => a !== shadow),
    shadow,
    foot: A.W([cx, base]),
  };
};

/** The stamp lifts and tips, hangs, comes down hard and squashes; the imprint `mark` (centre c) pops as it lands. */
export const stamping = (tool: ReturnType<typeof stampTool>, mark: Action[], c: Pt) => {
  const after = [...tool.body, tool.shadow, ...mark];
  const P = 84;
  const up = (t: number) =>
    keys(t % P, [
      [0, 0],
      [16, 1],
      [28, 1],
      [33, 0],
    ]);
  const land = (t: number) => bump(t, P, 33, 9);
  loop({
    acts: tool.body,
    after,
    m: (t) => mul(slide(0, -42 * up(t)), mul(turn(-5 * up(t), tool.foot), grow(1, tool.foot, 1 - 0.08 * land(t)))),
  });
  const sc = boxOf([tool.shadow]).c;
  loop({
    acts: [tool.shadow],
    after,
    m: (t) => grow(1 - 0.35 * up(t), sc),
    op: (t) => 1 - 0.45 * up(t),
  });
  loop({ acts: mark, after, m: (t) => grow(1 + 0.07 * bump(t, P, 33, 12), c) });
};

export const shield = (A: Art, cx: number, cy: number, w: number, h: number) => {
  A.tl.group();
  const P = (x: number, y: number): Pt => [cx + (x * w) / 2, cy + (y * h) / 2];
  const shape = spline(
    [
      P(0, -1),
      P(0.5, -0.86),
      P(1, -0.92),
      P(1, -0.2),
      P(0.84, 0.36),
      P(0.44, 0.8),
      P(0, 1),
      P(-0.44, 0.8),
      P(-0.84, 0.36),
      P(-1, -0.2),
      P(-1, -0.92),
      P(-0.5, -0.86),
    ],
    true,
    5,
  );
  const inner = shape.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8 - 4] as Pt);
  A.outlines([shape], { w: 6, wobble: 0.8, layer: 5 });
  const f = A.fill(shape, lin('#77A8E8', '#1C3D78', 65), { layer: 1 });
  A.fill(move(shape, 10, 12), SHADOW, { layer: 0, opacity: 0.18, with: f });
  A.fill([P(0, -1), P(0, 1), P(-0.44, 0.8), P(-0.84, 0.36), P(-1, -0.2), P(-1, -0.92), P(-0.5, -0.86)], '#FFFFFF', {
    layer: 1.5,
    opacity: 0.13,
    W: 30,
    dur: 3,
  });
  A.line(inner, {
    closed: true,
    w: 4,
    color: '#FFFFFF',
    opacity: 0.55,
    layer: 3,
    wobble: 0.6,
  });
  tick(A, cx, cy + h * 0.02, w * 0.42, '#FFFFFF', '#3E5F98');
};

export const clipboard = (A: Art, x: number, y: number, w: number, h: number) => {
  A.tl.group();
  const board = roundRect(x, y, w, h, 22);
  const px = x + 34;
  const py = y + 66;
  const paper = rectPts(px, py, w - 68, h - 96);
  const clip = roundRect(x + w / 2 - 110, y - 26, 220, 76, 16);
  const hole = ellipsePts(x + w / 2, y - 2, 22, 12, 0, 20);
  A.outlines([board], { w: 6, wobble: 1, layer: 5 });
  const bf = A.fill(board, lin('#DDA669', '#8A5428', 70), { layer: 1 });
  A.fill(move(board, 14, 16), SHADOW, { layer: 0, opacity: 0.2, with: bf });
  A.hatch(board, {
    space: 26,
    angle: 6,
    w: 2,
    color: '#7A4A22',
    opacity: 0.22,
    layer: 1.2,
    seed: 4,
  });
  A.outlines([paper], { w: 4, sharp: true, wobble: 0.8, layer: 5.2 });
  A.fill(paper, lin('#FFFFFF', '#EFE8DA', 80), { layer: 2 });
  A.outlines([clip, hole], { w: 4.5, wobble: 0.6, layer: 5.5 });
  const cf = A.fill(clip, lin('#F4F6F8', '#6C7884', 90, '#BAC3CC'), {
    layer: 3,
  });
  A.fill(hole, '#4A3A2A', { layer: 3.2, W: 12, with: cf });
  return { px, py, pw: w - 68, ph: h - 96 };
};

export const calendar = (A: Art, x: number, y: number, w: number, h: number) => {
  A.tl.group();
  const page = roundRect(x, y, w, h, 10);
  const head = roundRect(x, y, w, h * 0.3, 10);
  A.outlines([page], { w: 4.5, wobble: 0.6, layer: 5 });
  const pf = A.fill(page, lin('#FFFFFF', '#EAE3D6', 70), { layer: 1 });
  A.fill(head, lin('#F25A4A', '#B3141C', 90), { layer: 1.5, W: 16, with: pf });
  const grid: Pt[][] = [];
  for (let r = 1; r < 3; r++)
    grid.push([
      [x + 10, y + h * 0.3 + (r * h * 0.7) / 3],
      [x + w - 10, y + h * 0.3 + (r * h * 0.7) / 3],
    ]);
  for (let c = 1; c < 4; c++)
    grid.push([
      [x + (c * w) / 4, y + h * 0.36],
      [x + (c * w) / 4, y + h - 8],
    ]);
  A.outlines(grid, {
    w: 2,
    closed: false,
    color: '#9AA0A8',
    wobble: 0.3,
    layer: 4,
  });
  A.outlines(
    [x + w * 0.3, x + w * 0.7].map(
      (xx) =>
        [
          [xx, y - 12],
          [xx, y + 14],
        ] as Pt[],
    ),
    { w: 6, closed: false, color: '#5B6672', layer: 5.5, wobble: 0.2 },
  );
  A.line(ellipsePts(x + w * 0.62, y + h * 0.66, w * 0.14, h * 0.13, -100, 20), {
    closed: true,
    w: 3.5,
    color: RED,
    layer: 5.5,
    wobble: 0.6,
  });
};

/** Thick stack of files (court papers). */
export const fileStack = (A: Art, x: number, base: number, w: number, n: number) => {
  A.tl.group();
  const D: Pt = [34, -22];
  const bx = box([x, base], w, n * 11, D);
  A.outlines([bx.front, bx.side, bx.top], { w: 4.5, sharp: true, layer: 5 });
  const f = A.fill(bx.front, lin('#FFFFFF', '#D9D0BE', 90), { layer: 1 });
  A.fill(bx.side, lin('#E2D9C6', '#B3A88F', 0), { layer: 1, W: 18, with: f });
  A.fill(bx.top, lin('#FFFFFF', '#EFE8DA', 30), { layer: 1, with: f });
  A.hatch(bx.front, {
    space: 11,
    angle: 0,
    w: 1.8,
    color: '#8C8270',
    opacity: 0.55,
    inset: 1,
    layer: 2,
    seed: 14,
  });
  const tl = bx.at(0.12, 0.25);
  A.outlines(
    [0, 1, 2].map((i) => [
      [tl[0] + i * 6, tl[1] - i * 6 + 4],
      [tl[0] + w * 0.66 + i * 6, tl[1] - i * 6 + 4],
    ]) as Pt[][],
    { w: 2.5, closed: false, color: '#9AA0A8', wobble: 0.4, layer: 4 },
  );
  const clipC = bx.at(0.82, 0.1);
  A.fill(rectPts(clipC[0] - 14, clipC[1] - 4, 28, 30), lin('#5B6672', '#22272E', 0), { layer: 3, W: 12, dur: 2 });
  A.soft(x + (w + D[0]) / 2, base + 4, (w + D[0]) * 0.58, 12, 0.3);
};

export const rings = (A: Art, cx: number, cy: number, r = 32) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const ring = (x: number, y: number) => [ellipsePts(x, y, r, r * 0.92, -90, 36), ellipsePts(x, y, r * 0.74, r * 0.68, -90, 32)];
  const a = ring(cx - r * 0.55, cy);
  const b = ring(cx + r * 0.55, cy + 5);
  const gold = lin('#FFF0B0', '#B07A12', 45, '#F0C24E');
  A.outlines([...a, ...b], { w: 3.5, wobble: 0.4, layer: 5 });
  const f = A.fill(a, gold, { layer: 1, evenOdd: true, W: 12 });
  A.fill(b, gold, { layer: 2, evenOdd: true, W: 12, with: f });
  const dx = cx - r * 0.55;
  const d: Pt[] = [
    [dx, cy - r - 18],
    [dx + 12, cy - r - 5],
    [dx, cy - r + 6],
    [dx - 12, cy - r - 5],
  ];
  A.outlines([d], { w: 2.5, sharp: true, layer: 5 });
  A.fill(d, lin('#FFFFFF', '#7FC8F0', 60), { layer: 3, W: 10, dur: 2 });
  const all = A.tl.actions.slice(i0);
  rock(all, A.W([cx, cy]), 6, 96);
  const g: Pt = [dx + 17, cy - r - 24];
  const glint = A.props(all[all.length - 1], (o) => {
    const sp = star(g[0], g[1], 14, 3.5, 4);
    A.fill(sp, '#FFF6C2', { layer: 6, W: 8, ...o });
    A.outlines([sp], {
      w: 2,
      color: '#C9961A',
      sharp: true,
      wobble: 0.2,
      layer: 6.1,
      ...o,
    });
  });
  const gw = A.W(g);
  const k = (t: number) => bump(t, 72, 10, 22);
  loop({
    acts: glint,
    after: all,
    prop: true,
    m: (t) => mul(turn(60 * k(t), gw), grow(Math.max(0.01, k(t)), gw)),
    op: (t) => (k(t) > 0.02 ? 1 : 0),
  });
};

/** Roof outline over a pair of people: "a home". */
export const roofOver = (A: Art, cx: number, y: number, w: number, h: number) => {
  A.tl.group();
  const shape = band(
    [
      [cx - w / 2, y + h],
      [cx, y],
      [cx + w / 2, y + h],
    ],
    () => 15,
  );
  A.outlines([shape], { w: 4.5, sharp: true, wobble: 0.8, layer: 5 });
  const f = A.fill(shape, lin('#F07049', '#AA331D', 60), { layer: 1, W: 22 });
  A.fill(move(shape, 7, 9), SHADOW, { layer: 0, opacity: 0.18, with: f });
};

export const balance = (A: Art, cx: number, base: number, tilt: number) => {
  A.tl.group();
  const beamY = base - 430;
  const foot: Pt[] = [
    [cx - 150, base],
    [cx + 150, base],
    [cx + 108, base - 40],
    [cx - 108, base - 40],
  ];
  const post = rectPts(cx - 14, beamY + 10, 28, base - 40 - beamY - 10);
  const top = ellipsePts(cx, beamY, 26, 26, -90, 24);
  A.outlines([foot, post], { w: 5, sharp: true, layer: 5 });
  A.fill(foot, lin('#9A6A44', '#4A2C17', 90), { layer: 1 });
  A.fill(post, lin('#FFE6A0', '#B8860B', 0, '#E8BE4A'), { layer: 1, W: 22 });
  A.soft(cx, base + 6, 170, 16, 0.32);
  const i1 = A.tl.actions.length;
  const a = (tilt * Math.PI) / 180;
  const L = 330;
  const pL: Pt = [cx - L * Math.cos(a), beamY - L * Math.sin(a)];
  const pR: Pt = [cx + L * Math.cos(a), beamY + L * Math.sin(a)];
  const beam = band([pL, pR], () => 11);
  A.outlines([beam], { w: 4.5, sharp: true, layer: 5 });
  A.fill(beam, lin('#FFE6A0', '#A8780A', 90), { layer: 1.2, W: 18 });
  A.outlines([top], { w: 4.5, layer: 5.5 });
  A.fill(
    top,
    rad([
      [0, '#FFF4C8'],
      [0.6, '#E8BE4A'],
      [1, '#9A6C0A'],
    ]),
    { layer: 2, W: 20 },
  );
  const pans = [pL, pR].map((p) => {
    const py = p[1] + 220;
    const bowl: Pt[] = arcPts(p[0], py, 132, 48, 0, 180, 6);
    const rim = ellipsePts(p[0], py, 132, 16, 180, 36);
    const strings: Pt[][] = [
      [p, [p[0] - 124, py - 4]],
      [p, [p[0] + 124, py - 4]],
    ];
    return { bowl, rim, strings, py, x: p[0] };
  });
  A.outlines(
    pans.flatMap((q) => q.strings),
    { w: 3, closed: false, color: '#6B5A2A', wobble: 0.3, layer: 4 },
  );
  A.outlines(
    pans.map((q) => q.bowl),
    { w: 4.5, wobble: 0.6, layer: 5 },
  );
  A.fill(
    pans.map((q) => q.bowl),
    lin('#FFE6A0', '#A8780A', 80, '#E2B23A'),
    { layer: 1.5 },
  );
  A.outlines(
    pans.map((q) => q.rim),
    { w: 3, wobble: 0.4, layer: 5.1 },
  );
  return {
    pans: pans.map((q) => ({ x: q.x, y: q.py })),
    arm: A.tl.actions.slice(i1),
    pivot: A.W([cx, beamY]),
  };
};

/** Comment input: avatar, the typed word, a send button. */
export const commentBox = (A: Art, x: number, y: number, w: number, h: number, word: Txt) => {
  A.tl.group();
  const pill = roundRect(x, y, w, h, h / 2);
  A.outlines([pill], { w: 5, wobble: 0.8, layer: 5 });
  const f = A.fill(pill, lin('#FFFFFF', '#E6ECF3', 90), { layer: 1 });
  A.fill(move(pill, 10, 12), SHADOW, { layer: 0, opacity: 0.18, with: f });
  const av = ellipsePts(x + h / 2 + 6, y + h / 2, h * 0.32, h * 0.32, -90, 28);
  const send = ellipsePts(x + w - h / 2 - 6, y + h / 2, h * 0.33, h * 0.33, -90, 28);
  const plane: Pt[] = [
    [x + w - h / 2 - 22, y + h / 2 - 18],
    [x + w - h / 2 + 18, y + h / 2],
    [x + w - h / 2 - 22, y + h / 2 + 18],
    [x + w - h / 2 - 14, y + h / 2],
  ];
  A.outlines([av, send], { w: 4, wobble: 0.5, layer: 5 });
  A.fill(
    av,
    rad([
      [0, '#CFE3FA'],
      [1, '#4A7BBE'],
    ]),
    { layer: 2, W: 20 },
  );
  A.fill(send, lin('#5AA0F0', '#1F5FB8', 60), { layer: 2, W: 20 });
  A.fill(plane, '#FFFFFF', { layer: 3, W: 10, dur: 2 });
  const typed = A.text(word, x + h + 34, y + h / 2 + word.cap / 2, {
    paint: RED,
    shadow: { dx: 4, dy: 5, color: '#8A1C1C' },
  });
  const cursor = A.line(
    [
      [x + h + 52 + word.width, y + h * 0.26],
      [x + h + 52 + word.width, y + h * 0.74],
    ],
    { w: 4, color: '#4A7BBE', layer: 5, wobble: 0.2 },
  );
  loop({ acts: [cursor], op: (t) => (Math.floor(t / 16) % 2 ? 0 : 1) });
  pulse([typed], boxOf([typed]).c, 84, 0.07, 6, 18, { after: [typed, cursor] });
};

/** Grid of land lots with roads; one lot picked out. Returns the picked lot's centre. */
export const parcelMap = (A: Art, cx: number, cy: number, w: number, h: number, deg: number): Pt => {
  const R = (p: Pt[]) => rotate(p, deg, [cx, cy]);
  const x = cx - w / 2;
  const y = cy - h / 2;
  sheet(A, R(rectPts(x, y, w, h)), undefined, lin('#FFFDF5', '#EAE2CC', 60));
  A.tl.group();
  const rv = x + w * 0.4;
  const rh = y + h * 0.56;
  A.fill([R(rectPts(rv, y + 6, 30, h - 12)), R(rectPts(x + 6, rh, w - 12, 28))], '#D9D2C2', { layer: 1, W: 18 });
  const lots: Pt[][] = [];
  const cell = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const gw = (x1 - x0) / nx;
        const gh = (y1 - y0) / ny;
        lots.push(R(rectPts(x0 + i * gw + 5, y0 + j * gh + 5, gw - 10, gh - 10)));
      }
  };
  cell(x + 10, y + 10, rv - 4, rh - 4, 2, 2);
  cell(rv + 34, y + 10, x + w - 10, rh - 4, 2, 2);
  cell(x + 10, rh + 32, rv - 4, y + h - 10, 2, 1);
  cell(rv + 34, rh + 32, x + w - 10, y + h - 10, 2, 1);
  const pick = lots[6];
  const rest = lots.filter((_, i) => i !== 6);
  A.outlines(rest, {
    w: 2.5,
    sharp: true,
    color: '#7D8A6A',
    wobble: 0.4,
    layer: 4,
  });
  A.fill(rest, lin('#E3F0CF', '#C2D9A4', 60), { layer: 1.5, W: 16 });
  A.outlines([pick], {
    w: 5,
    sharp: true,
    color: '#D9480F',
    wobble: 0.5,
    layer: 5,
  });
  A.fill(pick, lin('#FFD08A', '#F28C28', 60), { layer: 2, W: 20 });
  A.hatch(pick, {
    space: 9,
    angle: 45,
    w: 2,
    color: '#C2410C',
    opacity: 0.45,
    layer: 2.5,
    seed: 31,
  });
  const c = pick.reduce((s, p) => [s[0] + p[0] / pick.length, s[1] + p[1] / pick.length] as Pt, [0, 0] as Pt);
  return c;
};

/** Small checklist sheet (what the viewer gets). */
export const miniChecklist = (A: Art, x: number, y: number, w: number, h: number) => {
  const { poly, ear } = dogEar(x, y, w, h, 34);
  sheet(A, poly, ear);
  A.tl.group();
  const rows = [0, 1, 2, 3].map((i) => y + 48 + i * ((h - 76) / 3));
  rows.forEach((ry) => checkbox(A, x + 40, ry, 28));
  A.outlines(
    rows.map(
      (ry, i) =>
        [
          [x + 70, ry],
          [x + w - 30 - (i % 2) * 40, ry],
        ] as Pt[],
    ),
    { w: 4, closed: false, color: '#9AA0A8', wobble: 0.8, layer: 4 },
  );
  return rows.map((ry) => A.grab(() => tick(A, x + 44, ry - 4, 30)));
};

// ------------------------------------------------------------------ more parts

/** Rectangular rubber-stamp imprint: thick frame, thin inner frame, turned by deg, label across. */
export const rectStamp = (A: Art, cx: number, cy: number, deg: number, label: Txt, color = '#D32F2F') => {
  A.tl.group();
  const w = label.width + 76;
  const h = label.cap + 60;
  const R = (p: Pt[]) => rotate(p, deg, [cx, cy]);
  const outer = R(roundRect(cx - w / 2, cy - h / 2, w, h, 12));
  const inner = R(roundRect(cx - w / 2 + 11, cy - h / 2 + 11, w - 22, h - 22, 7));
  const a = A.outlines([outer], {
    w: 8,
    color,
    opacity: 0.88,
    wobble: 1,
    sharp: true,
    layer: 5,
  });
  MARKS.push({ kind: 'stamp', a });
  A.fill(outer, '#FFFFFF', { layer: 0.5, opacity: 0.5, W: 40, with: a });
  A.fill(outer, color, { layer: 0.6, opacity: 0.08, W: 40, with: a });
  A.outlines([inner], {
    w: 3,
    color,
    opacity: 0.8,
    wobble: 0.8,
    sharp: true,
    layer: 5,
  });
  sayRot(A, label, cx, cy, deg, color, { layer: 6 });
};

/** Note torn off a pad: jagged bottom edge, faint ruled lines (every 40 px from y + 86). */
export const tornNote = (A: Art, x: number, y: number, w: number, h: number, deg: number) => {
  const c: Pt = [x + w / 2, y + h / 2];
  const pts: Pt[] = [
    [x, y],
    [x + w, y],
    [x + w, y + h],
  ];
  const n = 11;
  for (let i = 1; i < n; i++) pts.push([x + w - (w * i) / n, y + h + (i % 2 ? -12 : 2)]);
  pts.push([x, y + h - 5]);
  const poly = rotate(pts, deg, c);
  sheet(A, poly, undefined, lin('#FFFEF6', '#EFE6CF', 70));
  const rules = [1, 2, 3, 4]
    .filter((i) => 46 + i * 40 < h - 20)
    .map((i) =>
      rotate(
        [
          [x + 14, y + 46 + i * 40],
          [x + w - 14, y + 46 + i * 40],
        ],
        deg,
        c,
      ),
    );
  A.outlines(rules, {
    w: 1.6,
    closed: false,
    color: '#8FB3D9',
    opacity: 0.7,
    wobble: 0.3,
    layer: 3,
  });
  return poly;
};

/** Angry scribble for a speech bubble: zigzag and a spiral. */
export const angry = (A: Art, cx: number, cy: number, s: number, color = RED) => {
  const z: Pt[] = [];
  for (let i = 0; i <= 6; i++) z.push([cx - s + (2 * s * i) / 6, cy + (i % 2 ? -s * 0.38 : s * 0.38)]);
  const sp: Pt[] = [];
  for (let k = 0; k < 40; k++) {
    const a = k * 0.45;
    const r = 3 + k * 0.5;
    sp.push([cx + s * 1.55 + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  A.line(z, { w: 5, color, sharp: true, wobble: 0.4, layer: 6, step: 30 });
  A.line(sp, { w: 4, color, wobble: 0.3, layer: 6, step: 30 });
};

/** Navy code book with gold title lines; each line is [text, baseline below the top]. */
export const lawBook = (A: Art, x: number, y: number, w: number, h: number, lines: [Txt, number][]) => {
  let shadow: Action | null = null;
  const acts = A.grab(() => {
    shadow = book(A, x, y, w, h, {
      cover: lin('#4F74B8', '#15274E', 55),
      edge: '#0C1733',
      frame: '#E7C66A',
    });
    const cx = x + w * 0.535;
    lines.forEach(([t, by]) =>
      A.text(t, cx - t.width / 2, y + by, {
        paint: '#F6D77E',
        layer: 6,
        shadow: { dx: 1.5, dy: 2, color: '#0C1733' },
      }),
    );
  });
  hop(
    acts.filter((a) => a !== shadow),
    shadow,
    10 * A.tl.scale,
    130,
    0,
    20,
  );
};

/** Numbered block in oblique view: light top, dark side, number on the front. c = [light, mid, dark]. */
export const stepBox = (A: Art, x: number, y: number, s: number, num: Txt, c: [string, string, string]) => {
  const i0 = A.tl.actions.length;
  A.tl.group();
  const D: Pt = [s * 0.16, -s * 0.12];
  const bx = box([x, y + s], s, s, D);
  A.outlines([bx.front, bx.top, bx.side], { w: 4.5, sharp: true, layer: 5 });
  const f = A.fill(bx.front, lin(c[0], c[1], 80), { layer: 1 });
  A.fill(bx.top, c[0], { layer: 1, with: f });
  A.fill(bx.side, c[2], { layer: 1, with: f });
  const shadow = A.soft(x + s * 0.58, y + s + 4, s * 0.64, 10, 0.28);
  A.text(num, x + s / 2 - num.width / 2, y + s / 2 + num.cap / 2, {
    paint: '#FFFFFF',
    dur: 5,
  });
  return { body: A.tl.actions.slice(i0).filter((a) => a !== shadow), shadow };
};

/** Two small hands (holding something), drawn over what is there. */
export const hands = (A: Art, at: Pt[], r = 15) => {
  A.tl.group();
  const shapes = at.map(([x, y]) => ellipsePts(x, y, r, r * 0.78, -90, 18));
  A.outlines(shapes, { w: 3.5, wobble: 0.4, layer: 5 });
  A.fill(shapes, SKIN, { layer: 1, W: 12 });
};
