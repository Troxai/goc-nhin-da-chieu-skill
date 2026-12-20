import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

/* =========================================================================
   GÓC NHÌN ĐA CHIỀU — Tỷ giá USD đỉnh lịch sử 25.725 đồng (20/12/2026)
   Original FptBoard infinite-board style:
   - Dark textured board with smooth chapter tints (NO SVG feTurbulence!)
   - Monotone Hermite spline camera in log-zoom space across 10 zigzag stations
   - Zero Dots / dotted threads / huge SVG masks (fast swangle render)
   - Cutouts: SEPIA for objects/buildings (c01..c07), BW for person (c08)
   - Tape pinned on 2 stations (c03, c06)
   - Rising color fill ONLY on objects (c01, c07), NEVER on person (c08)
   - Zero spoken disclaimer; small text disclaimer at closing summary card
   - Official brand logo top-left + 1.8s light circular outro
   ========================================================================= */

export const FPS = 30;
// Exact VieNeu-TTS 'Thanh Bình' durations + 0.25s breath (total audio 149.75s -> 152.25s + 1.8s outro = 154.05s).
// Order: n1..n8, mk (Mặt khác), n9 (Câu hỏi kết + CTA 08:00 & 19:00)
export const LINES = [15.5, 14.99, 13.35, 15.45, 13.18, 18.18, 12.73, 15.3, 21.88, 11.69];
export const VOICE = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'mk', 'n9'];
const EP = 'episodes/2026-12-20-ty-gia-usd-25725';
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
const SEPIA = 'grayscale(1) sepia(.58) contrast(1.16) brightness(.94)';
const BW = 'grayscale(1) contrast(1.22) brightness(.95)';

/* ---------- stations (world coordinates — zigzag like FptBoard) ---------- */
const P = [
  {x: 0, y: 0},       // 0 n1 hook: 25.725 vs 2,16%
  {x: -170, y: 1900}, // 1 n2 band: 26.961 / 27.011 / VCB 26.250
  {x: 220, y: 3800},  // 2 n3 black market spread: 1.421 -> 40 đ (Tape)
  {x: -200, y: 5750}, // 3 n4 global: DXY 106+, Fed 4-4,25%, ECB 2,75%
  {x: 200, y: 7650},  // 4 n5 paradox: OMO -51.527 tỷ vs qua đêm 2,16%
  {x: -160, y: 9550}, // 5 n6 FX Swap 5 tỷ USD (Tape)
  {x: 200, y: 11450}, // 6 n7 buffer: FDI 24,08 tỷ, vốn ngoại >6 tỷ USD
  {x: -150, y: 13350},// 7 n8 term gap & 3 triệu tỷ credit 2027 (BW person, no fill)
  {x: 150, y: 15250}, // 8 mk Mặt khác (burgundy)
  {x: 0, y: 17150},   // 9 n9 closing question + summary + 08:00 & 19:00
];

