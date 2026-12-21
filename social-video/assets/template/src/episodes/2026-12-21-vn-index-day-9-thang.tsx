import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

/* =========================================================================
   GÓC NHÌN ĐA CHIỀU — VN-Index đáy 9 tháng 1.618,66 điểm (21/12/2026)
   Original FptBoard infinite-board style:
   - Dark textured board with smooth chapter tints (NO SVG feTurbulence!)
   - Monotone Hermite spline camera in log-zoom space across 10 zigzag stations
   - Zero Dots / dotted threads / huge SVG masks (fast swangle render)
   - Cutouts: SEPIA for objects (c01, c02, c03, c04, c06, c07), BW for people (c05, c08)
   - Tape pinned on 2 stations (c03 calendar, c06 contract/jet)
   - Rising color fill ONLY on object c04 (measuring cylinder), NEVER on people
   - Zero spoken disclaimer; small text disclaimer at closing summary card
   - Official brand logo top-left + 1.8s light circular outro
   ========================================================================= */

export const FPS = 30;
// Exact VieNeu-TTS 'Thanh Bình' durations + 0.25s breath (voice 139.13s -> 141.63s + 1.8s outro = 143.43s).
// Order: n1..n8, mk (Mặt khác), n9 (Câu hỏi kết + CTA 08:00 & 19:00)
export const LINES = [13.57, 14.06, 12.83, 11.69, 10.17, 14.65, 13.92, 14.28, 21.44, 15.02];
export const VOICE = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'mk', 'n9'];
const EP = 'episodes/2026-12-21-vn-index-day-9-thang';
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, _d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.8;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);
const Sf = (line: number, frac: number) => T(line, LINES[line] * frac);

/* ---------- design tokens ---------- */
const C = {
  bg: '#121110',
  cream: '#efe2c4',
  red: '#d6362b',
  orange: '#f28a1e',
  gold: '#e3b341',
  green: '#48d597',
  blue: '#5fa8d3',
  mute: '#a59c8a',
};
const font = 'Inter, "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const fmtInt = (n: number) => Math.round(n).toLocaleString('de-DE');
const fmtDec = (n: number, dec = 2) => n.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec});
const SEPIA = 'grayscale(1) sepia(.56) contrast(1.16) brightness(.94)';
const BW = 'grayscale(1) contrast(1.22) brightness(.95)';

/* ---------- stations (world coordinates — zigzag like FptBoard) ---------- */
const P = [
  {x: 0, y: 0},        // 0 n1 hook: 1.618,66 / -24,67 đ / đáy 9 tháng
  {x: -170, y: 1950},  // 1 n2 breadth: 270 giảm vs 63 tăng / VN30 24 đỏ
  {x: 210, y: 3900},   // 2 n3 20-year test: T9-T12* (Tape)
  {x: -190, y: 5850},  // 3 n4 liquidity: 14.722 vs 9.570 / T1->T12 -61% (c04 rising fill)
  {x: 190, y: 7800},   // 4 n5 foreign surface: -765 tỷ HOSE (BW investor)
  {x: -160, y: 9750},  // 5 n6 VJC 525 tỷ (68,6%) vs FPT +114, VNM +100 (Tape)
  {x: 200, y: 11700},  // 6 n7 deposit rates pulling cash out (flow diagram)
  {x: -150, y: 13650}, // 7 n8 divergence & Wall Street / Dec 60% (BW analyst)
  {x: 150, y: 15600},  // 8 mk Mặt khác (burgundy)
  {x: 0, y: 17550},    // 9 n9 closing question + summary + 08:00 & 19:00
];

/* ---------- camera: monotone Hermite spline, zoom in log space ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [{f: 0, x: P[0].x, y: P[0].y + 70, z: 0.88}];
  for (let i = 0; i < NL; i++) {
    const s = T(i);
    const e = T(i) + F(LINES[i]);
    if (i > 0) k.push({f: s + 8, x: P[i].x, y: P[i].y, z: 1.0});
    if (i === 0) {
      k.push({f: Sf(0, 0.48), x: 14, y: 90, z: 1.0});
      k.push({f: Sf(0, 0.66), x: 0, y: 690, z: 1.05});
      k.push({f: e - 10, x: 12, y: 710, z: 1.1});
      continue;
    }
    if (i === 9) {
      k.push({f: Sf(9, 0.45), x: P[9].x, y: P[9].y - 80, z: 1.04});
      k.push({f: Sf(9, 0.60), x: P[9].x, y: P[9].y + 820, z: 0.96});
      k.push({f: TOTAL, x: P[9].x + 8, y: P[9].y + 845, z: 1.02});
      break;
    }
    k.push({f: e - 14, x: P[i].x + (i % 2 ? -18 : 18), y: P[i].y + 28, z: 1.05});
  }
  return k;
})();

const spline = (f: number, ks: Key[], ax: 'x' | 'y' | 'z') => {
  const n = ks.length;
  const v = (k: Key) => (ax === 'z' ? Math.log(k.z) : k[ax]);
  if (f <= ks[0].f) return v(ks[0]);
  if (f >= ks[n - 1].f) return v(ks[n - 1]);
  const d = ks.slice(0, -1).map((k, i) => (v(ks[i + 1]) - v(k)) / (ks[i + 1].f - k.f));
  const m = ks.map((_, i) =>
    i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]),
  );
  let i = 0;
  while (f > ks[i + 1].f) i++;
  const h = ks[i + 1].f - ks[i].f;
  const t = (f - ks[i].f) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * v(ks[i]) +
    (t3 - 2 * t2 + t) * h * m[i] +
    (-2 * t3 + 3 * t2) * v(ks[i + 1]) +
    (t3 - t2) * h * m[i + 1]
  );
};
const camAt = (f: number) => ({
  x: spline(f, KEYS, 'x'),
  y: spline(f, KEYS, 'y'),
  z: Math.exp(spline(f, KEYS, 'z')),
});

/* ---------- primitives ---------- */
const El: React.FC<{
  x: number;
  y: number;
  at: number;
  w?: number;
  h?: number;
  kind?: 'pop' | 'up' | 'left' | 'fade';
  rot?: number;
  children: React.ReactNode;
  z?: number;
}> = ({x, y, at, w, h, kind = 'up', rot = 0, children, z = 1}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 9, kind === 'pop' ? back : out3);
  if (f < at) return null;
  const tr =
    kind === 'pop'
      ? `scale(${0.6 + 0.4 * p})`
      : kind === 'up'
        ? `translateY(${(1 - p) * 56}px)`
        : kind === 'left'
          ? `translateX(${(1 - p) * -72}px)`
          : '';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        zIndex: z,
        opacity: Math.min(1, p * 1.4),
        transform: `translate(-50%,-50%) rotate(${rot}deg) ${tr}`,
        transformOrigin: 'center',
      }}
    >
      {children}
    </div>
  );
};

