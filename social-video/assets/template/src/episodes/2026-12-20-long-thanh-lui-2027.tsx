import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-20-long-thanh-lui-2027/voice/timing.json';

/* =========================================================================
   LÙI KHAI THÁC SÂN BAY LONG THÀNH SANG THÁNG 10/2027 — 20/12/2026
   Original "tấm bảng vô tận" (FptBoard) style:
   - Dark textured board shifting tint per chapter (NO SVG feTurbulence)
   - Smooth monotone spline camera with varied push-in / pull-out / pan rhythm
   - Sepia cutouts for objects/architecture/aircraft, BW for people
   - Tape on 2 stations (c02 TP3 crane, c06 balance scale)
   - Rising % color fill ONLY on infrastructure cutouts (c01 terminal, c05 highway), NEVER on people
   - NO dashed connector Dots between stations
   - Official channel Logo (top-left) and circular light Outro (logo-full.png)
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-20-long-thanh-lui-2027';
const PAD = 0.3;
export const LINES: number[] = ST.lines.map((l: {id: string; dur: number}) => l.dur + PAD);
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.8;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);
const Tf = (line: number, frac: number) => F(START[line] + LINES[line] * frac);

/* ---------- design tokens (FptBoard palette) ---------- */
const C = {
  bg: '#121110',
  cream: '#efe2c4',
  red: '#d6362b',
  orange: '#f28a1e',
  gold: '#f2b632',
  green: '#48d597',
  mute: '#a59c8a',
  dark: '#181614',
};
const font = 'Inter, "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const SEPIA = 'grayscale(1) sepia(.55) contrast(1.15) brightness(.94)';
const BW = 'grayscale(1) contrast(1.2) brightness(.97)';

/* ---------- Vietnamese number formatting ---------- */
const fmtInt = (v: number) => Math.round(v).toLocaleString('de-DE');
const fmtDec = (v: number, dec: number) => v.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec});

/* ---------- 10 stations on the infinite board (zigzag layout) ---------- */
const P = [
  {x: 0, y: 0},        // 0: n1 hook — Long Thành lùi sang 10/2027
  {x: -180, y: 1950},  // 1: n2 5.000 ha, 16 tỷ USD, TP3 99.000 tỷ, 7/16 gói, 60%
  {x: 220, y: 3900},   // 2: n3 37 hãng bay đồng thuận lùi lịch
  {x: -190, y: 5850},  // 3: n4 ORAT 55 kịch bản: 3 tháng vs 6-12 tháng
  {x: 210, y: 7800},   // 4: n5 kết nối 40-50 km, cao tốc & An Phú Q2/2027
  {x: -170, y: 9750},  // 5: n6 phân vai 80/20 & 10/90 (xem lại sau 5 năm)
  {x: 190, y: 11700},  // 6: n7 hành khách: tránh thi công dở vs 40-50 km
  {x: -160, y: 13650}, // 7: n8 cargo 1,2 triệu tấn & hệ sinh thái 4 sao
  {x: 160, y: 15600},  // 8: mk Mặt khác — 3 rủi ro
  {x: 0, y: 17550},    // 9: n9 câu hỏi kết + tóm tắt + CTA 08:00 & 19:00
];

