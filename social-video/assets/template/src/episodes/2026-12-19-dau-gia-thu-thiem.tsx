import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-19-dau-gia-thu-thiem/voice/timing.json';

/* =========================================================================
   ĐẤU GIÁ 3.790 CĂN HỘ THỦ THIÊM — 19/12/2026
   Original "tấm bảng vô tận" (FptBoard) style:
   - Dark textured board shifting tint per chapter (no SVG feTurbulence)
   - Smooth monotone spline camera with varied push-in / pull-out / pan rhythm
   - Sepia cutouts for objects/architecture, BW for people, Tape on 2 stations
   - Fill-on-object ONLY on isometric zoning maquette (c03), never on people
   - NO dashed connector Dots between stations
   - Official channel Logo (top-left) and circular light Outro (logo-full.png)
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-19-dau-gia-thu-thiem';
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

/* ---------- number formatting (Vietnamese style) ---------- */
const fmtInt = (v: number) => Math.round(v).toLocaleString('de-DE');
const fmtDec = (v: number, dec: number) => v.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec});

/* ---------- stations on the infinite board ---------- */
const P = [
  {x: 0, y: 0},       // 0: n1 hook — 3.790 căn / 18.313 tỷ
  {x: -170, y: 1950}, // 1: n2 UBND TP.HCM công nhận / +60 tỷ (0,33%)
  {x: 230, y: 3900},  // 2: n3 5 lô R1-R5, 7,9 ha, 2.220 vs 1.570
  {x: -200, y: 5850}, // 3: n4 lịch sử 4 lần ế, 8.800 -> 18.253 tỷ
  {x: 210, y: 7800},  // 4: n5 bình quân 4,83 tỷ/căn & 232 tr/m2 đất
  {x: -160, y: 9750}, // 5: n6 Solistia thành lập 38 ngày
  {x: 200, y: 11700}, // 6: n7 vốn điều lệ 8.600 tỷ vs còn nộp 14.663 tỷ
  {x: -150, y: 13650},// 7: n8 người mua ở thực chờ giá thương mại
  {x: 160, y: 15600}, // 8: mk Mặt khác — 3 rủi ro
  {x: 0, y: 17550},   // 9: n9 câu hỏi kết + tóm tắt + CTA 08:00 & 19:00
];