const Txt: React.FC<{
  s: number;
  c?: string;
  w?: number;
  it?: boolean;
  ls?: number;
  children: React.ReactNode;
  up?: boolean;
  lh?: number;
  wrap?: boolean;
  align?: 'left' | 'center' | 'right';
}> = ({s, c = C.cream, w = 900, it, ls = -1, children, up = true, lh = 1.05, wrap = false, align}) => (
  <div
    style={{
      fontFamily: font,
      fontSize: s,
      fontWeight: w,
      color: c,
      fontStyle: it ? 'italic' : 'normal',
      letterSpacing: ls,
      lineHeight: lh,
      textTransform: up ? 'uppercase' : 'none',
      whiteSpace: wrap ? 'normal' : 'nowrap',
      textAlign: align,
      textShadow: '0 6px 24px rgba(0,0,0,.5)',
    }}
  >
    {children}
  </div>
);

const Count: React.FC<{to: number; at: number; dur?: number; dec?: number; prefix?: string; suffix?: string}> = ({
  to,
  at,
  dur = 22,
  dec = 0,
  prefix = '',
  suffix = '',
}) => {
  const f = useCurrentFrame();
  const v = to * ramp(f, at, dur);
  return (
    <>
      {prefix}
      {dec ? fmtDec(v, dec) : fmtInt(v)}
      {suffix}
    </>
  );
};

// Sepia/BW cutout with optional rising color fill (ONLY on objects/maps, NEVER on people!)
const Cut: React.FC<{src: string; w: number; h: number; tone?: string; fill?: number; fillColor?: string}> = ({
  src,
  w,
  h,
  tone = SEPIA,
  fill = 0,
  fillColor = C.orange,
}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        objectPosition: 'bottom',
        filter: `${tone} drop-shadow(0 14px 28px rgba(0,0,0,.52))`,
      }}
    />
    {fill > 0 && (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: fillColor,
          opacity: 0.78,
          mixBlendMode: 'hard-light',
          WebkitMaskImage: `url(${staticFile(src)})`,
          WebkitMaskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskPosition: 'bottom',
          clipPath: `inset(${(1 - fill) * 100}% 0 0 0)`,
        }}
      />
    )}
  </div>
);

const Tag: React.FC<{children: React.ReactNode; bg?: string; s?: number; c?: string; rot?: number}> = ({
  children,
  bg = C.red,
  s = 40,
  c = '#fff',
  rot = 0,
}) => (
  <div
    style={{
      background: bg,
      padding: '8px 20px',
      fontFamily: font,
      fontWeight: 900,
      fontSize: s,
      color: c,
      fontStyle: 'italic',
      whiteSpace: 'nowrap',
      borderRadius: 6,
      transform: rot ? `rotate(${rot}deg)` : undefined,
      boxShadow: '0 8px 22px rgba(0,0,0,.38)',
    }}
  >
    {children}
  </div>
);

const Bar: React.FC<{at: number; w: number; h?: number; color: string; r?: number}> = ({
  at,
  w,
  h = 34,
  color,
  r = 4,
}) => {
  const f = useCurrentFrame();
  return <div style={{width: Math.max(0, w * ramp(f, at, 18)), height: h, background: color, borderRadius: r}} />;
};

