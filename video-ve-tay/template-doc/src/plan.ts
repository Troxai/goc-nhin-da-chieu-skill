import { Art } from './art';
import { Action, CamKey, Timeline, end, toWorld } from './wb/engine';
import { Pt } from './wb/geom';
import { Fx, LOOPS, Loop, compile, nudge } from './wb/loops';
import { MARKS, ORANGE } from './parts';

/** Sentence timing written by tools/voice_track.py (frames at 30 fps). */
export type Voice = {
  fps: number;
  frames: number;
  sentences: { id: string; canh: string; start: number; end: number }[];
  scenes?: { canh: string; start: number; end: number }[];
};
/** Opens the group of drawings that goes with one sentence of script.json. */
export type Cue = (id: string) => void;
export type LinkSpec = { from: Pt; to: Pt; bend: number };
export type PaperSpec = { src: string; x: number; y: number; w: number; h: number };
/** One video's board: where the cells lie, the order the camera visits them, what is drawn in each. */
export type BoardSpec = {
  voice: Voice;
  cell: Record<string, Pt>;
  order: string[];
  draw: Record<string, (A: Art, cue: Cue) => void>;
  /** orange arrows drawn between two cells while the camera passes (key = two cell ids); missing = plain pan */
  link?: Partial<Record<string, LinkSpec>>;
  /** arrows drawn during a plain pan, where the pause between two cells is too short for a halfway stop */
  panLink?: Partial<Record<string, LinkSpec>>;
  /** sentence during which the camera pulls back over the whole board */
  loiKet: { cau: string };
  paper: PaperSpec;
  /** the overview is moved down this many screen px (room for a line at the bottom of the view) */
  overviewDy?: number;
};

type View = { x: number; y: number; z: number };
/** Inside a cell the camera keeps drifting slowly from `arrive` to `depart`. */
const arrive = (c: Pt): View => ({ x: c[0] - 16, y: c[1] - 8, z: 1 });
const depart = (c: Pt): View => ({ x: c[0] + 16, y: c[1] + 8, z: 1.012 });
const halfway = (a: Pt, b: Pt): View => ({
  x: (a[0] + b[0]) / 2,
  y: (a[1] + b[1]) / 2,
  z: 0.92,
});

// ------------------------------------------------------------------ timing against the voice
/** The pen may start this many frames before the words. */
const LEAD = 4;
/** At least this many frames between two groups. */
const GAP = 3;
/** A group may be drawn at most 1 / KMIN times faster than its natural pace. */
const KMIN = 0.5;
/** Frames the camera takes to the halfway view, and from there into the next cell. */
const TO_HALF = 20;
const TO_CELL = 22;
const PAN = 30;
/** Inside a cell the camera follows the pen from sentence to sentence (false: it frames the whole cell). */
const FOLLOW = true;
/** Closest the following camera gets (the whole cell is z 1). In the square card the cell fills the view,
 * so the camera only leans toward the pen and zooms in a little: what was drawn earlier stays in sight. */
const ZOOM_IN = 1.05;
/** Zoom range of the view that shows a cell's finished drawing, taken for its last sentence. */
const ZOOM_ALL: [number, number] = [0.94, 1.04];
/** Farthest the view's centre leans from the cell's centre while following the pen (and for the whole view). */
const LEASH = 30;
const LEASH_ALL = 24;

type Box = { x0: number; y0: number; x1: number; y1: number };
const union = (p: Box | null, q: Box | null): Box | null =>
  !p ? q : !q ? p : { x0: Math.min(p.x0, q.x0), y0: Math.min(p.y0, q.y0), x1: Math.max(p.x1, q.x1), y1: Math.max(p.y1, q.y1) };

type Seg = { cue: string | null; cell: string | null; i0: number; i1: number };
export type Sfx = { f: number; kind: string };
export type Plan = {
  order: Action[];
  pens: Action[];
  cam: CamKey[];
  duration: number;
  sfx: Sfx[];
  report: string[];
  overview: View;
  /** idle loops of finished drawings, per action id */
  fx: Map<string, Fx>;
  /** frame where the camera starts pulling back over the whole board */
  outAt: number;
  /** world box of everything drawn (loop props left out): the closing overview frames it */
  box: [number, number, number, number];
};