/* ---------- smooth monotone spline camera ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [
    {f: 0, x: P[0].x, y: P[0].y + 16, z: 0.96},
    {f: Tf(0, 0.52), x: P[0].x, y: P[0].y + 36, z: 1.03},
    {f: T(0) + F(LINES[0]) - 10, x: P[0].x + 14, y: P[0].y + 62, z: 1.07},
  ];
  for (let i = 1; i < NL; i++) {
    const s = T(i);
    const e = s + F(LINES[i]);
    if (i === 9) {
      k.push({f: s + 8, x: P[9].x, y: P[9].y - 10, z: 1.0});
      k.push({f: Tf(9, 0.48), x: P[9].x, y: P[9].y + 42, z: 1.05});
      k.push({f: TOTAL - F(OUTRO), x: P[9].x, y: P[9].y + 92, z: 0.98});
      k.push({f: TOTAL, x: P[9].x, y: P[9].y + 92, z: 1.02});
      break;
    }
    const mode = i % 3;
    const zStart = mode === 0 ? 1.05 : mode === 1 ? 0.96 : 1.0;
    const zEnd = mode === 0 ? 0.98 : mode === 1 ? 1.05 : 1.03;
    const dx = i % 2 ? -22 : 22;
    k.push({f: s + 8, x: P[i].x - dx * 0.4, y: P[i].y, z: zStart});
    k.push({f: Tf(i, 0.55), x: P[i].x + dx * 0.2, y: P[i].y + 16, z: (zStart + zEnd) / 2 + (i === 8 ? 0.02 : 0)});
    k.push({f: e - 10, x: P[i].x + dx, y: P[i].y + 30, z: zEnd});
  }
  return k;
})();
const spline = (f: number, ks: Key[], ax: 'x' | 'y' | 'z') => {
  const n = ks.length;
  const v = (k: Key) => (ax === 'z' ? Math.log(k.z) : k[ax]);
  if (f <= ks[0].f) return v(ks[0]);
  if (f >= ks[n - 1].f) return v(ks[n - 1]);
  const d = ks.slice(0, -1).map((k, i) => (v(ks[i + 1]) - v(k)) / Math.max(1, ks[i + 1].f - k.f));
  const m = ks.map((_, i) =>
    i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]),
  );
  let i = 0;
  while (i < n - 2 && f > ks[i + 1].f) i++;
  const h = Math.max(1, ks[i + 1].f - ks[i].f);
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
  kind?: 'pop' | 'up' | 'left' | 'right' | 'fade' | 'instant';
  rot?: number;
  z?: number;
  children: React.ReactNode;
}> = ({x, y, at, w, h, kind = 'up', rot = 0, z = 1, children}) => {
  const f = useCurrentFrame();
  if (kind !== 'instant' && f < at) return null;
  const p = kind === 'instant' ? 1 : ramp(f, at, 9, kind === 'pop' ? back : out3);
  const tr =
    kind === 'pop'
      ? `scale(${0.65 + 0.35 * p})`
      : kind === 'up'
      ? `translateY(${(1 - p) * 56}px)`
      : kind === 'left'
      ? `translateX(${(1 - p) * -72}px)`
      : kind === 'right'
      ? `translateX(${(1 - p) * 72}px)`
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
        opacity: kind === 'instant' ? 1 : Math.min(1, p * 1.45),
        transform: `translate(-50%,-50%) rotate(${rot}deg) ${tr}`,
        transformOrigin: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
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
  up?: boolean;
  lh?: number;
  wrap?: boolean;
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
}> = ({s, c = C.cream, w = 900, it, ls = -1, up = true, lh = 1.06, wrap = false, align = 'center', children}) => (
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
      textShadow: '0 6px 24px rgba(0,0,0,.48)',
    }}
  >
    {children}
  </div>
);

const Count: React.FC<{to: number; at: number; dur?: number; dec?: number; instant?: boolean}> = ({
  to,
  at,
  dur = 22,
  dec = 0,
  instant = false,
}) => {
  const f = useCurrentFrame();
  const v = instant ? to : to * ramp(f, at, dur);
  return <>{dec ? fmtDec(v, dec) : fmtInt(v)}</>;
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
        objectPosition: 'center bottom',
        filter: tone,
      }}
    />
    {fill > 0 && (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: fillColor,
          opacity: 0.7,
          mixBlendMode: 'hard-light',
          WebkitMaskImage: `url(${staticFile(src)})`,
          WebkitMaskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center bottom',
          clipPath: `inset(${(1 - Math.min(1, fill)) * 100}% 0 0 0)`,
        }}
      />
    )}
  </div>
);

const Tag: React.FC<{bg?: string; c?: string; s?: number; children: React.ReactNode}> = ({
  bg = C.red,
  c = '#fff',
  s = 40,
  children,
}) => (
  <div
    style={{
      display: 'inline-block',
      background: bg,
      padding: '8px 22px',
      fontFamily: font,
      fontWeight: 900,
      fontSize: s,
      color: c,
      fontStyle: 'italic',
      letterSpacing: -0.5,
      whiteSpace: 'nowrap',
      boxShadow: '0 8px 24px rgba(0,0,0,.38)',
    }}
  >
    {children}
  </div>
);

const Bar: React.FC<{at: number; w: number; h?: number; color: string; dur?: number}> = ({
  at,
  w,
  h = 34,
  color,
  dur = 18,
}) => {
  const f = useCurrentFrame();
  return <div style={{width: Math.max(4, w * ramp(f, at, dur)), height: h, background: color, boxShadow: '0 4px 16px rgba(0,0,0,.3)'}} />;
};

const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 164}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 22,
      width: w,
      height: 44,
      transform: `rotate(${r}deg)`,
      zIndex: 8,
      background: 'linear-gradient(90deg, rgba(236,224,196,.55), rgba(236,224,196,.38))',
      boxShadow: '0 2px 8px rgba(0,0,0,.28)',
      clipPath: 'polygon(2% 0, 98% 6%, 100% 50%, 97% 100%, 3% 94%, 0 50%)',
    }}
  />
);

/* ---------- board texture: NO SVG feTurbulence ---------- */
const waveLines = (() => {
  let d = '';
  for (let i = 0; i < 42; i++) {
    const y0 = i * 48;
    d += `M0 ${y0} `;
    for (let x = 0; x <= 1200; x += 60) {
      d += `L${x} ${(y0 + 24 * Math.sin(x / 180 + i * 0.35) + 12 * Math.sin(x / 65 + i)).toFixed(1)} `;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='2016'><path d='${d}' fill='none' stroke='rgba(239,226,196,0.05)' stroke-width='2'/></svg>`,
  )}")`;
})();

const TINT = [
  '#1d1b19', // n1 hook
  '#1e1c18', // n2 TP3 progress
  '#162129', // n3 37 airlines
  '#261e14', // n4 ORAT testing
  '#10291d', // n5 connectivity 40-50 km
  '#1d1b19', // n6 80/20 split role
  '#211d18', // n7 passengers
  '#13261d', // n8 cargo & ecosystem
  '#2e0f0f', // mk Mặt khác (burgundy)
  '#18211b', // n9 closing
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tintAt = (f: number) => {
  let i = 0;
  while (i < NL - 1 && f >= T(i + 1)) i++;
  const k = i > 0 ? ramp(f, T(i) - 6, 24, (t) => t) : 1;
  const a = hex(TINT[Math.max(0, i - 1)]);
  const b = hex(TINT[i]);
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
  return {mid: `rgb(${c})`, edge: `rgb(${c.map((v) => Math.round(v * 0.55))})`};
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
          backgroundSize: `${1200 * Math.max(0.5, cam.z)}px ${2016 * Math.max(0.5, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
    </>
  );
};

/* ---------- material layer: faint newsprint, crop marks, station index ---------- */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const News: React.FC<{seed: number}> = ({seed}) => (
  <div style={{width: 560, height: 740, background: 'rgba(239,226,196,.042)', padding: 30, boxSizing: 'border-box'}}>
    <div style={{height: 38, width: '68%', background: 'rgba(239,226,196,.13)'}} />
    <div style={{height: 2, background: 'rgba(239,226,196,.11)', margin: '16px 0 20px'}} />
    <div style={{display: 'flex', gap: 18}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 22}, (_, r) => (
            <div
              key={r}
              style={{
                height: 6,
                margin: '0 0 11px',
                width: `${60 + rnd(seed * 97 + c * 31 + r) * 40}%`,
                background: 'rgba(239,226,196,.1)',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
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
          left: x + sx * 465 - (sx > 0 ? 44 : 0),
          top: y + sy * 800 - (sy > 0 ? 44 : 0),
          width: 44,
          height: 44,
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
          <News seed={i + 3} />
        </div>
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 382,
            top: q.y - 772,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.3)',
          }}
        >
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
      </React.Fragment>
    ))}
    {/* Tape on 2 cutouts: c02 (TP3 excavator) and c06 (balance scale) */}
    <Tape x={P[1].x - 210} y={P[1].y - 455} r={-7} w={155} />
    <Tape x={P[5].x - 225} y={P[5].y - 260} r={6} w={150} />
  </>
);

/* ---------- foreground parallax drift layer ---------- */
const FG_LABELS = ['10/2027', '5.000 HA', '16 TỶ USD', '99.000 TỶ', '7/16 GÓI', '37 HÃNG', '80%', '40–50 KM', '92%', '25 USD'];
const FG = Array.from({length: 40}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1650,
  y: -850 + i * 440 + rnd(i * 5) * 180,
  r: (rnd(i * 7) - 0.5) * 44,
  k: i % 3,
  w: 60 + rnd(i * 11) * 120,
  txt: FG_LABELS[i % FG_LABELS.length],
}));
const Foreground: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const k = 1.55;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(540px, 960px) scale(${cam.z * 1.22}) translate(${-cam.x * k}px, ${-cam.y * k}px)`,
        transformOrigin: '0 0',
        filter: 'blur(5px)',
        opacity: 0.45,
        pointerEvents: 'none',
      }}
    >
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.25, background: 'rgba(236,224,196,.12)'}} />}
          {e.k === 1 && (
            <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 64 + e.w / 3, color: 'rgba(239,226,196,.12)'}}>
              {e.txt}
            </div>
          )}
          {e.k === 2 && (
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: 'rgba(255,212,150,.32)',
                boxShadow: '0 0 28px rgba(242,138,30,.36)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

/* ---------- channel identity: Góc Nhìn Đa Chiều ---------- */
const Logo: React.FC<{size?: number}> = ({size = 1}) => (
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
        zIndex: 80,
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
          opacity: ramp(f, a + 18, 10),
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

/* ---------- world content (10 stations, ZERO Dots) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Material />

      {/* ===== 0 (n1) — HOOK: Long Thành đề xuất lùi 24/12/2026 -> 10/2027 ===== */}
      <El x={P[0].x} y={P[0].y - 510} at={0} kind="instant" z={4}>
        <Tag bg={C.orange} c={C.dark} s={34}>
          HẠ TẦNG · 20/12/2026
        </Tag>
      </El>
      <El x={P[0].x} y={P[0].y - 340} at={0} kind="instant" z={4}>
        <Txt s={82} c={C.cream} ls={-2}>
          SÂN BAY LONG THÀNH
        </Txt>
      </El>
      <El x={P[0].x} y={P[0].y - 160} at={0} kind="instant" z={5}>
        <Txt s={168} it c={C.gold} ls={-6}>
          10/2027
        </Txt>
      </El>
      <El x={P[0].x} y={P[0].y + 185} at={0} kind="instant" z={2}>
        <Cut
          src={`${DIR}/img/_cutout/c01.png`}
          w={880}
          h={500}
          tone={SEPIA}
          fill={0.6 * ramp(f, T(0, 1.4), 34)}
          fillColor={C.orange}
        />
      </El>
      <El x={P[0].x + 210} y={P[0].y + 420} at={Tf(0, 0.35)} kind="pop" rot={-4} z={6}>
        <Tag bg={C.red} s={46}>
          LÙI GẦN 10 THÁNG
        </Tag>
      </El>
      <El x={P[0].x} y={P[0].y + 520} at={Tf(0, 0.52)} kind="up" z={5}>
        <div
          style={{
            background: 'rgba(20,18,16,.84)',
            border: '2px solid rgba(239,226,196,.24)',
            padding: '18px 34px',
            display: 'flex',
            alignItems: 'center',
            gap: 28,
          }}
        >
          <Txt s={36} w={700} c={C.mute}>
            24/12/2026
          </Txt>
          <Txt s={42} it c={C.red}>
            →
          </Txt>
          <Txt s={44} it c={C.gold}>
            THÁNG 10/2027
          </Txt>
        </div>
      </El>

      {/* ===== 1 (n2) — Quy mô 5.000 ha / 16 tỷ USD & 7/16 gói thầu TP3 ===== */}
      <El x={P[1].x - 220} y={P[1].y - 310} at={T(1, 0.05)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c02.png`} w={420} h={300} tone={SEPIA} />
      </El>
      <El x={P[1].x + 205} y={P[1].y - 425} at={T(1, 0.12)} kind="left" z={4}>
        <Txt s={30} w={800} c={C.mute} ls={3}>
          DỰ ÁN THÀNH PHẦN 3
        </Txt>
      </El>
      <El x={P[1].x + 205} y={P[1].y - 315} at={T(1, 0.25)} kind="pop" z={5}>
        <Txt s={96} it c={C.cream} ls={-4}>
          <Count to={99000} at={T(1, 0.25)} />+ TỶ
        </Txt>
      </El>
      <El x={P[1].x + 205} y={P[1].y - 210} at={Tf(1, 0.18)} kind="up" z={4}>
        <div style={{display: 'flex', gap: 14}}>
          <Tag bg="rgba(239,226,196,.16)" c={C.cream} s={26}>
            5.000 HA
          </Tag>
          <Tag bg="rgba(242,138,30,.22)" c={C.gold} s={26}>
            ~16 TỶ USD
          </Tag>
        </div>
      </El>

      <El x={P[1].x} y={P[1].y + 70} at={Tf(1, 0.34)} kind="up" w={820} z={4}>
        <div style={{width: '100%', background: 'rgba(18,16,14,.86)', border: '2px solid rgba(239,226,196,.22)', padding: '28px 32px'}}>
          <Txt s={34} w={800} c={C.orange} align="left">
            TIẾN ĐỘ 16 GÓI THẦU TP3
          </Txt>
          <div style={{display: 'flex', width: '100%', height: 48, marginTop: 20, overflow: 'hidden', gap: 8}}>
            <div style={{width: `${(4 / 16) * 100}%`, background: C.green, transform: `scaleX(${ramp(f, Tf(1, 0.36), 14)})`, transformOrigin: 'left'}} />
            <div style={{width: `${(5 / 16) * 100}%`, background: C.orange, transform: `scaleX(${ramp(f, Tf(1, 0.42), 14)})`, transformOrigin: 'left'}} />
            <div style={{width: `${(7 / 16) * 100}%`, background: C.red, transform: `scaleX(${ramp(f, Tf(1, 0.48), 16)})`, transformOrigin: 'left'}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: font, fontSize: 28, fontWeight: 700, color: C.cream}}>
            <span style={{color: C.green}}>4 xong</span>
            <span style={{color: C.orange}}>5 xong 2026</span>
            <span style={{color: C.red}}>7 sang 2027</span>
          </div>
        </div>
      </El>

      <El x={P[1].x} y={P[1].y + 390} at={Tf(1, 0.62)} kind="pop" w={820} z={5}>
        <div style={{width: '100%', background: 'rgba(20,18,16,.88)', borderLeft: `10px solid ${C.red}`, padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div>
            <Txt s={30} w={700} c={C.mute} up={false} align="left">
              Công suất nhà ga cuối năm 2026
            </Txt>
            <Txt s={38} w={800} c={C.cream} up={false} align="left">
              15 / 25 triệu khách mỗi năm
            </Txt>
          </div>
          <Txt s={116} it c={C.gold}>
            60%
          </Txt>
        </div>
      </El>

      {/* ===== 2 (n3) — 37 hãng bay đồng thuận lùi lịch ===== */}
      <El x={P[2].x} y={P[2].y - 470} at={T(2, 0.08)} kind="up" z={4}>
        <Txt s={36} w={800} c={C.mute} ls={4}>
          CÙNG KIẾN NGHỊ LÙI LỊCH
        </Txt>
      </El>
      <El x={P[2].x} y={P[2].y - 315} at={T(2, 0.18)} kind="pop" z={5}>
        <Txt s={166} it c={C.cream} ls={-5}>
          <Count to={37} at={T(2, 0.18)} dur={18} /> HÃNG
        </Txt>
      </El>
      <El x={P[2].x} y={P[2].y - 50} at={T(2, 0.12)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c03.png`} w={780} h={340} tone={SEPIA} />
      </El>

      <El x={P[2].x} y={P[2].y + 270} at={Tf(2, 0.36)} kind="up" w={840} z={4}>
        <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 24}}>
          {[
            {lbl: '3 hãng nội địa (VNA · Vietjet · Vietravel)', val: 3, max: 24, c: C.cream, at: 0.38},
            {lbl: '24 hãng quốc tế · chọn mùa đông 2027+', val: 24, max: 24, c: C.orange, at: 0.54},
            {lbl: '10 hãng quốc tế · chờ sang năm 2028', val: 10, max: 24, c: C.red, at: 0.68},
          ].map((r) => (
            <div key={r.lbl} style={{width: '100%'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
                <Txt s={28} w={700} c={C.cream} up={false}>
                  {r.lbl}
                </Txt>
                <Txt s={34} it c={r.c}>
                  {r.val}
                </Txt>
              </div>
              <Bar at={Tf(2, r.at)} w={Math.max(88, (r.val / r.max) * 760)} h={32} color={r.c} />
            </div>
          ))}
        </div>
      </El>

      {/* ===== 3 (n4) — Chạy thử ORAT: 3 tháng vs 6-12 tháng ===== */}
      <El x={P[3].x - 235} y={P[3].y - 205} at={T(3, 0.08)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c04.png`} w={360} h={360} tone={SEPIA} />
      </El>
      <El x={P[3].x + 205} y={P[3].y - 310} at={T(3, 0.16)} kind="pop" z={5}>
        <Tag bg={C.orange} c={C.dark} s={38}>
          55 KỊCH BẢN ORAT
        </Tag>
      </El>
      <El x={P[3].x + 205} y={P[3].y - 180} at={T(3, 0.28)} kind="left" z={4}>
        <Txt s={64} it c={C.cream} wrap>
          CHẠY THỬ
          <br />
          &amp; CHUYỂN GIAO
        </Txt>
      </El>

      <El x={P[3].x} y={P[3].y + 260} at={Tf(3, 0.34)} kind="up" w={820} z={4}>
        <div style={{width: '100%', background: 'rgba(18,16,14,.84)', border: '2px solid rgba(239,226,196,.2)', padding: '32px 30px', display: 'flex', flexDirection: 'column', gap: 28}}>
          {[
            {l: 'Nếu mở 12/2026 (chưa có chuyến bay thật)', v: '3 THÁNG', w: 190, c: C.red, frac: 0.42},
            {l: 'Thông lệ quốc tế (ORAT đầy đủ)', v: '6–12 THÁNG', w: 600, c: C.green, frac: 0.56},
            {l: 'Hãng vận tải hàng hóa (UPS, FedEx, DHL...)', v: '~12 THÁNG', w: 720, c: C.orange, frac: 0.68},
          ].map((b) => (
            <div key={b.l}>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
                <Txt s={26} w={700} c={C.mute} up={false}>
                  {b.l}
                </Txt>
                <Txt s={32} it c={b.c}>
                  {b.v}
                </Txt>
              </div>
              <Bar at={Tf(3, b.frac)} w={b.w} h={36} color={b.c} />
            </div>
          ))}
        </div>
      </El>

      {/* ===== 4 (n5) — Kết nối 40-50 km đường bộ & nút giao An Phú Q2/2027 ===== */}
      <El x={P[4].x} y={P[4].y - 440} at={T(4, 0.08)} kind="up" z={4}>
        <Txt s={36} w={800} c={C.green} ls={4}>
          NÚT THẮT NGOÀI HÀNG RÀO
        </Txt>
      </El>
      <El x={P[4].x} y={P[4].y - 295} at={T(4, 0.16)} kind="pop" z={5}>
        <Txt s={146} it c={C.cream} ls={-5}>
          40–50 KM
        </Txt>
      </El>
      <El x={P[4].x} y={P[4].y + 85} at={T(4, 0.1)} kind="fade" z={2}>
        <div
          style={{
            position: 'relative',
            width: 780,
            height: 520,
            border: '4px solid rgba(239,226,196,.42)',
            boxShadow: '0 22px 60px rgba(0,0,0,.62)',
            overflow: 'hidden',
            background: '#141210',
          }}
        >
          <Img
            src={staticFile(`${DIR}/img/_cutout/c05.png`)}
            style={{width: '100%', height: '100%', objectFit: 'cover', filter: SEPIA}}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: C.green,
              opacity: 0.34,
              mixBlendMode: 'hard-light',
              clipPath: `inset(${(1 - 0.78 * ramp(f, Tf(4, 0.25), 34)) * 100}% 0 0 0)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              background: 'rgba(16,20,18,.82)',
              padding: '6px 14px',
              fontFamily: font,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 2,
              color: C.green,
            }}
          >
            KẾT NỐI ĐƯỜNG BỘ · MINH HỌA
          </div>
        </div>
      </El>
      <El x={P[4].x} y={P[4].y + 425} at={Tf(4, 0.45)} kind="up" w={820} z={4}>
        <div
          style={{
            width: '100%',
            background: 'rgba(12,24,18,.88)',
            border: `2px solid ${C.green}`,
            padding: '24px 30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Txt s={30} w={800} c={C.cream} up={false} align="left">
              Hiện phụ thuộc 100% đường bộ
            </Txt>
            <Txt s={24} w={600} c={C.mute} up={false} align="left">
              Cao tốc &amp; nút giao An Phú
            </Txt>
          </div>
          <Tag bg={C.green} c={C.dark} s={40}>
            Q2/2027
          </Tag>
        </div>
      </El>

      {/* ===== 5 (n6) — Phân vai dài hạn 80/20 & 10/90 ===== */}
      <El x={P[5].x - 225} y={P[5].y - 10} at={T(5, 0.08)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c06.png`} w={360} h={520} tone={SEPIA} />
      </El>
      <El x={P[5].x + 195} y={P[5].y - 360} at={T(5, 0.14)} kind="left" z={4}>
        <Txt s={58} it c={C.gold} wrap>
          PHÂN VAI
          <br />
          HAI SÂN BAY
        </Txt>
      </El>
      <El x={P[5].x + 195} y={P[5].y - 40} at={Tf(5, 0.3)} kind="up" w={470} z={4}>
        <div style={{width: '100%', background: 'rgba(20,18,16,.86)', border: '2px solid rgba(239,226,196,.2)', padding: '26px'}}>
          <Txt s={28} w={800} c={C.orange} align="left">
            QUỐC TẾ (≥ 1.000 KM)
          </Txt>
          <div style={{display: 'flex', height: 52, width: '100%', marginTop: 12, overflow: 'hidden'}}>
            <div style={{width: `${80 * ramp(f, Tf(5, 0.32), 18)}%`, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Txt s={28} it c={C.dark}>
                LT 80%
              </Txt>
            </div>
            <div style={{flex: 1, background: '#4a453e', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Txt s={22} w={800} c={C.cream}>
                20%
              </Txt>
            </div>
          </div>

          <div style={{marginTop: 28}}>
            <Txt s={28} w={800} c={C.green} align="left">
              NỘI ĐỊA
            </Txt>
          </div>
          <div style={{display: 'flex', height: 52, width: '100%', marginTop: 12, overflow: 'hidden'}}>
            <div style={{width: `${10 * ramp(f, Tf(5, 0.54), 14)}%`, background: C.green, minWidth: 62, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Txt s={22} it c={C.dark}>
                10%
              </Txt>
            </div>
            <div style={{flex: 1, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Txt s={28} it c={C.dark}>
                TSN 90%
              </Txt>
            </div>
          </div>
        </div>
      </El>
      <El x={P[5].x + 180} y={P[5].y + 340} at={Tf(5, 0.72)} kind="pop" z={5}>
        <Tag bg={C.cream} c={C.dark} s={34}>
          XEM LẠI SAU 5 NĂM
        </Tag>
      </El>

      {/* ===== 6 (n7) — Hành khách (BW cutout, KHÔNG tô màu dâng lên người!) ===== */}
      <El x={P[6].x - 240} y={P[6].y + 50} at={T(6, 0.06)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c07.png`} w={385} h={760} tone={BW} />
      </El>
      <El x={P[6].x + 210} y={P[6].y - 340} at={T(6, 0.14)} kind="left" z={4}>
        <Txt s={58} it c={C.cream} wrap>
          GÓC NHÌN
          <br />
          HÀNH KHÁCH
        </Txt>
      </El>
      <El x={P[6].x + 210} y={P[6].y - 60} at={Tf(6, 0.28)} kind="up" w={445} z={4}>
        <div style={{width: '100%', background: 'rgba(14,30,22,.88)', border: `3px solid ${C.green}`, padding: '24px'}}>
          <Txt s={26} w={900} c={C.green} align="left">
            ĐIỂM CỘNG
          </Txt>
          <div style={{fontFamily: font, fontSize: 30, color: C.cream, marginTop: 10, lineHeight: 1.35}}>
            Tránh vừa khai thác vừa thi công dang dở. Nhà để xe &amp; hành lý xong chạy thử <b>06/2027</b>.
          </div>
        </div>
      </El>
      <El x={P[6].x + 210} y={P[6].y + 245} at={Tf(6, 0.56)} kind="up" w={445} z={4}>
        <div style={{width: '100%', background: 'rgba(30,22,14,.88)', border: `3px dashed ${C.orange}`, padding: '24px'}}>
          <Txt s={26} w={900} c={C.orange} align="left">
            BĂN KHOĂN
          </Txt>
          <div style={{fontFamily: font, fontSize: 30, color: C.cream, marginTop: 10, lineHeight: 1.35}}>
            Chi phí &amp; thời gian đi lại <b>40–50 km</b> khi chưa có đường sắt kết nối.
          </div>
        </div>
      </El>

      {/* ===== 7 (n8) — Vận tải 1,2 triệu tấn & hệ sinh thái 4 sao ===== */}
      <El x={P[7].x} y={P[7].y - 455} at={T(7, 0.08)} kind="up" z={4}>
        <Txt s={34} w={800} c={C.green} ls={4}>
          CÔNG SUẤT GIAI ĐOẠN 1
        </Txt>
      </El>
      <El x={P[7].x} y={P[7].y - 265} at={T(7, 0.16)} kind="pop" w={860} z={5}>
        <div style={{display: 'flex', justifyContent: 'space-around', width: '100%', gap: 20}}>
          <div style={{textAlign: 'center'}}>
            <Txt s={112} it c={C.cream}>
              <Count to={25} at={T(7, 0.16)} dur={18} /> TR
            </Txt>
            <Txt s={28} w={700} c={C.mute} up={false}>
              khách / năm
            </Txt>
          </div>
          <div style={{width: 3, background: 'rgba(239,226,196,.25)'}} />
          <div style={{textAlign: 'center'}}>
            <Txt s={112} it c={C.gold}>
              <Count to={1.2} at={T(7, 0.24)} dur={18} dec={1} /> TR
            </Txt>
            <Txt s={28} w={700} c={C.mute} up={false}>
              tấn hàng / năm
            </Txt>
          </div>
        </div>
      </El>
      <El x={P[7].x} y={P[7].y + 100} at={T(7, 0.12)} kind="fade" z={2}>
        <Cut src={`${DIR}/img/_cutout/c08.png`} w={840} h={420} tone={SEPIA} />
      </El>
      <El x={P[7].x} y={P[7].y + 420} at={Tf(7, 0.56)} kind="up" w={840} z={4}>
        <div style={{display: 'flex', gap: 24, justifyContent: 'center'}}>
          <Tag bg={C.green} c={C.dark} s={32}>
            KHÁCH SẠN 4★+
          </Tag>
          <Tag bg={C.cream} c={C.dark} s={32}>
            Y TẾ CHẤT LƯỢNG CAO
          </Tag>
        </div>
      </El>

      {/* ===== 8 (mk) — MẶT KHÁC (burgundy #2e0f0f + 3 thẻ rủi ro) ===== */}
      <El x={P[8].x - 335} y={P[8].y - 10} at={T(8, 0.04)} kind="up" rot={-90} z={4}>
        <Txt s={132} c={C.red} ls={-2}>
          MẶT KHÁC
        </Txt>
      </El>
      <div
        style={{
          position: 'absolute',
          left: P[8].x - 225,
          top: P[8].y - 540,
          width: 6,
          height: 1080 * ramp(f, T(8, 0.08), 22),
          background: C.red,
          opacity: 0.78,
        }}
      />
      <El x={P[8].x + 125} y={P[8].y - 340} at={Tf(8, 0.1)} kind="left" w={590} z={4}>
        <div style={{width: '100%', background: 'rgba(20,8,8,.78)', border: `3px solid ${C.red}`, padding: '26px 28px'}}>
          <Txt s={66} it c={C.red} align="left">
            TSN ~92%
          </Txt>
          <div style={{fontFamily: font, fontSize: 28, color: C.cream, marginTop: 8, lineHeight: 1.32}}>
            Gánh tải lớn thêm gần 10 tháng (theo báo cáo TCBS qua Dân Trí)
          </div>
        </div>
      </El>
      <El x={P[8].x + 125} y={P[8].y + 10} at={Tf(8, 0.36)} kind="left" w={590} z={4}>
        <div style={{width: '100%', background: 'rgba(20,8,8,.78)', border: `3px dashed ${C.cream}`, padding: '26px 28px'}}>
          <Txt s={44} w={900} c={C.cream} align="left">
            CHƯA CHỐT MỐC
          </Txt>
          <div style={{fontFamily: font, fontSize: 28, color: C.mute, marginTop: 8, lineHeight: 1.32}}>
            Bộ Xây dựng lưu ý phương án ACV thiếu lộ trình &amp; tỷ lệ chuyển chuyến quốc tế
          </div>
        </div>
      </El>
      <El x={P[8].x + 125} y={P[8].y + 360} at={Tf(8, 0.64)} kind="left" w={590} z={4}>
        <div style={{width: '100%', background: 'rgba(20,8,8,.78)', border: `3px solid ${C.orange}`, padding: '26px 28px'}}>
          <Txt s={60} it c={C.orange} align="left">
            25 USD / KHÁCH
          </Txt>
          <div style={{fontFamily: font, fontSize: 28, color: C.cream, marginTop: 8, lineHeight: 1.32}}>
            Phí quốc tế chưa VAT (+5 USD so với Tân Sơn Nhất)
          </div>
        </div>
      </El>

      {/* ===== 9 (n9) — Câu hỏi kết + tóm tắt + CTA 08:00 & 19:00 ===== */}
      <El x={P[9].x} y={P[9].y - 430} at={T(9, 0.05)} kind="pop" w={860} z={4}>
        <Tag bg={C.green} c={C.dark} s={36}>
          CÂU HỎI MỞ
        </Tag>
      </El>
      <El x={P[9].x} y={P[9].y - 290} at={T(9, 0.14)} kind="up" w={880} z={4}>
        <Txt s={48} c={C.cream} wrap>
          LÙI SANG THÁNG 10/2027 LÀ
        </Txt>
      </El>
      <El x={P[9].x} y={P[9].y - 160} at={Tf(9, 0.22)} kind="pop" w={880} z={5}>
        <Txt s={62} it c={C.green} wrap>
          THẬN TRỌNG CẦN THIẾT
        </Txt>
      </El>
      <El x={P[9].x} y={P[9].y - 52} at={Tf(9, 0.34)} kind="up" w={880} z={4}>
        <Txt s={46} it c={C.red} wrap>
          HAY TĂNG ÁP LỰC CHO TSN?
        </Txt>
      </El>
      <El x={P[9].x} y={P[9].y + 175} at={Tf(9, 0.45)} kind="up" w={840} z={4}>
        <div
          style={{
            width: '100%',
            borderTop: '2px solid rgba(239,226,196,.25)',
            borderBottom: '2px solid rgba(239,226,196,.25)',
            padding: '24px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {[
            {v: '7 / 16 GÓI', l: 'TP3 chưa xong năm 2026 (60% CS)', c: C.orange},
            {v: '37 HÃNG BAY', l: 'Đồng thuận lùi sang 2027–2028', c: C.cream},
            {v: 'TSN ~92%', l: 'Công suất hiện tại phải gánh tiếp', c: C.red},
          ].map((r) => (
            <div key={r.v} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <Txt s={38} it c={r.c}>
                {r.v}
              </Txt>
              <Txt s={26} w={600} c={C.mute} up={false}>
                {r.l}
              </Txt>
            </div>
          ))}
        </div>
      </El>
      <El x={P[9].x} y={P[9].y + 410} at={Tf(9, 0.64)} kind="pop" z={5}>
        <Tag bg={C.orange} c={C.dark} s={36}>
          GÓC NHÌN ĐA CHIỀU · 08:00 &amp; 19:00
        </Tag>
      </El>
      <El x={P[9].x} y={P[9].y + 505} at={Tf(9, 0.72)} kind="fade" w={860} z={4}>
        <Txt s={28} w={700} c={C.cream} up={false}>
          Bình luận góc nhìn của bạn bên dưới nhé!
        </Txt>
      </El>
    </>
  );
};

/* ---------- main composition ---------- */
export const LongThanhLuiBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const hudOpacity = 1 - ramp(f, TOTAL - F(OUTRO) - 6, 6);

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
      <div style={{position: 'absolute', top: 48, left: 48, opacity: 0.92 * hudOpacity, zIndex: 40}}>
        <Logo size={0.95} />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: font,
          fontSize: 20,
          color: 'rgba(239,226,196,.46)',
          opacity: hudOpacity,
          zIndex: 40,
        }}
      >
        <span>Nguồn: VnExpress, VietnamPlus, Dân Trí, Tuổi Trẻ, VOV</span>
        <span>Không phải khuyến nghị đầu tư</span>
      </div>
      <Outro />
      <Audio src={staticFile('board-music.m4a')} volume={0.14} />
      {ST.lines.map((l: {id: string; dur: number}, i: number) => (
        <Sequence key={l.id} from={T(i)}>
          <Audio src={staticFile(`${DIR}/voice/${l.id}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