/* ---------- board texture (parallax, screen space, NO feTurbulence!) ---------- */
const lines = (() => {
  let d = '';
  for (let i = 0; i < 46; i++) {
    const y0 = i * 44;
    d += `M0 ${y0} `;
    for (let x = 0; x <= 1200; x += 40) {
      d += `L${x} ${(y0 + 26 * Math.sin(x / 170 + i * 0.35) + 14 * Math.sin(x / 61 + i)).toFixed(1)} `;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='2024'><path d='${d}' fill='none' stroke='rgba(255,255,255,0.05)' stroke-width='2'/></svg>`,
  )}")`;
})();

// Chapter tints: charcoal -> dark crimson (breadth) -> sepia brown (20y history) -> slate teal (liquidity) -> charcoal (foreign) -> moss (VJC/FPT) -> warm umber (rates) -> deep navy (contrast) -> burgundy (Mặt khác) -> dark emerald (closing)
const TINT = [
  '#1d1b19',
  '#2d1414',
  '#292018',
  '#13242b',
  '#1d1a1a',
  '#12271e',
  '#2a2115',
  '#17202e',
  '#2e0f0f',
  '#13261d',
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tintAt = (f: number) => {
  let i = 0;
  while (i < NL - 1 && f >= T(i + 1)) i++;
  const k = i > 0 ? ramp(f, T(i) - 6, 24, (t) => t) : 1;
  const a = hex(TINT[Math.max(0, i - 1)]);
  const b = hex(TINT[i]);
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
  return {mid: `rgb(${c})`, edge: `rgb(${c.map((v) => Math.round(v * 0.52))})`};
};

const Board: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const f = useCurrentFrame();
  const t = tintAt(f);
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${t.mid}, ${t.edge} 78%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: lines,
          backgroundSize: `${1200 * Math.max(0.5, cam.z)}px ${2024 * Math.max(0.5, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
      {/* Subtle CSS radial grain sheen (fast GPU/CPU, zero feTurbulence) */}
      <AbsoluteFill
        style={{
          opacity: 0.06,
          backgroundImage: 'radial-gradient(rgba(239,226,196,.7) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          backgroundPosition: `${-cam.x * 0.2}px ${-cam.y * 0.2}px`,
        }}
      />
    </>
  );
};

/* ---------- material layer: faint newsprint, tape, crop marks ---------- */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const News: React.FC<{seed: number}> = ({seed}) => (
  <div style={{width: 580, height: 760, background: 'rgba(239,226,196,.042)', padding: 30, boxSizing: 'border-box'}}>
    <div style={{height: 40, width: '68%', background: 'rgba(239,226,196,.13)'}} />
    <div style={{height: 3, background: 'rgba(239,226,196,.11)', margin: '16px 0 20px'}} />
    <div style={{display: 'flex', gap: 18}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 22}, (_, r) => (
            <div
              key={r}
              style={{
                height: 6,
                margin: '0 0 11px',
                width: `${58 + rnd(seed * 97 + c * 31 + r) * 42}%`,
                background: 'rgba(239,226,196,.1)',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);
const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 176}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 22,
      width: w,
      height: 44,
      transform: `rotate(${r}deg)`,
      zIndex: 9,
      background: 'linear-gradient(90deg, rgba(236,224,196,.58), rgba(236,224,196,.42))',
      boxShadow: '0 2px 6px rgba(0,0,0,.28)',
      clipPath: 'polygon(2% 0, 98% 6%, 100% 50%, 97% 100%, 3% 94%, 0 50%)',
    }}
  />
);
const Crop: React.FC<{x: number; y: number}> = ({x, y}) => (
  <>
    {[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([sx, sy], k) => (
      <div
        key={k}
        style={{
          position: 'absolute',
          left: x + sx * 470 - (sx > 0 ? 48 : 0),
          top: y + sy * 820 - (sy > 0 ? 48 : 0),
          width: 48,
          height: 48,
          borderLeft: sx < 0 ? '3px solid rgba(239,226,196,.24)' : undefined,
          borderRight: sx > 0 ? '3px solid rgba(239,226,196,.24)' : undefined,
          borderTop: sy < 0 ? '3px solid rgba(239,226,196,.24)' : undefined,
          borderBottom: sy > 0 ? '3px solid rgba(239,226,196,.24)' : undefined,
        }}
      />
    ))}
  </>
);
const Material: React.FC = () => (
  <>
    {P.map((q, i) => (
      <React.Fragment key={i}>
        <div
          style={{
            position: 'absolute',
            left: q.x + (i % 2 ? 150 : -720),
            top: q.y - 680 + (i % 3) * 100,
            transform: `rotate(${(rnd(i) - 0.5) * 9}deg)`,
          }}
        >
          <News seed={i} />
        </div>
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 380,
            top: q.y - 780,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.3)',
          }}
        >
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
      </React.Fragment>
    ))}
    {/* Tape pinned on 2 stations (c03 calendar & c06 VJC deal) */}
    <Tape x={P[2].x - 190} y={P[2].y - 310} r={-7} w={165} />
    <Tape x={P[5].x + 195} y={P[5].y - 350} r={6} w={160} />
  </>
);

/* ---------- foreground parallax layer ---------- */
const FG = Array.from({length: 40}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1600,
  y: -900 + i * 440 + rnd(i * 5) * 180,
  r: (rnd(i * 7) - 0.5) * 55,
  k: i % 3,
  w: 60 + rnd(i * 11) * 130,
  txt: ['1.618', '-24,67', '270/63', '20 NĂM', '-61%', '68,6%', '765 TỶ', '1.600', 'VJC', '19 TRẦN'][i % 10],
}));
const Foreground: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const k = 1.5;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(540px, 960px) scale(${cam.z * 1.22}) translate(${-cam.x * k}px, ${-cam.y * k}px)`,
        transformOrigin: '0 0',
        filter: 'blur(4px)',
        opacity: 0.45,
        pointerEvents: 'none',
      }}
    >
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.25, background: 'rgba(236,226,206,.14)'}} />}
          {e.k === 1 && (
            <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 64 + e.w / 3.2, color: 'rgba(239,226,196,.13)'}}>
              {e.txt}
            </div>
          )}
          {e.k === 2 && (
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: 'rgba(255,210,150,.32)',
                boxShadow: '0 0 28px rgba(255,190,120,.38)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

/* ---------- board world content (10 stations, ZERO Dots!) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  const p = P;

  return (
    <>
      <Material />
      {/* Subtle static structural hairlines (NO Dots, NO SVG masks) */}
      {p.map((q, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: q.x - 1600, top: q.y, width: 3200, height: 2, background: 'rgba(239,226,196,.06)'}} />
          <div style={{position: 'absolute', left: q.x - 455, top: q.y - 950, width: 2, height: 1900, background: 'rgba(239,226,196,.05)'}} />
        </React.Fragment>
      ))}

      {/* ===== 0 (n1) — HOOK: 1.618,66 / -24,67 đ / đáy 9 tháng ===== */}
      <El x={p[0].x - 125} y={p[0].y - 50} at={0} kind="fade">
        <Cut src={`${EP}/img/_cutout/c01.png`} w={610} h={680} tone={SEPIA} />
      </El>
      <El x={p[0].x + 285} y={p[0].y - 120} at={F(0.25)} kind="up" rot={90}>
        <Txt s={86} c={C.mute}>VN-INDEX · 21/12</Txt>
      </El>
      <El x={p[0].x - 20} y={p[0].y - 430} at={F(0.35)} kind="left">
        <Tag bg={C.orange} c={C.bg} s={32}>ĐÁY THẤP NHẤT 9 THÁNG</Tag>
      </El>
      <El x={p[0].x - 20} y={p[0].y + 150} at={Sf(0, 0.14)} kind="pop">
        <Txt s={146} it ls={-6} c={C.cream}>
          <Count to={1618.66} at={Sf(0, 0.14)} dec={2} />
        </Txt>
      </El>
      <El x={p[0].x + 210} y={p[0].y + 265} at={Sf(0, 0.24)} kind="pop">
        <Tag bg={C.red} s={46}>−24,67 ĐIỂM (−1,5%)</Tag>
      </El>
      {/* Hook drop down to reveal the teaser */}
      <El x={p[0].x} y={p[0].y + 580} at={Sf(0, 0.56)} kind="left">
        <div style={{textAlign: 'center', width: 880}}>
          <Txt s={46} it c={C.mute} wrap>CON SỐ THẬT SỰ ĐÁNG LO</Txt>
          <Txt s={58} it c={C.orange} wrap>KHÔNG NẰM Ở CÚ GIẢM HÔM NAY</Txt>
        </div>
      </El>
      <El x={p[0].x} y={p[0].y + 760} at={Sf(0, 0.68)} kind="pop" z={0}>
        <div style={{width: 720, height: 118, background: C.red, transform: `skewX(-10deg) scaleX(${ramp(f, Sf(0, 0.68), 10)})`, transformOrigin: 'left'}} />
      </El>
      <El x={p[0].x} y={p[0].y + 760} at={Sf(0, 0.72)} kind="pop">
        <Txt s={82} it c="#fff">−16% TỪ ĐỈNH NĂM</Txt>
      </El>

      {/* ===== 1 (n2) — BREADTH: 270 giảm vs 63 tăng, VN30 24 đỏ ===== */}
      <El x={p[1].x} y={p[1].y - 540} at={T(1, 0.2)} kind="left">
        <Txt s={40} w={800} ls={5} c={C.mute}>ĐỘ RỘNG PHIÊN ĐẦU TUẦN · HOSE</Txt>
      </El>
      <El x={p[1].x - 10} y={p[1].y - 260} at={T(1, 0.15)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c02.png`} w={740} h={480} tone={SEPIA} />
      </El>
      <El x={p[1].x} y={p[1].y + 50} at={Sf(1, 0.22)} kind="pop">
        <Tag bg={C.red} s={44}>CÓ LÚC MẤT HƠN 33 ĐIỂM</Tag>
      </El>
      {/* Breadth comparison bars */}
      <El x={p[1].x - 10} y={p[1].y + 230} at={Sf(1, 0.36)} kind="left">
        <div style={{width: 820}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
            <Txt s={34} w={800} up={false} c={C.red}>Mã giảm giá</Txt>
            <Txt s={72} it c={C.red}><Count to={270} at={Sf(1, 0.36)} /></Txt>
          </div>
          <Bar at={Sf(1, 0.36)} w={820} h={46} color={C.red} r={8} />
        </div>
      </El>
      <El x={p[1].x - 10} y={p[1].y + 390} at={Sf(1, 0.48)} kind="left">
        <div style={{width: 820}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
            <Txt s={34} w={800} up={false} c={C.green}>Mã tăng giá</Txt>
            <Txt s={72} it c={C.green}><Count to={63} at={Sf(1, 0.48)} /></Txt>
          </div>
          <Bar at={Sf(1, 0.48)} w={191} h={46} color={C.green} r={8} />
        </div>
      </El>
      <El x={p[1].x + 210} y={p[1].y + 420} at={Sf(1, 0.56)} kind="pop">
        <Tag bg={C.cream} c={C.bg} s={34}>GẤP &gt; 4 LẦN</Tag>
      </El>
      <El x={p[1].x} y={p[1].y + 575} at={Sf(1, 0.68)} kind="up">
        <div style={{width: 820, padding: '22px 28px', border: `3px solid rgba(214,54,43,.65)`, background: 'rgba(20,14,14,.7)', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div>
            <Txt s={30} w={700} ls={3} c={C.mute}>RỔ VN30</Txt>
            <Txt s={66} it c={C.cream}>1.709,03 <span style={{fontSize: 32, color: C.red}}>−26,81 đ</span></Txt>
          </div>
          <div style={{textAlign: 'right'}}>
            <Txt s={42} it c={C.red}>24 ĐỎ</Txt>
            <Txt s={28} w={700} c={C.green}>5 XANH · 1 TC</Txt>
          </div>
        </div>
      </El>

      {/* ===== 2 (n3) — 20-YEAR TEST (with Tape on c03 calendar) ===== */}
      <El x={p[2].x - 160} y={p[2].y - 120} at={T(2, 0.1)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c03.png`} w={520} h={470} tone={SEPIA} />
      </El>
      <El x={p[2].x + 225} y={p[2].y - 165} at={Sf(2, 0.16)} kind="pop">
        <div style={{textAlign: 'center'}}>
          <Txt s={30} w={700} ls={4} c={C.mute}>CHƯA TỪNG CÓ TRONG</Txt>
          <Txt s={118} it c={C.orange}>20 NĂM</Txt>
          <Txt s={30} w={800} c={C.cream}>TỪ NĂM 2006</Txt>
        </div>
      </El>
      <El x={p[2].x} y={p[2].y - 470} at={T(2, 0.15)} kind="left">
        <Tag bg={C.red} s={38}>PHIÊN GIẢM THỨ 5 · DƯỚI T11: −2,06%</Tag>
      </El>
      {/* 4 monthly downward bars (T9, T10, T11, T12*) */}
      {[
        {m: 'T9', v: -3.47, h: 175, c: C.red, at: 0.34},
        {m: 'T10', v: -1.53, h: 90, c: '#b84238', at: 0.42},
        {m: 'T11', v: -5.11, h: 255, c: C.red, at: 0.50},
        {m: 'T12*', v: -2.06, h: 118, c: C.orange, at: 0.58},
      ].map((b, k) => {
        const bx = p[2].x - 300 + k * 200;
        const barH = b.h * ramp(f, Sf(2, b.at), 16);
        return (
          <React.Fragment key={b.m}>
            <div style={{position: 'absolute', left: bx - 55, top: p[2].y + 225, width: 110, height: barH, background: b.c, borderRadius: '0 0 8px 8px'}} />
            <El x={bx} y={p[2].y + 190} at={Sf(2, b.at)} kind="fade"><Txt s={36} w={900} c={C.cream}>{b.m}</Txt></El>
            <El x={bx} y={p[2].y + 258 + b.h} at={Sf(2, b.at + 0.05)} kind="pop"><Txt s={38} it c={b.c}>{fmtDec(b.v, 2)}%</Txt></El>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: p[2].x - 410, top: p[2].y + 223, width: 820, height: 4, background: 'rgba(239,226,196,.45)'}} />
      <El x={p[2].x} y={p[2].y + 625} at={Sf(2, 0.72)} kind="up">
        <div style={{textAlign: 'center', width: 820}}>
          <Txt s={32} w={700} up={false} c={C.mute} wrap>
            Mốc cuối tháng 11: <b style={{color: C.cream}}>1.652,64 điểm</b> · *T12 tạm tính đến 21/12 (−33,98 đ)
          </Txt>
          <Txt s={26} w={700} up={false} c={C.gold} wrap>
            Kỷ lục cũ chạm T12 chỉ 3 tháng (2011, 2016)
          </Txt>
        </div>
      </El>

      {/* ===== 3 (n4) — LIQUIDITY (c04 glass cylinder with rising amber fill ~35%) ===== */}
      <El x={p[3].x - 220} y={p[3].y + 60} at={T(3, 0.05)} kind="fade">
        <Cut
          src={`${EP}/img/_cutout/c04.png`}
          w={470}
          h={650}
          tone={SEPIA}
          fill={0.35 * ramp(f, Sf(3, 0.34), 28)}
          fillColor={C.orange}
        />
      </El>
      <El x={p[3].x + 20} y={p[3].y - 510} at={T(3, 0.15)} kind="left">
        <Txt s={42} w={900} c={C.orange}>THANH KHOẢN BỐC HƠI 7 THÁNG</Txt>
      </El>
      <El x={p[3].x + 195} y={p[3].y - 260} at={Sf(3, 0.2)} kind="pop">
        <div style={{textAlign: 'center'}}>
          <Txt s={28} w={700} ls={3} c={C.mute}>HOSE HÔM NAY</Txt>
          <Txt s={96} it c={C.cream}><Count to={14722} at={Sf(3, 0.2)} /></Txt>
          <Txt s={32} w={800} c={C.mute}>TỶ ĐỒNG</Txt>
        </div>
      </El>
      <El x={p[3].x + 195} y={p[3].y - 30} at={Sf(3, 0.36)} kind="left">
        <div style={{width: 440, padding: '18px 22px', background: 'rgba(25,22,18,.82)', borderLeft: `8px solid ${C.orange}`, borderRadius: 8}}>
          <Txt s={28} w={700} up={false} c={C.mute}>Khớp lệnh thực</Txt>
          <Txt s={58} it c={C.cream}>~9.570 TỶ</Txt>
          <Txt s={30} w={900} c={C.orange}>&gt; 1/3 LÀ THỎA THUẬN</Txt>
        </div>
      </El>
      {/* Jan peak vs Dec avg bars */}
      <El x={p[3].x + 195} y={p[3].y + 340} at={Sf(3, 0.56)} kind="up">
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 46, height: 320}}>
          {[
            {l: 'T1/2026', v: '38.643', h: 250, c: '#6e6659'},
            {l: 'T12/2026', v: '~15.000', h: 97, c: C.red},
          ].map((col, idx) => (
            <div key={col.l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <Txt s={34} it c={idx ? C.red : C.cream}>{col.v}</Txt>
              <div style={{width: 145, height: col.h * ramp(f, Sf(3, 0.56 + idx * 0.08), 18), background: col.c, borderRadius: 6}} />
              <Txt s={26} w={800} c={C.mute}>{col.l}</Txt>
            </div>
          ))}
        </div>
      </El>
      <El x={p[3].x + 195} y={p[3].y + 560} at={Sf(3, 0.72)} kind="pop">
        <Tag bg={C.red} s={46}>−61% SO VỚI ĐỈNH T1</Tag>
      </El>

      {/* ===== 4 (n5) — FOREIGN SURFACE: -765 tỷ (BW person, NO fill!) ===== */}
      <El x={p[4].x + 195} y={p[4].y + 130} at={T(4, 0.05)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c05.png`} w={520} h={740} tone={BW} />
      </El>
      <El x={p[4].x - 165} y={p[4].y - 340} at={T(4, 0.2)} kind="left">
        <Txt s={42} w={900} c={C.mute} wrap>
          <span style={{color: C.cream}}>CÓ PHẢI CHỈ DO</span><br />
          <span style={{color: C.red}}>KHỐI NGOẠI BÁN THÁO?</span>
        </Txt>
      </El>
      <El x={p[4].x - 185} y={p[4].y - 40} at={Sf(4, 0.38)} kind="pop">
        <div style={{textAlign: 'left'}}>
          <Txt s={30} w={700} ls={3} c={C.mute}>BÁN RÒNG TRÊN HOSE</Txt>
          <Txt s={140} it c={C.red}>−<Count to={765} at={Sf(4, 0.38)} /></Txt>
          <Txt s={46} w={900} c={C.cream}>TỶ ĐỒNG</Txt>
        </div>
      </El>
      <El x={p[4].x - 175} y={p[4].y + 290} at={Sf(4, 0.62)} kind="up">
        <div style={{width: 440, padding: '20px 24px', border: `3px dashed ${C.orange}`, borderRadius: 10}}>
          <Txt s={32} w={800} up={false} c={C.orange} wrap>Nhìn bề mặt thì đáng sợ…</Txt>
          <Txt s={28} w={600} up={false} c={C.cream} wrap>Nhưng nhìn sâu vào từng mã lại rất khác →</Txt>
        </div>
      </El>

      {/* ===== 5 (n6) — DEEP DIVE: VJC 525 tỷ (68,6%), FPT +114, VNM +100 (Tape) ===== */}
      <El x={p[5].x - 185} y={p[5].y - 220} at={T(5, 0.1)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c06.png`} w={490} h={430} tone={SEPIA} />
      </El>
      <El x={p[5].x + 225} y={p[5].y - 210} at={Sf(5, 0.2)} kind="pop">
        <div style={{position: 'relative', width: 320, height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={320} height={320} viewBox="0 0 320 320" style={{position: 'absolute'}}>
            <circle cx={160} cy={160} r={126} fill="none" stroke="rgba(239,226,196,.15)" strokeWidth={34} />
            <circle
              cx={160}
              cy={160}
              r={126}
              fill="none"
              stroke={C.orange}
              strokeWidth={34}
              pathLength={100}
              strokeDasharray={`${68.6 * ramp(f, Sf(5, 0.2), 26)} 100`}
              transform="rotate(-90 160 160)"
            />
          </svg>
          <div style={{textAlign: 'center'}}>
            <Txt s={72} it c={C.orange}>68,6%</Txt>
            <Txt s={24} w={800} c={C.cream}>RIÊNG VJC</Txt>
          </div>
        </div>
      </El>
      <El x={p[5].x} y={p[5].y - 510} at={T(5, 0.15)} kind="left">
        <Txt s={42} w={900} c={C.green}>BÓC TÁCH KHỐI NGOẠI</Txt>
      </El>
      <El x={p[5].x} y={p[5].y + 110} at={Sf(5, 0.34)} kind="up">
        <div style={{width: 820, padding: '22px 26px', background: 'rgba(18,30,24,.88)', borderLeft: `8px solid ${C.orange}`, borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div>
            <Txt s={46} w={900} c={C.cream}>VJC: −525 TỶ</Txt>
            <Txt s={28} w={700} up={false} c={C.mute}>Chủ yếu qua giao dịch thỏa thuận</Txt>
          </div>
          <Tag bg={C.green} c={C.bg} s={40}>VẪN +3,6%</Tag>
        </div>
      </El>
      <El x={p[5].x} y={p[5].y + 280} at={Sf(5, 0.56)} kind="left">
        <div style={{width: 820, textAlign: 'center'}}>
          <Txt s={34} w={800} c={C.mute}>PHẦN BÁN RÒNG CÒN LẠI TRÊN HOSE</Txt>
          <Txt s={84} it c={C.cream}>CHỈ ~<Count to={240} at={Sf(5, 0.56)} /> TỶ</Txt>
        </div>
      </El>
      <El x={p[5].x - 210} y={p[5].y + 490} at={Sf(5, 0.68)} kind="pop">
        <div style={{width: 380, padding: '22px 20px', background: 'rgba(72,213,151,.14)', border: `3px solid ${C.green}`, borderRadius: 12, textAlign: 'center'}}>
          <Txt s={44} w={900} c={C.cream}>FPT</Txt>
          <Txt s={58} it c={C.green}>+114 TỶ</Txt>
        </div>
      </El>
      <El x={p[5].x + 210} y={p[5].y + 490} at={Sf(5, 0.74)} kind="pop">
        <div style={{width: 380, padding: '22px 20px', background: 'rgba(72,213,151,.14)', border: `3px solid ${C.green}`, borderRadius: 12, textAlign: 'center'}}>
          <Txt s={44} w={900} c={C.cream}>VNM</Txt>
          <Txt s={58} it c={C.green}>+100 TỶ</Txt>
        </div>
      </El>

      {/* ===== 6 (n7) — DEPOSIT RATES FLOW (c07 vault door SEPIA) ===== */}
      <El x={p[6].x} y={p[6].y - 510} at={T(6, 0.12)} kind="left">
        <Txt s={48} it c={C.gold}>VẬY TIỀN NỘI ĐANG ĐI ĐÂU?</Txt>
      </El>
      <El x={p[6].x} y={p[6].y - 165} at={T(6, 0.08)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c07.png`} w={540} h={520} tone={SEPIA} />
      </El>
      {/* Causal flow 3 stacked cards with arrows */}
      {[
        {y: 205, title: 'LÃI SUẤT HUY ĐỘNG TĂNG', sub: 'Kênh gửi tiết kiệm an toàn hơn', c: C.gold, at: 0.28},
        {y: 385, title: 'CHI PHÍ CƠ HỘI CỔ PHIẾU CAO', sub: 'Dòng tiền thận trọng, ưu tiên quan sát', c: C.orange, at: 0.50},
        {y: 565, title: 'THANH KHOẢN 7 THÁNG ĐI XUỐNG', sub: 'Dòng tiền đứng ngoài thị trường', c: C.red, at: 0.70},
      ].map((st, idx) => (
        <React.Fragment key={st.title}>
          <El x={p[6].x} y={p[6].y + st.y} at={Sf(6, st.at)} kind="left">
            <div style={{width: 800, padding: '20px 26px', background: 'rgba(20,16,12,.84)', borderLeft: `10px solid ${st.c}`, borderRadius: 10}}>
              <Txt s={36} w={900} c={st.c}>{st.title}</Txt>
              <Txt s={28} w={600} up={false} c={C.cream}>{st.sub}</Txt>
            </div>
          </El>
          {idx < 2 && (
            <El x={p[6].x} y={p[6].y + st.y + 90} at={Sf(6, st.at + 0.1)} kind="fade">
              <Txt s={38} c={C.cream}>↓</Txt>
            </El>
          )}
        </React.Fragment>
      ))}

      {/* ===== 7 (n8) — DIVERGENCE & SEASONALITY (BW analyst c08, NO fill!) ===== */}
      <El x={p[7].x + 215} y={p[7].y + 185} at={T(7, 0.06)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c08.png`} w={490} h={690} tone={BW} />
      </El>
      <El x={p[7].x - 165} y={p[7].y - 470} at={T(7, 0.16)} kind="left">
        <Txt s={44} it c={C.cream}>PHÂN HÓA MẠNH</Txt>
      </El>
      {/* Left column losers */}
      <El x={p[7].x - 190} y={p[7].y - 210} at={Sf(7, 0.22)} kind="left">
        <div style={{width: 440, padding: '18px 22px', background: 'rgba(46,15,15,.85)', borderLeft: `8px solid ${C.red}`, borderRadius: 10}}>
          {[
            ['VPB', '−4,3%'],
            ['TCB', '−3,7%'],
            ['VHM', '−3,6%'],
            ['PNJ', 'GIẢM SÀN'],
          ].map(([code, val]) => (
            <div key={code} style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12}}>
              <Txt s={36} w={900} c={C.cream}>{code}</Txt>
              <Txt s={36} it c={C.red}>{val}</Txt>
            </div>
          ))}
        </div>
      </El>
      {/* KLB outlier */}
      <El x={p[7].x - 190} y={p[7].y + 105} at={Sf(7, 0.48)} kind="pop">
        <div style={{width: 440, padding: '20px 22px', background: 'rgba(18,46,34,.9)', border: `3px solid ${C.green}`, borderRadius: 10, textAlign: 'center'}}>
          <Txt s={34} w={900} c={C.green}>KLB · NGƯỢC DÒNG</Txt>
          <Txt s={62} it c={C.cream}>19 PHIÊN TRẦN</Txt>
        </div>
      </El>
      {/* Seasonality & Wall Street */}
      <El x={p[7].x - 190} y={p[7].y + 380} at={Sf(7, 0.68)} kind="up">
        <div style={{width: 440, padding: '20px 22px', background: 'rgba(20,28,42,.88)', borderLeft: `8px solid ${C.blue}`, borderRadius: 10}}>
          <Txt s={28} w={700} ls={2} c={C.blue}>MÙA VỤ &amp; QUỐC TẾ</Txt>
          <Txt s={44} it c={C.cream}>T12: 60% TĂNG</Txt>
          <Txt s={28} w={700} up={false} c={C.mute}>S&amp;P 500 vừa tăng +5,9%</Txt>
          <Txt s={26} w={600} up={false} c={C.gold}>Nasdaq +7,7% (3 phiên cuối tuần)</Txt>
        </div>
      </El>

      {/* ===== 8 (mk) — MẶT KHÁC (crimson tint, 3 risk cards) ===== */}
      <El x={p[8].x - 365} y={p[8].y} at={T(8, 0)} kind="up" rot={-90}>
        <Txt s={140} c={C.red}>MẶT KHÁC</Txt>
      </El>
      <div style={{position: 'absolute', left: p[8].x - 260, top: p[8].y - 610, width: 6, height: 1220, background: C.red, opacity: 0.72, borderRadius: 3}} />
      {[
        {
          y: -400,
          k: '01',
          title: 'DƯỚI MA5 · MA20 · MA50',
          val: '1.580 – 1.600 Đ',
          sub: 'Nếu thủng vùng hỗ trợ cứng, áp lực bán có thể gia tăng',
          c: C.red,
          at: 0.14,
        },
        {
          y: -10,
          k: '02',
          title: 'NGOẠI & ETF VẪN RÚT 10T',
          val: '121.900 TỶ ĐỒNG',
          sub: 'ETF VN rút 7.233 tỷ — ngược ETF toàn cầu hút 348,2 tỷ USD (T10)',
          c: C.orange,
          at: 0.40,
        },
        {
          y: 380,
          k: '03',
          title: 'RẺ CHƯA CHẮC TẠO ĐÁY',
          val: 'P/E 10,4× (TB: 13,5×)',
          sub: 'Lợi suất trái phiếu Mỹ gần 5% và dầu Brent quanh 90 USD',
          c: C.gold,
          at: 0.68,
        },
      ].map((r) => (
        <El key={r.k} x={p[8].x + 115} y={p[8].y + r.y} at={Sf(8, r.at)} kind="left">
          <div style={{width: 635, padding: '26px 30px', border: `3px dashed ${r.c}`, background: 'rgba(28,10,10,.82)', borderRadius: 12}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8}}>
              <Tag bg={r.c} c={r.c === C.red ? '#fff' : C.bg} s={26}>{r.k}</Tag>
              <Txt s={30} w={800} c={C.cream}>{r.title}</Txt>
            </div>
            <Txt s={58} it c={r.c}>{r.val}</Txt>
            <div style={{marginTop: 10}}>
              <Txt s={26} w={600} up={false} c={C.mute} wrap lh={1.32}>{r.sub}</Txt>
            </div>
          </div>
        </El>
      ))}

      {/* ===== 9 (n9) — CLOSING QUESTION + SUMMARY + 08:00 & 19:00 + DISCLAIMER ===== */}
      <El x={p[9].x} y={p[9].y - 310} at={T(9, 0.12)} kind="pop">
        <Tag bg={C.orange} c={C.bg} s={32}>CÂU HỎI CHO BẠN</Tag>
      </El>
      <El x={p[9].x} y={p[9].y - 75} at={T(9, 0.2)} kind="up">
        <div style={{width: 870, textAlign: 'center'}}>
          <Txt s={54} w={900} c={C.cream} wrap lh={1.18}>
            HAI TUẦN CUỐI NĂM:<br />
            <span style={{color: C.green}}>GIỮ VỮNG 1.600 ĐIỂM</span><br />
            HAY <span style={{color: C.red}}>THANH KHOẢN ĐỨNG NGOÀI?</span>
          </Txt>
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 215} at={Sf(9, 0.42)} kind="pop">
        <Tag bg={C.cream} c={C.bg} s={34}>BÌNH LUẬN GÓC NHÌN CỦA BẠN ↓</Tag>
      </El>

      {/* Summary card below */}
      <El x={p[9].x} y={p[9].y + 530} at={Sf(9, 0.56)} kind="left">
        <Txt s={34} w={800} ls={6} c={C.orange}>TỔNG KẾT · 21/12/2026</Txt>
      </El>
      {[
        {y: 660, v: '1.618,66 Đ', l: 'VN-Index đáy 9 tháng', g: '−24,67 đ', gc: C.red},
        {y: 805, v: '68,6% VJC', l: 'Tỷ trọng bán ròng ngoại HOSE', g: 'VJC +3,6%', gc: C.green},
        {y: 950, v: '−61% ĐỈNH T1', l: 'Thanh khoản bình quân T12', g: '7 THÁNG ↓', gc: C.orange},
      ].map((r, k) => (
        <El key={r.v} x={p[9].x} y={p[9].y + r.y} at={Sf(9, 0.58 + k * 0.06)} kind="left">
          <div style={{width: 820, padding: '18px 26px', background: 'rgba(18,22,20,.88)', borderLeft: `8px solid ${r.gc}`, borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <Txt s={50} it c={C.cream}>{r.v}</Txt>
              <Txt s={26} w={700} up={false} c={C.mute}>{r.l}</Txt>
            </div>
            <Tag bg={r.gc} c={r.gc === C.green || r.gc === C.orange ? C.bg : '#fff'} s={30}>{r.g}</Tag>
          </div>
        </El>
      ))}

      {/* Schedule badge 08:00 & 19:00 */}
      <El x={p[9].x} y={p[9].y + 1110} at={Sf(9, 0.78)} kind="pop">
        <div style={{padding: '16px 34px', border: `3px solid ${C.orange}`, background: 'rgba(28,20,12,.92)', borderRadius: 40}}>
          <Txt s={30} w={900} ls={2} c={C.orange}>THEO DÕI LÚC 08:00 &amp; 19:00 MỖI NGÀY</Txt>
        </div>
      </El>

      {/* Small text disclaimer ONLY at closing frame (NOT spoken!) */}
      <El x={p[9].x} y={p[9].y + 1235} at={Sf(9, 0.8)} kind="fade">
        <div style={{width: 880, fontFamily: font, fontSize: 22, color: C.mute, textAlign: 'center', lineHeight: 1.45}}>
          Nội dung mang tính thông tin, không phải khuyến nghị đầu tư.
        </div>
      </El>
    </>
  );
};

/* ---------- channel identity: Góc nhìn đa chiều ---------- */
export const Logo: React.FC<{size?: number}> = ({size = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16 * size}}>
    <Img src={staticFile('brand/logo-icon-dark.png')} style={{height: 86 * size}} />
    <Img src={staticFile('brand/logo-wordline-dark.png')} style={{height: 24 * size}} />
  </div>
);

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = TOTAL - F(OUTRO);
  if (f < a) return null;
  const k = ramp(f, a, 8);
  const p = ramp(f, a + 2, 18);
  const shine = interpolate(f, [a + 10, a + 34], [-40, 140], cl);
  return (
    <AbsoluteFill
      style={{
        background: '#f7f6f4',
        clipPath: `circle(${k * 120}% at 50% 50%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <div style={{position: 'relative', width: 800, opacity: p, transform: `scale(${0.92 + 0.08 * p})`}}>
        <Img src={staticFile('brand/logo-full.png')} style={{width: '100%', display: 'block'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(100deg, transparent ${shine - 12}%, rgba(255,255,255,.72) ${shine}%, transparent ${shine + 12}%)`,
            WebkitMaskImage: `url(${staticFile('brand/logo-full.png')})`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </div>
      <div
        style={{
          marginTop: 64,
          opacity: ramp(f, a + 20, 10),
          fontFamily: font,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 5,
          color: '#55504a',
        }}
      >
        08:00 &amp; 19:00 MỖI NGÀY
      </div>
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const VnIndexDay9ThangBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Board cam={cam} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: `translate(540px, 960px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
          transformOrigin: '0 0',
        }}
      >
        <World />
      </div>
      <Foreground cam={cam} />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,.58))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          opacity: 0.92 * (1 - ramp(f, TOTAL - F(OUTRO) - 6, 6)),
        }}
      >
        <Logo size={1} />
      </div>
      <Outro />
      <Audio src={staticFile('board-music.m4a')} volume={0.22} loop />
      {VOICE.map((v, i) => (
        <Sequence key={v} from={T(i)}>
          <Audio src={staticFile(`${EP}/voice/${v}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