/* ---------- camera: monotone Hermite spline, zoom in log space ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [{f: 0, x: P[0].x, y: P[0].y + 80, z: 0.88}];
  for (let i = 0; i < NL; i++) {
    const s = T(i);
    const e = T(i) + F(LINES[i]);
    if (i > 0) k.push({f: s + 8, x: P[i].x, y: P[i].y, z: 1.0});
    if (i === 0) {
      k.push({f: Sf(0, 0.45), x: 14, y: 110, z: 1.0});
      k.push({f: Sf(0, 0.62), x: 0, y: 780, z: 1.06});
      k.push({f: e - 10, x: 12, y: 800, z: 1.11});
      continue;
    }
    if (i === 9) {
      k.push({f: Sf(9, 0.46), x: P[9].x, y: P[9].y - 60, z: 1.05});
      k.push({f: Sf(9, 0.60), x: P[9].x, y: P[9].y + 880, z: 0.98});
      k.push({f: TOTAL, x: P[9].x + 8, y: P[9].y + 910, z: 1.04});
      break;
    }
    k.push({f: e - 14, x: P[i].x + (i % 2 ? -18 : 18), y: P[i].y + 30, z: 1.05});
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
          ? `translateX(${(1 - p) * -76}px)`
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
      }}>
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
}> = ({s, c = C.cream, w = 900, it, ls = -1, children, up = true, lh = 1.05, wrap = false}) => (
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
      textShadow: '0 6px 24px rgba(0,0,0,.48)',
    }}>
    {children}
  </div>
);

const Count: React.FC<{to: number; at: number; dur?: number; dec?: number}> = ({to, at, dur = 22, dec = 0}) => {
  const f = useCurrentFrame();
  const v = to * ramp(f, at, dur);
  return <>{dec ? v.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : fmtInt(v)}</>;
};

const Cut: React.FC<{
  src: string;
  w: number;
  h: number;
  tone?: string;
  fill?: number;
  fillColor?: string;
}> = ({src, w, h, tone = SEPIA, fill = 0, fillColor = C.orange}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        objectPosition: 'bottom',
        filter: `${tone} drop-shadow(0 18px 28px rgba(0,0,0,.55))`,
      }}
    />
    {fill > 0 && (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: fillColor,
          opacity: 0.72,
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

const Tag: React.FC<{children: React.ReactNode; bg?: string; s?: number; fg?: string}> = ({
  children,
  bg = C.red,
  s = 44,
  fg = '#fff',
}) => (
  <div
    style={{
      background: bg,
      padding: '7px 20px',
      fontFamily: font,
      fontWeight: 900,
      fontSize: s,
      color: fg,
      fontStyle: 'italic',
      whiteSpace: 'nowrap',
      boxShadow: '0 8px 22px rgba(0,0,0,.35)',
    }}>
    {children}
  </div>
);

const Rule: React.FC<{at: number; w: number; h?: number; color?: string; dur?: number}> = ({
  at,
  w,
  h = 4,
  color = 'rgba(239,226,196,.4)',
  dur = 12,
}) => {
  const f = useCurrentFrame();
  return <div style={{width: w * ramp(f, at, dur), height: h, background: color}} />;
};

const Bar: React.FC<{at: number; w: number; h?: number; color: string; dur?: number}> = ({
  at,
  w,
  h = 36,
  color,
  dur = 18,
}) => {
  const f = useCurrentFrame();
  return <div style={{width: w * ramp(f, at, dur), height: h, background: color, borderRadius: 3}} />;
};

/* ---------- board texture (parallax, NO feTurbulence!) ---------- */
const waveLines = (() => {
  let d = '';
  for (let i = 0; i < 46; i++) {
    const y0 = i * 44;
    d += `M0 ${y0} `;
    for (let x = 0; x <= 1200; x += 60) {
      d += `L${x} ${(y0 + 24 * Math.sin(x / 180 + i * 0.35) + 12 * Math.sin(x / 68 + i)).toFixed(1)} `;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='2024'><path d='${d}' fill='none' stroke='rgba(255,255,255,0.055)' stroke-width='2'/></svg>`,
  )}")`;
})();

// Chapter tints: charcoal -> slate -> bronze -> navy -> teal -> warm paper-brown -> moss -> amber charcoal -> burgundy (Mặt khác) -> deep slate
const TINT = [
  '#1d1b19',
  '#16222c',
  '#272017',
  '#151e30',
  '#122726',
  '#2a2118',
  '#10291d',
  '#241c14',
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
  return {mid: `rgb(${c})`, edge: `rgb(${c.map((v) => Math.round(v * 0.5))})`};
};

const Board: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const f = useCurrentFrame();
  const t = tintAt(f);
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${t.mid}, ${t.edge} 76%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: waveLines,
          backgroundSize: `${1200 * Math.max(0.55, cam.z)}px ${2024 * Math.max(0.55, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
      {/* Lightweight CSS subtle grain pattern instead of heavy SVG feTurbulence */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(239,226,196,0.035) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.02) 1px, transparent 0)',
          backgroundSize: '28px 28px',
          backgroundPosition: `${-cam.x * 0.12}px ${-cam.y * 0.12}px`,
          pointerEvents: 'none',
        }}
      />
    </>
  );
};

/* ---------- material layer: faint newsprint, tape on 2 stations, crop marks ---------- */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const News: React.FC<{seed: number}> = ({seed}) => (
  <div style={{width: 580, height: 760, background: 'rgba(239,226,196,.042)', padding: 32, boxSizing: 'border-box'}}>
    <div style={{height: 40, width: '68%', background: 'rgba(239,226,196,.13)'}} />
    <div style={{height: 3, background: 'rgba(239,226,196,.12)', margin: '18px 0 22px'}} />
    <div style={{display: 'flex', gap: 20}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 22}, (_, r) => (
            <div
              key={r}
              style={{
                height: 7,
                margin: '0 0 11px',
                width: `${58 + rnd(seed * 97 + c * 31 + r) * 42}%`,
                background: 'rgba(239,226,196,.10)',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);

const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 165}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 22,
      width: w,
      height: 44,
      transform: `rotate(${r}deg)`,
      zIndex: 8,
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
          left: x + sx * 480 - (sx > 0 ? 48 : 0),
          top: y + sy * 830 - (sy > 0 ? 48 : 0),
          width: 48,
          height: 48,
          borderLeft: sx < 0 ? '3px solid rgba(239,226,196,.25)' : undefined,
          borderRight: sx > 0 ? '3px solid rgba(239,226,196,.25)' : undefined,
          borderTop: sy < 0 ? '3px solid rgba(239,226,196,.25)' : undefined,
          borderBottom: sy > 0 ? '3px solid rgba(239,226,196,.25)' : undefined,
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
            left: q.x + (i % 2 ? 150 : -740),
            top: q.y - 680 + (i % 3) * 110,
            transform: `rotate(${(rnd(i) - 0.5) * 9}deg)`,
          }}>
          <News seed={i} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: q.x + (i % 2 ? -760 : 250),
            top: q.y + 240,
            transform: `rotate(${(rnd(i + 9) - 0.5) * 11}deg) scale(.78)`,
          }}>
          <News seed={i + 20} />
        </div>
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 390,
            top: q.y - 805,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.32)',
          }}>
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
        {/* subtle structural grid crosshairs */}
        <div style={{position: 'absolute', left: q.x - 1600, top: q.y, width: 3200, height: 2, background: 'rgba(239,226,196,.06)'}} />
        <div style={{position: 'absolute', left: q.x - 460, top: q.y - 980, width: 2, height: 1960, background: 'rgba(239,226,196,.05)'}} />
      </React.Fragment>
    ))}
    {/* Tape pinned on 2 stations only: c03 (station 2) & c06 (station 5) */}
    <Tape x={P[2].x - 210} y={P[2].y - 108} r={-8} w={155} />
    <Tape x={P[5].x + 225} y={P[5].y - 295} r={6} w={155} />
  </>
);

/* ---------- foreground parallax drift layer (blur CSS omitted from big layer for speed) ---------- */
const FG = Array.from({length: 34}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1500,
  y: -700 + i * 480 + rnd(i * 5) * 160,
  r: (rnd(i * 7) - 0.5) * 45,
  k: i % 3,
  w: 60 + rnd(i * 11) * 110,
  txt: ['25.725', '2,16%', '106,3', '4,25%', '2,75%', '97.694', '24,08', '3 TR', '40 Đ', '2,01%'][i % 10],
}));
const Foreground: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const k = 1.48;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(540px, 960px) scale(${cam.z * 1.2}) translate(${-cam.x * k}px, ${-cam.y * k}px)`,
        transformOrigin: '0 0',
        opacity: 0.24,
        pointerEvents: 'none',
      }}>
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.25, background: 'rgba(236,226,206,.12)'}} />}
          {e.k === 1 && (
            <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 66 + e.w / 3, color: 'rgba(239,226,196,.18)'}}>
              {e.txt}
            </div>
          )}
          {e.k === 2 && <div style={{width: 12, height: 12, borderRadius: 6, background: 'rgba(242,175,90,.42)'}} />}
        </div>
      ))}
    </div>
  );
};