/* ---------- smooth monotone spline camera (varied push/pull/pan) ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [
    {f: 0, x: P[0].x, y: P[0].y + 20, z: 0.94},
    {f: Tf(0, 0.55), x: P[0].x, y: P[0].y + 40, z: 1.03},
    {f: T(0) + F(LINES[0]) - 10, x: P[0].x + 16, y: P[0].y + 70, z: 1.08},
  ];
  for (let i = 1; i < NL; i++) {
    const s = T(i);
    const e = s + F(LINES[i]);
    if (i === 9) {
      k.push({f: s + 8, x: P[9].x, y: P[9].y - 10, z: 1.0});
      k.push({f: Tf(9, 0.48), x: P[9].x, y: P[9].y + 50, z: 1.06});
      k.push({f: TOTAL - F(OUTRO), x: P[9].x, y: P[9].y + 110, z: 0.98});
      k.push({f: TOTAL, x: P[9].x, y: P[9].y + 110, z: 1.02});
      break;
    }
    // Alternate push-in / pull-out / gentle lateral pan so no 3 adjacent stations feel identical
    const mode = i % 3;
    const zStart = mode === 0 ? 1.06 : mode === 1 ? 0.96 : 1.0;
    const zEnd = mode === 0 ? 0.98 : mode === 1 ? 1.06 : 1.04;
    const dx = i % 2 ? -24 : 24;
    k.push({f: s + 8, x: P[i].x - dx * 0.4, y: P[i].y, z: zStart});
    k.push({f: Tf(i, 0.55), x: P[i].x + dx * 0.2, y: P[i].y + 18, z: (zStart + zEnd) / 2 + (i === 8 ? 0.02 : 0)});
    k.push({f: e - 10, x: P[i].x + dx, y: P[i].y + 34, z: zEnd});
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
  align?: 'center' | 'left' | 'right';
  children: React.ReactNode;
}> = ({s, c = C.cream, w = 900, it = false, ls = -1, up = true, lh = 1.05, wrap = false, align = 'center', children}) => (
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
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom', filter: tone}} />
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
  '#1e1c18', // n2 decision
  '#10291d', // n3 5 lots planning
  '#2a2118', // n4 history
  '#1c1a17', // n5 unit math
  '#241b16', // n6 Solistia
  '#3b1715', // n7 capital gap
  '#1c1d20', // n8 buyers
  '#2e0f0f', // mk Mặt khác
  '#13261d', // n9 closing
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
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${t.mid}, ${t.edge} 76%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: waveLines,
          backgroundSize: `${1200 * Math.max(0.55, cam.z)}px ${2016 * Math.max(0.55, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.045,
          backgroundImage:
            'linear-gradient(to right, #efe2c4 1px, transparent 1px), linear-gradient(to bottom, #efe2c4 1px, transparent 1px)',
          backgroundSize: `${120 * Math.max(0.55, cam.z)}px ${120 * Math.max(0.55, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.25 * cam.z}px ${-cam.y * 0.25 * cam.z}px`,
        }}
      />
    </>
  );
};

/* ---------- material layer: faint newsprint blocks, crop marks, station index ---------- */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const News: React.FC<{seed: number}> = ({seed}) => (
  <div style={{width: 580, height: 760, background: 'rgba(239,226,196,.042)', padding: 30, boxSizing: 'border-box'}}>
    <div style={{height: 40, width: '68%', background: 'rgba(239,226,196,.12)'}} />
    <div style={{height: 2, background: 'rgba(239,226,196,.12)', margin: '16px 0 20px'}} />
    <div style={{display: 'flex', gap: 18}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 22}, (_, r) => (
            <div
              key={r}
              style={{
                height: 6,
                margin: '0 0 10px',
                width: `${58 + rnd(seed * 97 + c * 31 + r) * 42}%`,
                background: 'rgba(239,226,196,.09)',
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
          top: y + sy * 820 - (sy > 0 ? 44 : 0),
          width: 44,
          height: 44,
          borderLeft: sx < 0 ? '3px solid rgba(239,226,196,.22)' : undefined,
          borderRight: sx > 0 ? '3px solid rgba(239,226,196,.22)' : undefined,
          borderTop: sy < 0 ? '3px solid rgba(239,226,196,.22)' : undefined,
          borderBottom: sy > 0 ? '3px solid rgba(239,226,196,.22)' : undefined,
        }}
      />
    ))}
  </>
);
const Material: React.FC = () => (
  <>
    {P.map((q, i) => (
      <React.Fragment key={i}>
        {i !== 3 && (
          <div
            style={{
              position: 'absolute',
              left: q.x + (i % 2 ? 150 : -730),
              top: q.y - 680 + (i % 3) * 110,
              transform: `rotate(${(rnd(i) - 0.5) * 9}deg)`,
            }}
          >
            <News seed={i} />
          </div>
        )}
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 365,
            top: q.y - 785,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.3)',
          }}
        >
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
        <div style={{position: 'absolute', left: q.x - 1800, top: q.y, width: 3600, height: 1, background: 'rgba(239,226,196,.05)'}} />
      </React.Fragment>
    ))}
    {/* Tape on 2 cutouts: c01 (station 0) and c06 (station 5) */}
    <Tape x={P[0].x - 175} y={P[0].y - 315} r={-8} w={175} />
    <Tape x={P[5].x + 170} y={P[5].y - 290} r={7} w={155} />
  </>
);