export const buildPlan = (spec: BoardSpec, W: number, H: number): Plan => {
  const { cell: CELL, order: ORDER, draw: DRAW, loiKet: LOI_KET, paper: PAPER, voice: VOICE } = spec;
  const LINK = spec.link ?? {};
  const PAN_LINK = spec.panLink ?? {};
  const SENT: Record<string, { start: number; end: number }> = Object.fromEntries(VOICE.sentences.map((x) => [x.id, x]));
  const tl = new Timeline(0);
  const A = new Art(tl);
  MARKS.length = 0;
  LOOPS.length = 0;

  // 1. draw everything at its natural pace, cutting the actions into groups (one per sentence)
  const segs: Seg[] = [];
  let open: Seg | null = null;
  let cellNow: string = ORDER[0];
  const close = () => {
    if (open) {
      open.i1 = tl.actions.length;
      if (open.i1 > open.i0) segs.push(open);
      open = null;
    }
  };
  const cue: Cue = (id) => {
    if (!SENT[id]) throw new Error(`no voice for ${id}`);
    close();
    tl.lift();
    open = {
      cue: id,
      cell: cellNow,
      i0: tl.actions.length,
      i1: tl.actions.length,
    };
  };
  // drawings that reach past the cell edge are cut by the card at z = 1 and crowd the next cell
  const spill: string[] = [];
  for (const c of ORDER) {
    cellNow = c;
    tl.shift = CELL[c];
    tl.scale = 1;
    const i0 = tl.actions.length;
    DRAW[c](A, cue);
    close();
    let bx0 = Infinity;
    let by0 = Infinity;
    let bx1 = -Infinity;
    let by1 = -Infinity;
    for (const a of tl.actions.slice(i0))
      for (const r of a.runs)
        for (const q of r.pts) {
          const [x, y] = toWorld(a, q);
          bx0 = Math.min(bx0, x - CELL[c][0]);
          by0 = Math.min(by0, y - CELL[c][1]);
          bx1 = Math.max(bx1, x - CELL[c][0]);
          by1 = Math.max(by1, y - CELL[c][1]);
        }
    if (Math.max(-bx0, -by0, bx1, by1) > 470)
      spill.push(`TRÀN ô ${c}: x ${Math.round(bx0)}..${Math.round(bx1)}, y ${Math.round(by0)}..${Math.round(by1)} (giữ trong ±450)`);
  }
  tl.shift = [0, 0];
  const links: Record<string, Seg> = {};
  const panLinks: Record<string, Seg> = {};
  for (let k = 0; k + 1 < ORDER.length; k++) {
    const key = ORDER[k] + ORDER[k + 1];
    const L = LINK[key] ?? PAN_LINK[key];
    if (!L) continue;
    tl.lift();
    const i0 = tl.actions.length;
    A.bigArrow(L.from, L.to, L.bend, ORANGE);
    // once drawn, the arrow keeps pointing the way
    nudge(tl.actions.slice(i0), L.from, L.to, 12, 60);
    (LINK[key] ? links : panLinks)[key] = {
      cue: null,
      cell: null,
      i0,
      i1: tl.actions.length,
    };
  }

  // 2a. what the camera shows while each group is drawn: the group, and everywhere its idle loops will take it
  const loopsOf = new Map<string, Loop[]>();
  for (const l of LOOPS) for (const a of l.acts) loopsOf.set(a.id, [...(loopsOf.get(a.id) ?? []), l]);
  const seenCache = new Map<string, Box | null>();
  const seen = (a: Action): Box | null => {
    if (seenCache.has(a.id)) return seenCache.get(a.id)!;
    let b: Box | null = null;
    for (const r of a.runs)
      for (const q of r.pts) {
        const [x, y] = toWorld(a, q);
        b = union(b, { x0: x, y0: y, x1: x, y1: y });
      }
    // loops compose outermost first, so widen the box from the innermost one out
    for (const l of [...(loopsOf.get(a.id) ?? [])].reverse()) {
      if (!b || !l.m) continue;
      const c: Box = b;
      for (let f = 0; f <= 240; f += 4) {
        const m = l.m(f);
        for (const [x, y] of [
          [c.x0, c.y0],
          [c.x1, c.y0],
          [c.x0, c.y1],
          [c.x1, c.y1],
        ]) {
          const X = m[0] * x + m[2] * y + m[4];
          const Y = m[1] * x + m[3] * y + m[5];
          b = union(b, { x0: X, y0: Y, x1: X, y1: Y });
        }
      }
    }
    seenCache.set(a.id, b);
    return b;
  };
  const focus = (s: Seg): Box => tl.actions.slice(s.i0, s.i1).reduce<Box | null>((b, a) => union(b, seen(a)), null)!;
  const fit = (b: Box, room: Box, zmin: number, zmax: number): View => {
    const z = Math.min(zmax, Math.max(zmin, Math.min(W / ((b.x1 - b.x0) * 1.3 + 160), H / ((b.y1 - b.y0) * 1.3 + 120))));
    const keep = (c: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, c)));
    return {
      x: keep((b.x0 + b.x1) / 2, room.x0 + W / 2 / z, room.x1 - W / 2 / z),
      y: keep((b.y0 + b.y1) / 2, room.y0 + H / 2 / z, room.y1 - H / 2 / z),
      z,
    };
  };
  const views = new Map<Seg, View>();
  const arrival = {} as Record<string, View>;
  for (const c of ORDER) {
    const gs = segs.filter((s) => s.cell === c);
    const all = gs.reduce<Box | null>((b, s) => union(b, focus(s)), null)!;
    const home: Box = { x0: CELL[c][0] - W / 2, y0: CELL[c][1] - H / 2, x1: CELL[c][0] + W / 2, y1: CELL[c][1] + H / 2 };
    const r = union(home, all)!;
    // the camera never shows more than this cell (and what of its drawing spills over)
    const room: Box = { x0: r.x0 - 40, y0: r.y0 - 40, x1: r.x1 + 40, y1: r.y1 + 40 };
    const whole = fit(all, room, ...ZOOM_ALL);
    const leash = (v: View, d: number): View => ({
      x: CELL[c][0] + Math.max(-d, Math.min(d, v.x - CELL[c][0])),
      y: CELL[c][1] + Math.max(-d, Math.min(d, v.y - CELL[c][1])),
      z: v.z,
    });
    gs.forEach((s, i) =>
      views.set(s, !FOLLOW ? arrive(CELL[c]) : i === gs.length - 1 ? leash(whole, LEASH_ALL) : leash(fit(focus(s), room, 1, ZOOM_IN), LEASH)),
    );
    const first = views.get(gs[0])!;
    const last = views.get(gs[gs.length - 1])!;
    arrival[c] = FOLLOW ? { x: (last.x + first.x) / 2, y: (last.y + first.y) / 2, z: Math.sqrt(last.z * first.z) } : arrive(CELL[c]);
  }

  // 2. place the groups on the voice's clock
  const natural = (s: Seg) => {
    const acts = tl.actions.slice(s.i0, s.i1);
    const t0 = Math.min(...acts.map((a) => a.start));
    return { acts, t0, len: Math.max(...acts.map(end)) - t0 };
  };
  const place = (s: Seg, at: number, k: number) => {
    const { acts, t0 } = natural(s);
    for (const a of acts) {
      a.start = at + Math.round((a.start - t0) * k);
      a.dur = Math.max(1, Math.round(a.dur * k));
    }
    return Math.max(...acts.map(end));
  };
  const firstCue = (c: string) => SENT[segs.find((s) => s.cell === c)!.cue!].start;

  const cam: CamKey[] = [];
  const sfx: Sfx[] = [];
  const report: string[] = [...spill];
  /** a view kept on the paper, so its edge never shows (with few cells the overview could reach past it) */
  const onPaper = (v: View): View => {
    const fit = (c: number, lo: number, len: number, half: number) =>
      len <= 2 * half ? lo + len / 2 : Math.min(lo + len - half, Math.max(lo + half, c));
    return { ...v, x: fit(v.x, PAPER.x, PAPER.w, W / 2 / v.z), y: fit(v.y, PAPER.y, PAPER.h, H / 2 / v.z) };
  };
  const key = (f: number, view: View, dip?: number) => {
    const v = onPaper(view);
    const last = cam[cam.length - 1];
    if (last && f <= last.f) report.push(`camera: khoá ${f} phải dời sau ${last.f}`);
    cam.push({ f: last ? Math.max(f, last.f + 1) : f, x: v.x, y: v.y, z: v.z, ...(dip ? { dip } : {}) });
  };
  /** a held view creeps in a little, so the frame is never quite still */
  const creep = (v: View, frames: number): View => ({ ...v, z: v.z * (1 + Math.min(0.02, (0.0035 * Math.max(0, frames)) / 30)) });
  let view = arrival[ORDER[0]];
  let since = 0;
  key(0, view);
  let t = 0;
  for (let k = 0; k < ORDER.length; k++) {
    const c = ORDER[k];
    const next = ORDER[k + 1];
    const groups = segs.filter((s) => s.cell === c);
    const link = next ? links[c + next] : undefined;
    // frames needed between leaving this cell and drawing in the next one
    const travel = link ? TO_HALF - 6 + natural(link).len + 3 + TO_CELL - 6 : PAN - 6;
    // the last cell: its drawing may run 30 frames into the closing sentence when that sentence has
    // nothing to draw (the disclaimer); a closing sentence with its own drawing gets the time it is
    // spoken plus one second, and the camera pulls back after that ("nhip": {"cuoi": …} leaves room)
    const target = next
      ? Math.round(firstCue(next)) - LEAD - travel - 6
      : segs.some((s) => s.cue === LOI_KET.cau)
        ? Math.round(SENT[LOI_KET.cau].end) + 30
        : Math.round(SENT[LOI_KET.cau].start) + 30;
    const placed: { g: Seg; s: number; e: number }[] = [];
    groups.forEach((g, gi) => {
      const want = k === 0 && gi === 0 ? 2 : Math.round(SENT[g.cue!].start) - LEAD;
      const s = Math.max(want, t + GAP);
      const limit = gi + 1 < groups.length ? Math.round(SENT[groups[gi + 1].cue!].start) - LEAD - GAP : target;
      const { len } = natural(g);
      const kk = Math.min(1, Math.max(KMIN, (limit - s) / len));
      t = place(g, s, kk);
      placed.push({ g, s, e: t });
      report.push(
        `${c} ${g.cue}  câu ${Math.round(SENT[g.cue!].start)}  vẽ ${s}→${t}  tự nhiên ${len}  hệ số ${kk.toFixed(2)}${t > limit ? `  TRỄ ${t - limit}` : ''}`,
      );
    });
    // inside the cell the camera follows the pen from group to group
    placed.forEach(({ g, s }, gi) => {
      const v = views.get(g)!;
      if (gi === 0) {
        view = v; // eased into while the first group is drawn
        return;
      }
      const d = Math.hypot(v.x - view.x, v.y - view.y) / (W / view.z);
      const dz = Math.abs(Math.log(v.z / view.z));
      if (d < 0.08 && dz < 0.08) return;
      // a small addition (a tick, a mark) that is already well inside the frame needs no camera move
      const F = focus(g);
      const mx = (0.42 * W) / view.z;
      const my = (0.42 * H) / view.z;
      const small = Math.max((F.x1 - F.x0) / W, (F.y1 - F.y0) / H) < 0.22;
      if (small && F.x0 > view.x - mx && F.x1 < view.x + mx && F.y0 > view.y - my && F.y1 < view.y + my) return;
      const len = Math.round(18 + 16 * Math.min(1, d) + 14 * Math.min(1, dz / 0.35));
      const f0 = Math.max(s + 6 - len, placed[gi - 1].e - 8, since + 10);
      key(f0, creep(view, f0 - since));
      key(f0 + len, v, d > 0.5 ? 0.02 : undefined);
      view = v;
      since = f0 + len;
    });
    report.push(`${c} khung (độ phóng theo từng câu): ${placed.map((p) => views.get(p.g)!.z.toFixed(2)).join(' ')}`);
    if (!next) break;
    const dep = Math.max(t + 6, Math.round(firstCue(next)) - LEAD - travel);
    key(dep, FOLLOW ? creep(view, dep - since) : depart(CELL[c]));
    if (link) {
      const mid = halfway(CELL[c], CELL[next]);
      const atMid = dep + TO_HALF;
      key(atMid, mid, 0.03);
      const aEnd = place(link, atMid - 6, 1);
      const go = Math.max(aEnd + 3, atMid + 2);
      key(go, mid);
      key(go + TO_CELL, arrival[next]);
      since = go + TO_CELL;
      sfx.push({ f: dep, kind: 'whoosh' }, { f: go, kind: 'whoosh' });
      t = go + TO_CELL - 6 - GAP;
    } else {
      key(dep + PAN, arrival[next], 0.05);
      since = dep + PAN;
      sfx.push({ f: dep, kind: 'whoosh' });
      t = dep + PAN - 6 - GAP;
      const pl = panLinks[c + next];
      if (pl) {
        // drawn while the camera pans, finished before the next cell's first group
        const a0 = dep + 6;
        const kk = Math.min(1, Math.max(KMIN, (t - 2 - a0) / natural(pl).len));
        const aEnd = place(pl, a0, kk);
        report.push(`${c}${next} mũi tên lúc lia  vẽ ${a0}→${aEnd}  tự nhiên ${natural(pl).len}  hệ số ${kk.toFixed(2)}`);
        t = Math.max(t, aEnd);
      }
    }
  }

  // 3. pull out over the whole board while the disclaimer is read, and hold (props of the loops left out)
  const props = new Set(LOOPS.filter((l) => l.prop).flatMap((l) => l.acts.map((a) => a.id)));
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const a of tl.actions.filter((b) => !props.has(b.id)))
    for (const r of a.runs)
      for (const q of r.pts) {
        const [x, y] = toWorld(a, q);
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  const z = Math.min((0.93 * W) / (x1 - x0), (0.84 * H) / (y1 - y0));
  const overview: View = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + (spec.overviewDy ?? 0) / z, z };
  const outStart = Math.max(t + 12, Math.round(SENT[LOI_KET.cau].start) + 20);
  const endView = FOLLOW ? creep(view, outStart - since) : depart(CELL[ORDER[ORDER.length - 1]]);
  key(outStart, endView);
  // 9:16 vertical: hold cleanly on the final Save/Follow cell instead of zooming out to tiny 6-cell overview.

  for (const m of MARKS)
    sfx.push({
      f: Math.round(m.kind === 'tick' ? m.a.start + 0.6 * m.a.dur : m.a.start),
      kind: m.kind,
    });
  sfx.sort((p, q) => p.f - q.f);

  const order = tl.actions
    .map((a, i) => ({ a, i }))
    .sort((p, q) => p.a.z - q.a.z || p.i - q.i)
    .map((p) => p.a);
  const pens = tl.actions.filter((a) => a.pen).sort((p, q) => p.start - q.start);
  report.push(`kéo ra toàn cảnh ${outStart}→${outStart + 64}, z ${z.toFixed(3)}, hết phim ${VOICE.frames}`);
  const hold = VOICE.frames - (outStart + 64);
  if (hold < 60) {
    const tail = VOICE.frames - Math.max(...VOICE.sentences.map((s) => s.end));
    const cuoi = Math.ceil(((tail + 75 - hold) / 30) * 10) / 10;
    report.push(
      `kết: toàn cảnh chỉ đứng ${hold} khung trước khi hết phim (nên từ 60). Đặt "nhip": {"cuoi": ${cuoi}} trong script.json rồi ghép giọng lại.`,
    );
  }
  return {
    order,
    pens,
    cam,
    duration: VOICE.frames,
    sfx,
    report,
    overview,
    fx: compile(LOOPS),
    outAt: outStart,
    box: [x0, y0, x1, y1],
  };
};