/* ---------- board content (10 stations, NO Dots anywhere!) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  const p = P;
  return (
    <>
      <Material />

      {/* 0 — n1 HOOK: Tỷ giá trung tâm đỉnh lịch sử 25.725 vs lãi suất qua đêm 2,16% */}
      <El x={p[0].x - 150} y={p[0].y + 20} at={0} kind="fade">
        {/* Object cutout SEPIA + rising amber fill */}
        <Cut
          src={`${EP}/img/_cutout/c01.png`}
          w={490}
          h={720}
          tone={SEPIA}
          fill={ramp(f, T(0, 0.8), 38)}
          fillColor={C.orange}
        />
      </El>
      <El x={p[0].x + 385} y={p[0].y - 50} at={F(0.25)} kind="up" rot={90}>
        <Txt s={78} c={C.gold}>TỶ GIÁ · 20/12</Txt>
      </El>
      <El x={p[0].x + 30} y={p[0].y - 255} at={T(0, 1.0)} kind="pop">
        <Tag bg={C.red} s={40}>ĐỈNH LỊCH SỬ</Tag>
      </El>
      <El x={p[0].x + 25} y={p[0].y + 10} at={T(0, 1.3)} kind="pop">
        <Txt s={148} it ls={-5} c={C.cream}>
          <Count to={25725} at={T(0, 1.3)} dur={26} />
        </Txt>
      </El>
      <El x={p[0].x + 25} y={p[0].y + 125} at={T(0, 1.7)} kind="up">
        <Txt s={34} w={800} c={C.gold} ls={2}>ĐỒNG / USD · TRUNG TÂM</Txt>
      </El>
      <El x={p[0].x + 25} y={p[0].y + 210} at={T(0, 2.8)} kind="pop">
        <Tag bg={C.orange} fg={C.bg} s={44}>+604 ĐỒNG SO VỚI 2025</Tag>
      </El>

      {/* Lower punch scrolled down inside hook */}
      <El x={p[0].x} y={p[0].y + 520} at={Sf(0, 0.50)} kind="left">
        <div style={{textAlign: 'center'}}>
          <Txt s={48} it c={C.mute}>NHƯNG ĐIỀU KHÓ HIỂU NHẤT:</Txt>
          <Txt s={52} it c={C.cream}>LÃI SUẤT QUA ĐÊM LẠI RƠI VỀ</Txt>
        </div>
      </El>
      <El x={p[0].x} y={p[0].y + 795} at={Sf(0, 0.63)} kind="fade" z={0}>
        <div
          style={{
            width: 720,
            height: 185,
            background: C.red,
            transform: `skewX(-10deg) scaleX(${ramp(f, Sf(0, 0.63), 10)})`,
            transformOrigin: 'left',
          }}
        />
      </El>
      <El x={p[0].x} y={p[0].y + 790} at={Sf(0, 0.66)} kind="pop">
        <Txt s={215} it ls={-8} c="#fff">
          <Count to={2.16} at={Sf(0, 0.66)} dec={2} dur={20} />%
        </Txt>
      </El>
      <El x={p[0].x} y={p[0].y + 935} at={Sf(0, 0.78)} kind="up">
        <Tag bg={C.cream} fg={C.bg} s={34}>VÌ SAO HAI ĐẦU LẠI NGƯỢC NHAU?</Tag>
      </El>

      {/* 1 — n2 BIÊN ĐỘ NHNN & VIETCOMBANK */}
      <El x={p[1].x} y={p[1].y - 540} at={T(1, 0.15)} kind="left">
        <Txt s={40} w={800} ls={4} c={C.blue}>BIÊN ĐỘ ±5% · NGÂN HÀNG NHÀ NƯỚC</Txt>
      </El>
      <El x={p[1].x} y={p[1].y - 490} at={T(1, 0.25)} kind="fade">
        <Rule at={T(1, 0.25)} w={780} h={4} color={C.blue} />
      </El>
      <El x={p[1].x + 245} y={p[1].y + 40} at={T(1, 0.1)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c02.png`} w={400} h={620} tone={SEPIA} />
      </El>
      {[
        {y: -310, label: 'Sở GD NHNN mua vào', val: '25.500 đ', frac: 0.48, c: C.mute, at: 0.5},
        {y: -120, label: 'Vietcombank bán ra', val: '26.250 đ', frac: 0.73, c: C.green, at: 1.6},
        {y: 70, label: 'Sở GD NHNN bán ra', val: '26.961 đ', frac: 0.96, c: C.orange, at: 2.6},
        {y: 260, label: 'Trần biên độ (+5%)', val: '27.011 đ', frac: 1.0, c: C.red, at: 3.4},
      ].map((r, k) => (
        <El key={k} x={p[1].x - 180} y={p[1].y + r.y} at={T(1, r.at)} kind="left">
          <div style={{width: 495}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8}}>
              <Txt s={26} w={700} up={false} c={C.mute}>{r.label}</Txt>
              <Txt s={42} it c={r.c}>{r.val}</Txt>
            </div>
            <div style={{width: 495, height: 22, background: 'rgba(239,226,196,.12)', borderRadius: 4}}>
              <Bar at={T(1, r.at)} w={495 * r.frac} h={22} color={r.c} dur={20} />
            </div>
          </div>
        </El>
      ))}
      <El x={p[1].x} y={p[1].y + 495} at={Sf(1, 0.72)} kind="pop">
        <Tag bg={C.green} fg={C.bg} s={40}>VCB VẪN THẤP HƠN TRẦN 761 ĐỒNG</Tag>
      </El>

      {/* 2 — n3 CHÊNH LỆCH CHỢ ĐEN THU HẸP (TAPE STATION #1) */}
      <El x={p[2].x - 210} y={p[2].y - 50} at={T(2, 0.05)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c03.png`} w={430} h={580} tone={SEPIA} />
      </El>
      <El x={p[2].x + 150} y={p[2].y - 330} at={T(2, 0.2)} kind="left">
        <Txt s={42} w={800} ls={3} c={C.gold}>CHÊNH LỆCH CHỢ ĐEN</Txt>
      </El>
      <El x={p[2].x + 150} y={p[2].y - 245} at={T(2, 0.35)} kind="left">
        <Txt s={32} w={700} up={false} c={C.mute}>USD tự do: 26.250 – 26.290 đ</Txt>
      </El>
      {/* Comparison bars */}
      {[
        {y: -20, yr: '11/2025', val: '1.421 đ', w: 460, c: C.red, at: Sf(2, 0.56)},
        {y: 165, yr: '12/2026', val: '40 đ', w: 28, c: C.green, at: T(2, 1.5)},
      ].map((r, k) => (
        <El key={k} x={p[2].x + 185} y={p[2].y + r.y} at={r.at} kind="pop">
          <div style={{width: 490}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 8}}>
              <Txt s={32} w={800} c={C.mute}>{r.yr}</Txt>
              <Txt s={72} it c={r.c}>{r.val}</Txt>
            </div>
            <Bar at={r.at} w={r.w} h={34} color={r.c} dur={18} />
          </div>
        </El>
      ))}
      <El x={p[2].x} y={p[2].y + 440} at={Sf(2, 0.45)} kind="up">
        <div
          style={{
            border: `3px solid ${C.gold}`,
            padding: '20px 36px',
            background: 'rgba(18,17,16,.65)',
            textAlign: 'center',
          }}>
          <Txt s={42} it c={C.cream}>ÁP LỰC ĐẦU CƠ NGOẠI TỆ GIẢM SÂU</Txt>
        </div>
      </El>

      {/* 3 — n4 SỨC ÉP TOÀN CẦU: DXY 106+, FED 4-4,25%, ECB 2,75% */}
      <El x={p[3].x} y={p[3].y - 540} at={T(3, 0.15)} kind="left">
        <Txt s={48} w={900} ls={3} c={C.orange}>SỨC ÉP TỪ BÊN NGOÀI</Txt>
      </El>
      <El x={p[3].x + 240} y={p[3].y + 60} at={T(3, 0.05)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c04.png`} w={430} h={640} tone={SEPIA} />
      </El>
      {/* DXY Ring Gauge */}
      <El x={p[3].x - 170} y={p[3].y - 180} at={T(3, 0.6)} kind="fade">
        <svg width={370} height={370} viewBox="0 0 370 370">
          <circle cx={185} cy={185} r={145} fill="none" stroke="rgba(239,226,196,.14)" strokeWidth={38} />
          <circle
            cx={185}
            cy={185}
            r={145}
            fill="none"
            stroke={C.orange}
            strokeWidth={38}
            pathLength={100}
            strokeDasharray={`${84 * ramp(f, T(3, 0.7), 28)} 100`}
            transform="rotate(-90 185 185)"
          />
        </svg>
      </El>
      <El x={p[3].x - 170} y={p[3].y - 195} at={T(3, 0.9)} kind="pop">
        <Txt s={92} it c={C.cream}>106,3</Txt>
      </El>
      <El x={p[3].x - 170} y={p[3].y - 120} at={T(3, 1.1)} kind="up">
        <Txt s={26} w={800} c={C.gold}>DXY · 8 TUẦN TĂNG</Txt>
      </El>
      <El x={p[3].x - 170} y={p[3].y + 100} at={Sf(3, 0.45)} kind="left">
        <div style={{background: 'rgba(214,54,43,.2)', borderLeft: `8px solid ${C.red}`, padding: '18px 26px', width: 420}}>
          <Txt s={28} w={700} c={C.mute}>FED · 09/12/2026</Txt>
          <Txt s={58} it c={C.cream}>4 – 4,25%</Txt>
        </div>
      </El>
      <El x={p[3].x - 170} y={p[3].y + 290} at={Sf(3, 0.68)} kind="left">
        <div style={{background: 'rgba(95,168,211,.18)', borderLeft: `8px solid ${C.blue}`, padding: '18px 26px', width: 420}}>
          <Txt s={28} w={700} c={C.mute}>ECB · LẦN TĂNG THỨ 3</Txt>
          <Txt s={58} it c={C.cream}>2,75%</Txt>
        </div>
      </El>
      <El x={p[3].x} y={p[3].y + 510} at={Sf(3, 0.35)} kind="pop">
        <Tag bg={C.orange} fg={C.bg} s={38}>CAO NHẤT 21 THÁNG</Tag>
      </El>

      {/* 4 — n5 NGHỊCH LÝ TRONG NƯỚC: OMO HÚT RÒNG VS QUA ĐÊM RƠI */}
      <El x={p[4].x} y={p[4].y - 520} at={T(4, 0.15)} kind="left">
        <Txt s={48} w={900} c={C.green}>NGHỊCH LÝ LIÊN NGÂN HÀNG</Txt>
      </El>
      <El x={p[4].x} y={p[4].y - 465} at={T(4, 0.25)} kind="fade">
        <Rule at={T(4, 0.25)} w={760} h={4} color={C.green} />
      </El>
      <El x={p[4].x + 210} y={p[4].y - 30} at={T(4, 0.05)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c05.png`} w={420} h={580} tone={SEPIA} />
      </El>
      <El x={p[4].x - 165} y={p[4].y - 200} at={Sf(4, 0.28)} kind="pop">
        <div style={{background: 'rgba(214,54,43,.22)', border: `3px solid ${C.red}`, padding: '24px 30px', width: 470}}>
          <Txt s={28} w={700} c={C.mute}>NHNN HÚT RÒNG OMO · 3 TUẦN</Txt>
          <Txt s={72} it c={C.red}>−<Count to={51527} at={Sf(4, 0.28)} dur={22} /> TỶ</Txt>
          <Txt s={26} w={700} up={false} c={C.cream}>Lẽ ra tiền đồng phải khan hiếm hơn</Txt>
        </div>
      </El>
      <El x={p[4].x - 165} y={p[4].y + 135} at={Sf(4, 0.62)} kind="pop">
        <div style={{background: 'rgba(72,213,151,.18)', border: `3px solid ${C.green}`, padding: '24px 30px', width: 470}}>
          <Txt s={26} w={700} c={C.mute}>LÃI SUẤT QUA ĐÊM (17/12)</Txt>
          <Txt s={96} it c={C.green}>2,16%</Txt>
          <Txt s={23} w={800} c={C.gold} wrap>−2,95 ĐIỂM % · THẤP NHẤT TỪ 10/2026</Txt>
        </div>
      </El>

      {/* 5 — n6 BÍ MẬT: 3 ĐỢT HOÁN ĐỔI NGOẠI TỆ (FX SWAP) (TAPE STATION #2) */}
      <El x={p[5].x} y={p[5].y - 540} at={T(5, 0.1)} kind="left">
        <Txt s={44} w={900} ls={3} c={C.gold}>CHÌA KHÓA: HOÁN ĐỔI NGOẠI TỆ</Txt>
      </El>
      <El x={p[5].x + 225} y={p[5].y - 20} at={T(5, 0.05)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c06.png`} w={420} h={580} tone={SEPIA} />
      </El>
      {/* 3 stacked swap cards */}
      {[
        {y: -280, tag: '06/11 · 182 NGÀY', v: '2 TỶ USD', note: 'FX Swap đợt 1', c: C.orange, at: Sf(5, 0.22)},
        {y: -60, tag: '03/12 · 180 NGÀY', v: '2 TỶ USD', note: 'Tổng bơm: 97.694 tỷ đ', c: C.gold, at: Sf(5, 0.36)},
        {y: 165, tag: '16/12 · 63 NGÀY XUYÊN TẾT', v: '1 TỶ USD', note: '≈ 24.465 tỷ đ nữa', c: C.green, at: Sf(5, 0.56)},
      ].map((r, k) => (
        <El key={k} x={p[5].x - 165} y={p[5].y + r.y} at={r.at} kind="left">
          <div
            style={{
              width: 490,
              background: 'rgba(18,17,16,.84)',
              borderLeft: `10px solid ${r.c}`,
              padding: '20px 26px',
              boxShadow: '0 10px 24px rgba(0,0,0,.4)',
            }}>
            <Txt s={24} w={800} c={r.c} ls={2}>{r.tag}</Txt>
            <Txt s={64} it c={C.cream}>{r.v}</Txt>
            <Txt s={28} w={700} up={false} c={C.mute}>{r.note}</Txt>
          </div>
        </El>
      ))}
      <El x={p[5].x} y={p[5].y + 440} at={Sf(5, 0.78)} kind="pop">
        <Tag bg={C.green} fg={C.bg} s={38}>CHI PHÍ HOÁN ĐỔI GIẢM CÒN 2,01%/NĂM</Tag>
      </El>

      {/* 6 — n7 BỘ ĐỆM NGOẠI TỆ: FDI 24,08 TỶ USD & >6 TỶ USD VỐN NGOẠI */}
      <El x={p[6].x} y={p[6].y - 530} at={T(6, 0.15)} kind="left">
        <Txt s={48} w={900} c={C.green}>BỘ ĐỆM NGOẠI TỆ DÀY</Txt>
      </El>
      <El x={p[6].x - 165} y={p[6].y + 15} at={T(6, 0.05)} kind="fade">
        {/* Object photo SEPIA + rising green fill inside clean editorial frame */}
        <div
          style={{
            border: '3px solid rgba(239,226,196,.28)',
            borderRadius: 10,
            overflow: 'hidden',
            boxShadow: '0 18px 34px rgba(0,0,0,.55)',
          }}>
          <Cut
            src={`${EP}/img/_cutout/c07.png`}
            w={460}
            h={308}
            tone={SEPIA}
            fill={ramp(f, Sf(6, 0.28), 36)}
            fillColor={C.green}
          />
        </div>
      </El>
      <El x={p[6].x + 195} y={p[6].y - 190} at={Sf(6, 0.26)} kind="pop">
        <div style={{textAlign: 'left', width: 420}}>
          <Txt s={26} w={700} c={C.mute}>FDI GIẢI NGÂN 10T/2026</Txt>
          <Txt s={108} it c={C.green}>
            <Count to={24.08} at={Sf(6, 0.26)} dec={2} dur={22} />
          </Txt>
          <Txt s={42} w={900} c={C.cream}>TỶ USD</Txt>
          <div style={{marginTop: 14, display: 'inline-block'}}>
            <Tag bg={C.green} fg={C.bg} s={26}>+13,1% · CAO NHẤT 5 NĂM</Tag>
          </div>
        </div>
      </El>
      <El x={p[6].x + 195} y={p[6].y + 225} at={Sf(6, 0.62)} kind="left">
        <div style={{border: `3px solid ${C.gold}`, padding: '20px 26px', width: 420, background: 'rgba(18,17,16,.72)'}}>
          <Txt s={24} w={700} c={C.mute}>VỐN QUỐC TẾ HUY ĐỘNG 2026</Txt>
          <Txt s={66} it c={C.gold}>&gt; 6 TỶ USD</Txt>
          <Txt s={25} w={700} up={false} c={C.cream} wrap>Bổ sung nguồn cung USD dài hạn</Txt>
        </div>
      </El>

      {/* 7 — n8 BẪY KỲ HẠN & BÀI TOÁN 3 TRIỆU TỶ TÍN DỤNG 2027 (BW PERSON — NO FILL!) */}
      <El x={p[7].x} y={p[7].y - 540} at={T(7, 0.12)} kind="left">
        <Txt s={46} w={900} c={C.orange}>NHƯNG TIỀN RẺ CHỈ NGẮN HẠN</Txt>
      </El>
      <El x={p[7].x + 235} y={p[7].y + 110} at={T(7, 0.05)} kind="fade">
        {/* Person cutout: BW ONLY, zero rising fill! */}
        <Cut src={`${EP}/img/_cutout/c08.png`} w={430} h={760} tone={BW} />
      </El>
      {/* 3 vertical bars comparing interbank terms */}
      {[
        {x: -315, lbl: 'Qua đêm', val: '2,16%', h: 115, c: C.green, at: Sf(7, 0.25)},
        {x: -135, lbl: '1 tháng', val: '7,46–8%', h: 390, c: C.orange, at: Sf(7, 0.42)},
        {x: 45, lbl: '3 tháng', val: '8,17%', h: 425, c: C.red, at: Sf(7, 0.56)},
      ].map((r, k) => {
        const bh = r.h * ramp(f, r.at, 20);
        return f < r.at ? null : (
          <React.Fragment key={k}>
            <div
              style={{
                position: 'absolute',
                left: p[7].x + r.x - 62,
                top: p[7].y + 205 - bh,
                width: 124,
                height: bh,
                background: r.c,
                borderRadius: '6px 6px 0 0',
              }}>
              <div style={{position: 'absolute', top: -54, left: -24, width: 172, textAlign: 'center'}}>
                <Txt s={34} it c={r.c}>{r.val}</Txt>
              </div>
            </div>
            <div style={{position: 'absolute', left: p[7].x + r.x - 78, top: p[7].y + 225, width: 156, textAlign: 'center'}}>
              <Txt s={26} w={800} up={false} c={C.cream}>{r.lbl}</Txt>
            </div>
          </React.Fragment>
        );
      })}
      <El x={p[7].x - 135} y={p[7].y + 420} at={Sf(7, 0.72)} kind="pop">
        <div style={{background: 'rgba(242,138,30,.2)', border: `3px solid ${C.orange}`, padding: '20px 26px', width: 540, textAlign: 'center'}}>
          <Txt s={25} w={800} c={C.gold}>DỰ BÁO TÍN DỤNG 2027 (MBS)</Txt>
          <Txt s={52} it c={C.cream}>+3 TRIỆU TỶ ĐỒNG</Txt>
        </div>
      </El>

      {/* 8 — mk MẶT KHÁC (BURGUNDY #2e0f0f) */}
      <El x={p[8].x - 365} y={p[8].y - 30} at={T(8, 0.05)} kind="up" rot={-90}>
        <Txt s={140} c={C.red}>MẶT KHÁC</Txt>
      </El>
      <div
        style={{
          position: 'absolute',
          left: p[8].x - 245,
          top: p[8].y - 620,
          width: 6,
          height: 1240 * ramp(f, T(8, 0.15), 24),
          background: C.red,
        }}
      />
      {[
        {
          y: -410,
          n: '01',
          head: 'FED NGHIÊNG VỀ +2 LẦN TĂNG 2027',
          sub: 'UOB dự báo USD/VND đạt 26.700 đồng cuối năm sau',
          c: C.orange,
          at: Sf(8, 0.16),
        },
        {
          y: -15,
          n: '02',
          head: 'VỐN TRUNG HẠN NEO QUANH 8%',
          sub: 'Kỳ hạn 1–3 tháng cao gấp gần 4 lần lãi suất qua đêm',
          c: C.cream,
          at: Sf(8, 0.48),
        },
        {
          y: 380,
          n: '03',
          head: 'PHÒNG VỆ RỦI RO > 6 TỶ USD',
          sub: 'Chi phí hedging ngoại tệ tăng mạnh khi USD neo đỉnh',
          c: C.red,
          at: Sf(8, 0.72),
        },
      ].map((r, k) => (
        <El key={k} x={p[8].x + 120} y={p[8].y + r.y} at={r.at} kind="left">
          <div
            style={{
              width: 640,
              border: `3px dashed rgba(239,226,196,.48)`,
              background: 'rgba(18,12,12,.72)',
              padding: '28px 34px',
            }}>
            <Txt s={26} w={900} c={r.c} ls={4}>{`RỦI RO ${r.n}`}</Txt>
            <div style={{marginTop: 8}}>
              <Txt s={40} w={900} c={C.cream} wrap lh={1.15}>{r.head}</Txt>
            </div>
            <div style={{marginTop: 12}}>
              <Txt s={28} w={600} up={false} c={C.mute} wrap lh={1.35}>{r.sub}</Txt>
            </div>
          </div>
        </El>
      ))}

      {/* 9 — n9 CÂU HỎI KẾT + TÓM TẮT + CTA 08:00 & 19:00 */}
      <El x={p[9].x} y={p[9].y - 340} at={T(9, 0.1)} kind="pop">
        <Tag bg={C.orange} fg={C.bg} s={40}>GÓC NHÌN CỦA BẠN?</Tag>
      </El>
      <El x={p[9].x} y={p[9].y - 110} at={T(9, 0.35)} kind="up">
        <div style={{width: 880, textAlign: 'center'}}>
          <Txt s={58} it c={C.cream} wrap lh={1.2}>
            ÁP LỰC 2027 ĐÈ NẶNG LÊN
          </Txt>
          <Txt s={62} it c={C.orange} wrap lh={1.2}>
            DOANH NGHIỆP NHẬP KHẨU
          </Txt>
          <Txt s={56} it c={C.cream} wrap lh={1.2}>
            HAY NGƯỜI VAY TIỀN ĐỒNG?
          </Txt>
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 185} at={Sf(9, 0.36)} kind="fade">
        <Rule at={Sf(9, 0.36)} w={680} h={4} color={C.gold} />
      </El>

      {/* Summary card scrolled down gently */}
      <El x={p[9].x} y={p[9].y + 550} at={Sf(9, 0.50)} kind="left">
        <Txt s={36} w={900} ls={6} c={C.gold}>TỶ GIÁ USD · 20/12/2026</Txt>
      </El>
      {[
        {y: 695, v: '25.725 Đ', l: 'Tỷ giá trung tâm', g: 'ĐỈNH', c: C.cream, gc: C.red},
        {y: 865, v: '2,16%', l: 'Qua đêm liên ngân hàng', g: 'FX SWAP', c: C.green, gc: C.green},
        {y: 1035, v: '+3 TR TỶ', l: 'Dự báo tín dụng 2027', g: '15%', c: C.orange, gc: C.orange},
      ].map((r, k) => (
        <El key={k} x={p[9].x} y={p[9].y + r.y} at={Sf(9, 0.56 + k * 0.06)} kind="left">
          <div
            style={{
              width: 820,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '2px solid rgba(239,226,196,.18)',
              paddingBottom: 16,
            }}>
            <div>
              <Txt s={72} it c={r.c}>{r.v}</Txt>
              <Txt s={28} w={700} up={false} c={C.mute}>{r.l}</Txt>
            </div>
            <Tag bg={r.gc} fg={r.gc === C.cream ? C.bg : '#fff'} s={38}>{r.g}</Tag>
          </div>
        </El>
      ))}
      <El x={p[9].x} y={p[9].y + 1210} at={Sf(9, 0.72)} kind="pop">
        <div
          style={{
            background: C.cream,
            color: C.bg,
            padding: '16px 32px',
            borderRadius: 12,
            fontFamily: font,
            fontWeight: 900,
            fontSize: 28,
            letterSpacing: 1,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}>
          BÌNH LUẬN &amp; THEO DÕI · 08:00 &amp; 19:00 MỖI NGÀY
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 1320} at={Sf(9, 0.78)} kind="fade">
        <div
          style={{
            width: 900,
            fontFamily: font,
            fontSize: 24,
            color: C.mute,
            textAlign: 'center',
            lineHeight: 1.5,
          }}>
          Nội dung mang tính thông tin, không phải khuyến nghị đầu tư.
        </div>
      </El>
    </>
  );
};

/* ---------- channel identity ---------- */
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
      }}>
      <div style={{position: 'relative', width: 820, opacity: p, transform: `scale(${0.92 + 0.08 * p})`}}>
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
          opacity: ramp(f, a + 18, 10),
          fontFamily: font,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 5,
          color: '#55504a',
        }}>
        HẸN GẶP LÚC 08:00 &amp; 19:00 MỖI NGÀY
      </div>
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const TyGiaUsd25725Board: React.FC = () => {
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
        }}>
        <World />
      </div>
      <Foreground cam={cam} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.58))'}} />
      <div style={{position: 'absolute', top: 48, left: 48, opacity: 0.9 * (1 - ramp(f, TOTAL - F(OUTRO) - 6, 6))}}>
        <Logo size={1} />
      </div>
      <Outro />
      <Audio src={staticFile('board-music.m4a')} volume={0.18} loop />
      {VOICE.map((v, i) => (
        <Sequence key={v} from={T(i)}>
          <Audio src={staticFile(`${EP}/voice/${v}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