/* ---------- subtle soft-focus parallax foreground ---------- */
const FG = Array.from({length: 28}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1500,
  y: -700 + i * 620 + rnd(i * 5) * 180,
  r: (rnd(i * 7) - 0.5) * 45,
  k: i % 3,
  w: 60 + rnd(i * 11) * 110,
  txt: ['3.790', '18.313', '+0,33%', '7,9 HA', '4,83 TỶ', '38 NGÀY', '14.663', '21.590'][i % 8],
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
        opacity: 0.36,
        pointerEvents: 'none',
      }}
    >
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.2, background: 'rgba(236,226,206,.10)'}} />}
          {e.k === 1 && (
            <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 64 + e.w / 3, color: 'rgba(239,226,196,.09)'}}>
              {e.txt}
            </div>
          )}
          {e.k === 2 && (
            <div style={{width: 12, height: 12, borderRadius: 6, background: 'rgba(255,215,160,.28)'}} />
          )}
        </div>
      ))}
    </div>
  );
};

/* ---------- channel identity: official Logo + light Outro ---------- */
const Logo: React.FC<{size?: number}> = ({size = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16 * size}}>
    <Img src={staticFile('brand/logo-icon-dark.png')} style={{height: 88 * size}} />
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
        clipPath: `circle(${k * 125}% at 50% 50%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        zIndex: 60,
      }}
    >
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
        }}
      >
        08:00 &amp; 19:00 MỖI NGÀY
      </div>
      <div
        style={{
          marginTop: 14,
          opacity: ramp(f, a + 22, 10),
          fontFamily: font,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: 4,
          color: '#7e766b',
        }}
      >
        THEO DÕI ĐỂ XEM PHÂN TÍCH TIẾP
      </div>
    </AbsoluteFill>
  );
};

/* ---------- board world content (10 stations, NO connector Dots) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  // Rising fill ONLY on c03 isometric zoning maquette object (5 lots) — NEVER on people
  const fillLots = 0.78 * ramp(f, Tf(2, 0.2), 28);

  return (
    <>
      <Material />

      {/* ===== 0 (n1) — HOOK: Frame 0 ready! 3.790 căn hộ Thủ Thiêm · 18.313 tỷ ===== */}
      <El x={P[0].x} y={P[0].y - 510} at={0} kind="instant" z={4}>
        <Tag bg={C.red} s={38}>THỦ THIÊM · 19/12/2026</Tag>
      </El>
      <El x={P[0].x - 30} y={P[0].y - 90} at={0} kind="instant" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c01.png`} w={560} h={640} tone={SEPIA} />
      </El>
      <El x={P[0].x + 285} y={P[0].y - 120} at={0} kind="instant" rot={90} z={3}>
        <Txt s={66} c={C.mute} ls={2}>BÌNH KHÁNH</Txt>
      </El>
      <El x={P[0].x} y={P[0].y + 275} at={0} kind="instant" z={3}>
        <div style={{background: C.red, width: 760, height: 122, transform: 'skewX(-10deg)', boxShadow: '0 10px 30px rgba(0,0,0,.4)'}} />
      </El>
      <El x={P[0].x} y={P[0].y + 272} at={0} kind="instant" z={5}>
        <Txt s={118} it ls={-4} c="#fff">
          <Count to={18313} at={0} dur={24} instant={f < 1} /> <span style={{fontSize: 56}}>TỶ</span>
        </Txt>
      </El>
      <El x={P[0].x} y={P[0].y + 415} at={0} kind="instant" w={880} z={5}>
        <Txt s={48} c={C.cream} wrap>3.790 CĂN HỘ BỎ TRỐNG HƠN 10 NĂM</Txt>
      </El>
      <El x={P[0].x} y={P[0].y + 520} at={Tf(0, 0.55)} kind="pop" z={5}>
        <Tag bg={C.cream} c={C.dark} s={36}>CHÍNH THỨC CÓ CHỦ MỚI</Tag>
      </El>

      {/* ===== 1 (n2) — UBND TP.HCM công nhận: chỉ nhỉnh hơn khởi điểm 60 tỷ (+0,33%) ===== */}
      <El x={P[1].x} y={P[1].y - 470} at={T(1, 0.05)} kind="pop" z={4}>
        <Tag bg={C.orange} s={38}>UBND TP.HCM CÔNG NHẬN · 18/12</Tag>
      </El>
      <El x={P[1].x} y={P[1].y - 140} at={T(1, 0.15)} kind="pop" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c02.png`} w={520} h={460} tone={SEPIA} />
      </El>
      {/* Comparison bars: khởi điểm vs trúng đấu giá */}
      <El x={P[1].x} y={P[1].y + 225} at={Tf(1, 0.25)} kind="left" w={840} z={4}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, padding: '0 20px'}}>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
              <Txt s={30} w={700} c={C.mute} up={false}>Giá khởi điểm</Txt>
              <Txt s={40} it c={C.cream}>18.253 TỶ</Txt>
            </div>
            <Bar at={Tf(1, 0.28)} w={720} h={34} color="#6f685c" />
          </div>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
              <Txt s={30} w={700} c={C.orange} up={false}>Giá trúng đấu giá</Txt>
              <Txt s={40} it c={C.orange}>18.313 TỶ</Txt>
            </div>
            <Bar at={Tf(1, 0.42)} w={732} h={34} color={C.orange} />
          </div>
        </div>
      </El>
      <El x={P[1].x} y={P[1].y + 440} at={Tf(1, 0.62)} kind="pop" z={5}>
        <Tag bg={C.red} s={48}>+60 TỶ · CHỈ 0,33%</Tag>
      </El>

      {/* ===== 2 (n3) — 5 lô R1-R5, 7,9 ha, chia 2 dự án (Fill-on-Object maquette c03) ===== */}
      <El x={P[2].x} y={P[2].y - 490} at={T(2, 0.05)} kind="pop" z={4}>
        <Tag bg={C.green} c={C.dark} s={38}>5 LÔ ĐẤT · GẦN 7,9 HA</Tag>
      </El>
      <El x={P[2].x} y={P[2].y - 125} at={T(2, 0.15)} kind="pop" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c03.png`} w={580} h={520} tone={SEPIA} fill={fillLots} fillColor={C.orange} />
      </El>
      {/* Split-Compare: 2.220 vs 1.570 */}
      <El x={P[2].x - 220} y={P[2].y + 275} at={Tf(2, 0.35)} kind="left" w={390} z={4}>
        <div style={{border: `3px solid ${C.orange}`, padding: '22px 18px', background: 'rgba(242,138,30,.10)'}}>
          <Txt s={28} w={800} c={C.orange}>LÔ R1 · R2 · R3</Txt>
          <Txt s={72} it c={C.cream}><Count to={2220} at={Tf(2, 0.35)} /></Txt>
          <Txt s={26} w={700} c={C.mute} up={false}>căn hộ (R1: 1.438)</Txt>
        </div>
      </El>
      <El x={P[2].x + 220} y={P[2].y + 275} at={Tf(2, 0.48)} kind="right" w={390} z={4}>
        <div style={{border: `3px solid ${C.green}`, padding: '22px 18px', background: 'rgba(72,213,151,.10)'}}>
          <Txt s={28} w={800} c={C.green}>LÔ R4 · R5</Txt>
          <Txt s={72} it c={C.cream}><Count to={1570} at={Tf(2, 0.48)} /></Txt>
          <Txt s={26} w={700} c={C.mute} up={false}>căn hộ (R4: 975)</Txt>
        </div>
      </El>
      <El x={P[2].x} y={P[2].y + 445} at={Tf(2, 0.68)} kind="up" w={860} z={4}>
        <Txt s={34} w={800} c={C.cream} wrap>ĐẤT HỖN HỢP NHÀ Ở &amp; DỊCH VỤ · GIAO 50 NĂM</Txt>
      </El>

      {/* ===== 3 (n4) — Lịch sử 4 lần ế, giá khởi điểm gấp hơn 2 lần (2017 -> 2026) ===== */}
      <El x={P[3].x} y={P[3].y - 510} at={T(3, 0.05)} kind="pop" z={4}>
        <Tag bg={C.red} s={38}>4 LẦN ĐẤU GIÁ BẤT THÀNH</Tag>
      </El>
      <El x={P[3].x - 245} y={P[3].y - 240} at={T(3, 0.12)} kind="fade" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c04.png`} w={320} h={320} tone={SEPIA} />
      </El>
      <El x={P[3].x + 150} y={P[3].y - 270} at={Tf(3, 0.15)} kind="right" w={440} z={3}>
        <div>
          <Txt s={28} w={700} c={C.mute}>HOÀN THÀNH TỪ</Txt>
          <Txt s={116} it c={C.cream}>2015</Txt>
          <Txt s={30} w={700} c={C.orange} up={false}>Bỏ trống hơn 10 năm</Txt>
        </div>
      </El>
      {/* Rising vertical column chart */}
      <El x={P[3].x} y={P[3].y + 185} at={Tf(3, 0.3)} kind="fade" w={860} z={4}>
        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 420, paddingBottom: 10}}>
          {[
            {yr: '2017', v: 8800, h: 175, c: '#7a7266', d: 0.3},
            {yr: '2018', v: 9100, h: 185, c: '#8d8374', d: 0.38},
            {yr: '2021–23', v: 9900, h: 205, c: '#b89460', d: 0.46},
            {yr: '2026', v: 18253, h: 355, c: C.orange, d: 0.56},
          ].map((b) => {
            const k = ramp(f, Tf(3, b.d), 20);
            return (
              <div key={b.yr} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 180}}>
                <Txt s={32} it c={b.yr === '2026' ? C.orange : C.cream}>{fmtInt(b.v)}</Txt>
                <div style={{width: 112, height: Math.max(8, b.h * k), background: b.c, marginTop: 10, boxShadow: '0 6px 20px rgba(0,0,0,.35)'}} />
                <div style={{marginTop: 12}}>
                  <Txt s={26} w={800} c={b.yr === '2026' ? C.orange : C.mute}>{b.yr}</Txt>
                </div>
              </div>
            );
          })}
        </div>
      </El>
      <El x={P[3].x} y={P[3].y + 470} at={Tf(3, 0.72)} kind="pop" z={5}>
        <Tag bg={C.orange} s={44}>GẤP HƠN 2 LẦN NĂM 2017</Tag>
      </El>

      {/* ===== 4 (n5) — Unit math: 4,83 tỷ/căn & 232 tr/m2 đất ===== */}
      <El x={P[4].x} y={P[4].y - 490} at={T(4, 0.05)} kind="pop" z={4}>
        <Tag bg={C.cream} c={C.dark} s={38}>PHÉP CHIA BÌNH QUÂN</Tag>
      </El>
      <El x={P[4].x} y={P[4].y - 165} at={T(4, 0.14)} kind="pop" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c05.png`} w={470} h={430} tone={SEPIA} />
      </El>
      <El x={P[4].x} y={P[4].y + 165} at={Tf(4, 0.25)} kind="left" w={840} z={4}>
        <div style={{borderLeft: `8px solid ${C.orange}`, background: 'rgba(239,226,196,.07)', padding: '20px 28px'}}>
          <Txt s={28} w={700} c={C.mute} up={false} align="left">18.313 tỷ ÷ 3.790 căn hộ</Txt>
          <Txt s={96} it c={C.orange} align="left">≈ <Count to={4.83} at={Tf(4, 0.28)} dec={2} /> <span style={{fontSize: 44}}>TỶ / CĂN</span></Txt>
        </div>
      </El>
      <El x={P[4].x} y={P[4].y + 390} at={Tf(4, 0.55)} kind="right" w={840} z={4}>
        <div style={{borderLeft: `8px solid ${C.green}`, background: 'rgba(72,213,151,.08)', padding: '20px 28px'}}>
          <Txt s={28} w={700} c={C.mute} up={false} align="left">18.313 tỷ ÷ 78.822,7 m² đất</Txt>
          <Txt s={92} it c={C.green} align="left">≈ <Count to={232} at={Tf(4, 0.58)} /> <span style={{fontSize: 40}}>TR / M² ĐẤT</span></Txt>
        </div>
      </El>
      <El x={P[4].x} y={P[4].y + 525} at={Tf(4, 0.72)} kind="fade" w={840} z={4}>
        <Txt s={26} w={600} c={C.mute} up={false} wrap>(Tính gộp cả đất hỗn hợp dịch vụ và công trình sẵn có)</Txt>
      </El>

      {/* ===== 5 (n6) — Solistia: thành lập chỉ 38 ngày trước đấu giá ===== */}
      <El x={P[5].x} y={P[5].y - 500} at={T(5, 0.05)} kind="pop" z={4}>
        <Tag bg={C.orange} s={38}>DOANH NGHIỆP TRÚNG ĐẤU GIÁ</Tag>
      </El>
      <El x={P[5].x} y={P[5].y - 125} at={T(5, 0.14)} kind="pop" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c06.png`} w={500} h={460} tone={SEPIA} />
      </El>
      <El x={P[5].x} y={P[5].y + 185} at={Tf(5, 0.28)} kind="pop" z={4}>
        <Txt s={66} c={C.cream}>BĐS SOLISTIA</Txt>
      </El>
      <El x={P[5].x} y={P[5].y + 320} at={Tf(5, 0.45)} kind="pop" z={5}>
        <div style={{background: C.red, padding: '10px 36px', transform: 'skewX(-10deg)'}}>
          <Txt s={108} it c="#fff"><Count to={38} at={Tf(5, 0.48)} dur={18} /> NGÀY</Txt>
        </div>
      </El>
      <El x={P[5].x} y={P[5].y + 470} at={Tf(5, 0.62)} kind="up" w={860} z={4}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid rgba(239,226,196,.25)`, paddingTop: 18}}>
          <div>
            <Txt s={32} it c={C.cream}>03/11/2026</Txt>
            <Txt s={24} w={600} c={C.mute} up={false}>Thành lập</Txt>
          </div>
          <Txt s={44} c={C.orange}>→</Txt>
          <div>
            <Txt s={32} it c={C.orange}>11/12/2026</Txt>
            <Txt s={24} w={600} c={C.mute} up={false}>Trúng 18.313 tỷ</Txt>
          </div>
        </div>
      </El>

      {/* ===== 6 (n7) — Vốn điều lệ 8.600 tỷ vs còn phải nộp 14.663 tỷ ===== */}
      <El x={P[6].x} y={P[6].y - 500} at={T(6, 0.05)} kind="pop" z={4}>
        <Tag bg={C.red} s={38}>BÀI TOÁN VỐN &amp; ĐẶT CỌC</Tag>
      </El>
      <El x={P[6].x} y={P[6].y - 165} at={T(6, 0.14)} kind="pop" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c07.png`} w={490} h={450} tone={SEPIA} />
      </El>
      <El x={P[6].x} y={P[6].y + 185} at={Tf(6, 0.25)} kind="left" w={840} z={4}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18, padding: '0 14px'}}>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 6}}>
              <Txt s={28} w={700} c={C.mute} up={false}>Vốn điều lệ Solistia</Txt>
              <Txt s={38} it c={C.orange}>8.600 TỶ (~47%)</Txt>
            </div>
            <Bar at={Tf(6, 0.28)} w={395} h={34} color={C.orange} />
          </div>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 6}}>
              <Txt s={28} w={700} c={C.green} up={false}>Đã đặt trước (cọc 20%)</Txt>
              <Txt s={38} it c={C.green}>&gt;3.650 TỶ</Txt>
            </div>
            <Bar at={Tf(6, 0.44)} w={168} h={34} color={C.green} />
          </div>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 6}}>
              <Txt s={28} w={700} c={C.red} up={false}>Còn phải nộp đủ</Txt>
              <Txt s={42} it c={C.red}>14.663 TỶ</Txt>
            </div>
            <Bar at={Tf(6, 0.6)} w={672} h={38} color={C.red} />
          </div>
        </div>
      </El>
      <El x={P[6].x} y={P[6].y + 470} at={Tf(6, 0.72)} kind="fade" w={820} z={4}>
        <Txt s={28} w={700} c={C.cream} up={false} wrap>Vốn điều lệ bằng chưa tới một nửa tổng giá trúng</Txt>
      </El>

      {/* ===== 7 (n8) — Góc nhìn người mua ở thực (c08 PEOPLE -> BW, NO fill!) ===== */}
      <El x={P[7].x} y={P[7].y - 500} at={T(7, 0.05)} kind="pop" z={4}>
        <Tag bg={C.cream} c={C.dark} s={38}>GÓC NHÌN NGƯỜI MUA Ở THỰC</Tag>
      </El>
      <El x={P[7].x} y={P[7].y - 30} at={T(7, 0.14)} kind="fade" z={2}>
        <Cut src={`${DIR}/raw/_cutout/c08.png`} w={560} h={680} tone={BW} />
      </El>
      <El x={P[7].x} y={P[7].y + 370} at={Tf(7, 0.35)} kind="pop" w={840} z={4}>
        <Txt s={58} it c={C.orange} wrap>GẦN 3.800 CĂN THƯƠNG MẠI</Txt>
      </El>
      <El x={P[7].x} y={P[7].y + 475} at={Tf(7, 0.58)} kind="up" w={820} z={4}>
        <Txt s={42} w={800} c={C.cream} wrap>MỞ BÁN GIÁ BAO NHIÊU?</Txt>
      </El>

      {/* ===== 8 (mk) — MẶT KHÁC (burgundy tint #2e0f0f + 3 risk blocks) ===== */}
      <El x={P[8].x - 365} y={P[8].y - 20} at={T(8, 0.05)} kind="up" rot={-90} z={3}>
        <Txt s={132} c={C.red} ls={2}>MẶT KHÁC</Txt>
      </El>
      <El x={P[8].x + 65} y={P[8].y - 365} at={Tf(8, 0.12)} kind="right" w={650} z={4}>
        <div style={{borderLeft: `8px solid ${C.red}`, background: 'rgba(214,54,43,.14)', padding: '24px 26px'}}>
          <Txt s={30} w={800} c={C.red} align="left">01 · RỦI RO NỘP TIỀN</Txt>
          <Txt s={66} it c={C.cream} align="left">14.663 TỶ</Txt>
          <div style={{fontFamily: font, fontSize: 28, color: C.cream, marginTop: 6, lineHeight: 1.35}}>
            Trễ hoặc thiếu hạn → <b style={{color: C.red}}>hủy kết quả &amp; xử lý tiền cọc</b>
          </div>
        </div>
      </El>
      <El x={P[8].x + 65} y={P[8].y - 10} at={Tf(8, 0.4)} kind="right" w={650} z={4}>
        <div style={{border: `3px dashed ${C.cream}`, background: 'rgba(239,226,196,.06)', padding: '24px 26px'}}>
          <Txt s={30} w={800} c={C.orange} align="left">02 · XUỐNG CẤP HƠN 10 NĂM</Txt>
          <div style={{fontFamily: font, fontSize: 32, fontWeight: 800, color: C.cream, marginTop: 8, lineHeight: 1.3}}>
            Chi phí cải tạo hoặc xây mới rất lớn
          </div>
          <div style={{fontFamily: font, fontSize: 25, color: C.mute, marginTop: 6, lineHeight: 1.3}}>
            Hoàn tất lại thủ tục đầu tư, xây dựng, kinh doanh
          </div>
        </div>
      </El>
      <El x={P[8].x + 65} y={P[8].y + 345} at={Tf(8, 0.65)} kind="pop" w={650} z={4}>
        <div style={{borderLeft: `8px solid ${C.orange}`, background: 'rgba(242,138,30,.12)', padding: '24px 26px'}}>
          <Txt s={30} w={800} c={C.orange} align="left">03 · TỔNG VỐN DỰ KIẾN</Txt>
          <Txt s={72} it c={C.orange} align="left"><Count to={21590} at={Tf(8, 0.68)} /> <span style={{fontSize: 36}}>TỶ</span></Txt>
          <div style={{fontFamily: font, fontSize: 26, color: C.mute, marginTop: 4}}>
            Chưa VAT (theo CafeF/VTC) → áp lực giá đầu ra
          </div>
        </div>
      </El>

      {/* ===== 9 (n9) — Closing question + summary card + CTA 08:00 & 19:00 ===== */}
      <El x={P[9].x} y={P[9].y - 430} at={T(9, 0.05)} kind="pop" w={860} z={4}>
        <Tag bg={C.green} c={C.dark} s={36}>CÂU HỎI MỞ</Tag>
      </El>
      <El x={P[9].x} y={P[9].y - 295} at={T(9, 0.14)} kind="up" w={880} z={4}>
        <Txt s={50} c={C.cream} wrap>THƯƠNG VỤ 18.313 TỶ SẼ</Txt>
      </El>
      <El x={P[9].x} y={P[9].y - 165} at={Tf(9, 0.22)} kind="pop" w={880} z={5}>
        <Txt s={66} it c={C.green} wrap>HỒI SINH THỦ THIÊM</Txt>
      </El>
      <El x={P[9].x} y={P[9].y - 60} at={Tf(9, 0.34)} kind="up" w={880} z={4}>
        <Txt s={48} it c={C.red} wrap>HAY ĐỐI MẶT BÀI TOÁN TIẾN ĐỘ?</Txt>
      </El>
      <El x={P[9].x} y={P[9].y + 170} at={Tf(9, 0.45)} kind="up" w={820} z={4}>
        <div style={{borderTop: '2px solid rgba(239,226,196,.25)', borderBottom: '2px solid rgba(239,226,196,.25)', padding: '24px 10px', display: 'flex', flexDirection: 'column', gap: 18}}>
          {[
            {v: '3.790 CĂN', l: 'Giá trúng 18.313 tỷ (+0,33%)', c: C.orange},
            {v: '38 NGÀY', l: 'Solistia · vốn điều lệ 8.600 tỷ', c: C.cream},
            {v: '14.663 TỶ', l: 'Số tiền còn phải nộp đúng hạn', c: C.red},
          ].map((r) => (
            <div key={r.v} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <Txt s={40} it c={r.c}>{r.v}</Txt>
              <Txt s={26} w={600} c={C.mute} up={false}>{r.l}</Txt>
            </div>
          ))}
        </div>
      </El>
      <El x={P[9].x} y={P[9].y + 405} at={Tf(9, 0.64)} kind="pop" z={5}>
        <Tag bg={C.orange} s={38}>GÓC NHÌN ĐA CHIỀU · 08:00 &amp; 19:00</Tag>
      </El>
      <El x={P[9].x} y={P[9].y + 505} at={Tf(9, 0.72)} kind="fade" w={860} z={4}>
        <Txt s={28} w={700} c={C.cream} up={false}>Bình luận góc nhìn của bạn bên dưới nhé!</Txt>
      </El>
    </>
  );
};

/* ---------- main composition ---------- */
export const DauGiaThuThiemBoard: React.FC = () => {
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
        <span>Nguồn: VnExpress, Dân Trí, Tuổi Trẻ, CafeF</span>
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
