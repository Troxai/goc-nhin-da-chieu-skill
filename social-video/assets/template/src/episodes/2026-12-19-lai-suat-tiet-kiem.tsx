import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

/* =========================================================================
   2026-12-19 — Lãi suất tiết kiệm sát 9,1%/năm cuối năm 2026
   Phong cách: Tấm bảng vô tận nguyên bản (FptBoard)
   - Nền tối đổi sắc mượt theo chương (TINT), parallax wavy lines
   - BỎ hoàn toàn đường nét đứt (Dots) và KHÔNG dùng SVG feTurbulence
   - Cutout: SEPIA cho vật/công trình, BW cho người, Tape ở 2 trạm (n2, n5)
   - Rising fill % chỉ tô lên đồ vật (c4_vault_scale), KHÔNG tô lên người
   ========================================================================= */

export const FPS = 30;
const EP = 'episodes/2026-12-19-lai-suat-tiet-kiem';
export const LINES = [11.85, 14.22, 11.93, 16.6, 12.49, 13.54, 15.58, 9.13, 19.03, 11.79];
export const VOICE = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'mk', 'n9'];
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.8;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);

/* ---------- design tokens ---------- */
const C = {
  bg: '#121110',
  cream: '#efe2c4',
  red: '#d6362b',
  orange: '#f28a1e',
  gold: '#e3b341',
  green: '#48d597',
  mute: '#a59c8a',
  darkCard: 'rgba(18,17,16,.78)',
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
const BW = 'grayscale(1) contrast(1.18) brightness(.96)';

/* ---------- stations (world coordinates, zigzag like FptBoard) ---------- */
const P = [
  {x: 0, y: 0},
  {x: -150, y: 1900},
  {x: 240, y: 3800},
  {x: -190, y: 5850},
  {x: 190, y: 7800},
  {x: -160, y: 9700},
  {x: 200, y: 11650},
  {x: -150, y: 13550},
  {x: 150, y: 15500},
  {x: 0, y: 17450},
];

/* ---------- camera: monotone cubic spline, zoom in log space ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [{f: 0, x: P[0].x, y: P[0].y + 80, z: 0.90}];
  for (let i = 0; i < NL; i++) {
    const s = T(i);
    const e = T(i) + F(LINES[i]);
    if (i > 0) k.push({f: s + 8, x: P[i].x, y: P[i].y, z: 1.0});
    if (i === 0) {
      k.push({f: T(0, Math.min(LINES[0] * 0.52, 6.2)), x: 12, y: 80, z: 1.0});
      k.push({f: T(0, Math.min(LINES[0] * 0.66, 7.6)), x: 0, y: 520, z: 1.06});
      k.push({f: e - 10, x: 8, y: 540, z: 1.11});
      continue;
    }
    if (i === 9) {
      const split = Math.min(LINES[9] * 0.52, 6.8);
      k.push({f: T(9, split - 0.6), x: P[9].x, y: P[9].y - 30, z: 1.05});
      k.push({f: T(9, split + 0.5), x: P[9].x, y: P[9].y + 1060, z: 1.0});
      k.push({f: TOTAL, x: P[9].x + 8, y: P[9].y + 1090, z: 1.05});
      break;
    }
    k.push({f: e - 14, x: P[i].x + (i % 2 ? -16 : 16), y: P[i].y + 24, z: 1.06});
  }
  return k;
})();

const spline = (f: number, ks: Key[], ax: 'x' | 'y' | 'z') => {
  const n = ks.length;
  const v = (k: Key) => (ax === 'z' ? Math.log(k.z) : k[ax]);
  if (f <= ks[0].f) return v(ks[0]);
  if (f >= ks[n - 1].f) return v(ks[n - 1]);
  const d = ks.slice(0, -1).map((k, i) => (v(ks[i + 1]) - v(k)) / Math.max(1, ks[i + 1].f - k.f));
  const m = ks.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0;
  while (i < n - 2 && f > ks[i + 1].f) i++;
  const h = Math.max(1, ks[i + 1].f - ks[i].f);
  const t = (f - ks[i].f) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v(ks[i]) + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * v(ks[i + 1]) + (t3 - t2) * h * m[i + 1];
};
const camAt = (f: number) => ({x: spline(f, KEYS, 'x'), y: spline(f, KEYS, 'y'), z: Math.exp(spline(f, KEYS, 'z'))});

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
      ? `scale(${0.62 + 0.38 * p})`
      : kind === 'up'
      ? `translateY(${(1 - p) * 58}px)`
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
        opacity: Math.min(1, p * 1.45),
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
}> = ({s, c = C.cream, w = 900, it, ls = -1, children, up = true, lh = 1.04, wrap = false}) => (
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
    }}
  >
    {children}
  </div>
);

const Count: React.FC<{to: number; at: number; dur?: number; dec?: number; sep?: string}> = ({to, at, dur = 22, dec = 0}) => {
  const f = useCurrentFrame();
  const v = to * ramp(f, at, dur);
  return <>{dec ? v.toLocaleString('de-DE', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : Math.round(v).toLocaleString('de-DE')}</>;
};

const Cut: React.FC<{src: string; w: number; h: number; tone?: string; fill?: number; fillColor?: string}> = ({
  src,
  w,
  h,
  tone = SEPIA,
  fill = 0,
  fillColor = C.orange,
}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', filter: tone}} />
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
          maskImage: `url(${staticFile(src)})`,
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'bottom',
          clipPath: `inset(${(1 - fill) * 100}% 0 0 0)`,
        }}
      />
    )}
  </div>
);

const Tag: React.FC<{children: React.ReactNode; bg?: string; c?: string; s?: number}> = ({children, bg = C.red, c = '#fff', s = 42}) => (
  <div style={{background: bg, padding: '8px 20px', fontFamily: font, fontWeight: 900, fontSize: s, color: c, fontStyle: 'italic', whiteSpace: 'nowrap', display: 'inline-block'}}>
    {children}
  </div>
);

const Bar: React.FC<{at: number; w: number; h?: number; color: string; dur?: number}> = ({at, w, h = 36, color, dur = 18}) => {
  const f = useCurrentFrame();
  return <div style={{width: Math.max(0, w * ramp(f, at, dur)), height: h, background: color, borderRadius: 2}} />;
};

/* ---------- board texture (fast CSS parallax, NO feTurbulence!) ---------- */
const lines = (() => {
  let d = '';
  for (let i = 0; i < 42; i++) {
    const y0 = i * 48;
    d += `M0 ${y0} `;
    for (let x = 0; x <= 1200; x += 60) {
      d += `L${x} ${(y0 + 24 * Math.sin(x / 180 + i * 0.35) + 12 * Math.sin(x / 72 + i)).toFixed(1)} `;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='2024'><path d='${d}' fill='none' stroke='rgba(255,255,255,0.055)' stroke-width='2'/></svg>`)}")`;
})();

const TINT = [
  '#1d1b19', // n1 hook charcoal
  '#1e1c18', // n2 banks warm dark
  '#1c1a17', // n3 math charcoal
  '#2a2118', // n4 1M ty paper-brown
  '#3b1715', // n5 Fed/ECB/BoJ burgundy
  '#2a2014', // n6 FX amber dark
  '#10291d', // n7 SBV moss green
  '#1e1b17', // n8 2-tier slate
  '#2e0f0f', // mk Mặt khác deep red
  '#13261d', // n9 closing deep green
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
          backgroundImage: lines,
          backgroundSize: `${1200 * Math.max(0.5, cam.z)}px ${2024 * Math.max(0.5, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
    </>
  );
};

/* ---------- material layer: faint newsprint, crop marks, Tape (2 stations) ---------- */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const News: React.FC<{seed: number}> = ({seed}) => (
  <div style={{width: 580, height: 760, background: 'rgba(239,226,196,.04)', padding: 32, boxSizing: 'border-box'}}>
    <div style={{height: 40, width: '68%', background: 'rgba(239,226,196,.13)'}} />
    <div style={{height: 3, background: 'rgba(239,226,196,.11)', margin: '16px 0 20px'}} />
    <div style={{display: 'flex', gap: 20}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 22}, (_, r) => (
            <div key={r} style={{height: 6, margin: '0 0 11px', width: `${60 + rnd(seed * 97 + c * 31 + r) * 40}%`, background: 'rgba(239,226,196,.09)'}} />
          ))}
        </div>
      ))}
    </div>
  </div>
);
const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 170}) => (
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
          left: x + sx * 470 - (sx > 0 ? 48 : 0),
          top: y + sy * 820 - (sy > 0 ? 48 : 0),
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
        <div style={{position: 'absolute', left: q.x + (i % 2 ? 150 : -740), top: q.y - 680 + (i % 3) * 100, transform: `rotate(${(rnd(i) - 0.5) * 9}deg)`}}>
          <News seed={i} />
        </div>
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 390,
            top: q.y - 790,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.32)',
          }}
        >
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
      </React.Fragment>
    ))}
    {/* Tape on exactly 2 stations (c2_saver_phone at n2, c5_central_bank at n5) */}
    <Tape x={P[1].x + 260} y={P[1].y - 360} r={-6} w={150} />
    <Tape x={P[4].x + 240} y={P[4].y - 500} r={5} w={165} />
  </>
);

const FG = Array.from({length: 40}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1500,
  y: -850 + i * 420 + rnd(i * 5) * 180,
  r: (rnd(i * 7) - 0.5) * 55,
  k: i % 3,
  w: 56 + rnd(i * 11) * 120,
  txt: ['9,1%', '5,5%', '1,06 TỶ', '25.725', '106,12', '1,5%', '2,75%', '8,17%', '2,16%', '3,6%'][i % 10],
}));
const Foreground: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const k = 1.55;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(540px, 960px) scale(${cam.z * 1.25}) translate(${-cam.x * k}px, ${-cam.y * k}px)`,
        transformOrigin: '0 0',
        filter: 'blur(5px)',
        opacity: 0.42,
        pointerEvents: 'none',
      }}
    >
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.25, background: 'rgba(236,226,206,.14)'}} />}
          {e.k === 1 && <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 64 + e.w / 3, color: 'rgba(239,226,196,.13)'}}>{e.txt}</div>}
          {e.k === 2 && <div style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,220,170,.32)', boxShadow: '0 0 26px rgba(255,200,140,.35)'}} />}
        </div>
      ))}
    </div>
  );
};

/* ---------- world content: 10 stations (NO Dots anywhere!) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  const p = P;
  return (
    <>
      <Material />
      {/* faint crosshair guides through every station */}
      {p.map((q, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: q.x - 1800, top: q.y, width: 3600, height: 2, background: 'rgba(239,226,196,.07)'}} />
          <div style={{position: 'absolute', left: q.x - 460, top: q.y - 1050, width: 2, height: 2100, background: 'rgba(239,226,196,.05)'}} />
        </React.Fragment>
      ))}

      {/* n1 — HOOK: 9,1% vs 5,5% Big4 (chênh 3,6 điểm %) */}
      <El x={p[0].x - 100} y={p[0].y - 160} at={0} kind="fade">
        <Cut src={`${EP}/img/_cutout/c1_bank_counter.png`} w={560} h={420} tone={SEPIA} />
      </El>
      <El x={p[0].x + 310} y={p[0].y - 120} at={F(0.3)} kind="up" rot={90}>
        <Txt s={86} ls={2}>LÃI SUẤT · 12/2026</Txt>
      </El>
      <El x={p[0].x - 40} y={p[0].y - 520} at={F(0.4)} kind="left">
        <Txt s={38} w={800} ls={6} c={C.orange}>TIẾT KIỆM CUỐI NĂM</Txt>
      </El>
      <El x={p[0].x - 20} y={p[0].y + 260} at={T(0, 2.2)} kind="fade" z={0}>
        <div style={{width: 760, height: 155, background: C.red, transform: `skewX(-12deg) scaleX(${ramp(f, T(0, 2.2), 10)})`, transformOrigin: 'left'}} />
      </El>
      <El x={p[0].x - 20} y={p[0].y + 250} at={T(0, 2.3)} kind="pop">
        <Txt s={200} it ls={-8}>9,1%<span style={{fontSize: 64, fontWeight: 800}}>/NĂM</span></Txt>
      </El>
      <El x={p[0].x} y={p[0].y + 440} at={T(0, 5.2)} kind="up">
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <Txt s={44} w={800} c={C.mute}>BIG4 TẠI QUẦY:</Txt>
          <Txt s={88} it c={C.cream}>5,5%</Txt>
        </div>
      </El>
      <El x={p[0].x} y={p[0].y + 620} at={T(0, 7.8)} kind="pop" rot={-3}>
        <Tag bg={C.orange} c="#121110" s={56}>CHÊNH 3,6 ĐIỂM %</Tag>
      </El>
      <El x={p[0].x} y={p[0].y + 760} at={T(0, 9.6)} kind="up">
        <Txt s={48} it c={C.cream}>ĐẰNG SAU LÀ GÌ?</Txt>
      </El>

      {/* n2 — Bảng giá hai cực (BW person + Tape) */}
      <El x={p[1].x + 260} y={p[1].y - 140} at={T(1, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c2_saver_phone.png`} w={380} h={434} tone={BW} />
      </El>
      <El x={p[1].x - 100} y={p[1].y - 540} at={T(1, 0.2)} kind="left">
        <Txt s={38} w={800} ls={5} c={C.mute}>KHẢO SÁT 19/12/2026</Txt>
      </El>
      <El x={p[1].x - 100} y={p[1].y - 455} at={T(1, 0.35)} kind="left">
        <Txt s={66} it c={C.cream}>HAI CỰC LÃI SUẤT</Txt>
      </El>
      {[
        {name: 'Cake by VPBank (ưu đãi 6T)', rate: '9,1%', w: 340, c: C.red, at: 1.5},
        {name: 'Vikki Bank (Phát Lộc 6T)', rate: '9,0%', w: 336, c: C.orange, at: 5.8},
        {name: 'GPBank (có điều kiện)', rate: '8,9%', w: 332, c: C.gold, at: 8.0},
        {name: 'ACB (niêm yết online)', rate: '7,6%', w: 284, c: C.green, at: 10.4},
      ].map((r, k) => (
        <React.Fragment key={r.name}>
          <El x={p[1].x - 190} y={p[1].y - 250 + k * 190} at={T(1, r.at)} kind="left">
            <div style={{width: 460, textAlign: 'left'}}>
              <Txt s={30} w={700} up={false} c={C.cream}>{r.name}</Txt>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
                <Bar at={T(1, r.at)} w={r.w} h={42} color={r.c} />
                <Txt s={44} it c={r.c}>{r.rate}</Txt>
              </div>
            </div>
          </El>
        </React.Fragment>
      ))}
      {/* Solid reference line for Big4 5.5% */}
      <El x={p[1].x - 190 - 230 + Math.round(340 * (5.5 / 9.1))} y={p[1].y + 100} at={T(1, 2.2)} kind="fade" z={3}>
        <div style={{width: 4, height: 780, background: C.cream, opacity: 0.72}} />
      </El>
      <El x={p[1].x - 190 - 230 + Math.round(340 * (5.5 / 9.1)) + 85} y={p[1].y + 520} at={T(1, 2.5)} kind="up">
        <Tag bg={C.cream} c={C.bg} s={28}>BIG4: 5,5%</Tag>
      </El>

      {/* n3 — Phép tính thực tế 100 triệu / 6 tháng */}
      <El x={p[2].x + 210} y={p[2].y + 300} at={T(2, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c3_cash_calculator.png`} w={480} h={370} tone={SEPIA} />
      </El>
      <El x={p[2].x} y={p[2].y - 510} at={T(2, 0.2)} kind="left">
        <Txt s={40} w={800} ls={5} c={C.orange}>PHÉP TÍNH · 100 TRIỆU / 6 THÁNG</Txt>
      </El>
      <El x={p[2].x - 160} y={p[2].y - 310} at={T(2, 2.6)} kind="pop">
        <div style={{background: C.darkCard, border: `3px solid ${C.orange}`, padding: '24px 36px', width: 470}}>
          <Txt s={34} w={700} up={false} c={C.mute}>Gói ưu đãi 9,1%/năm</Txt>
          <Txt s={108} it c={C.orange}><Count to={4.55} at={T(2, 2.6)} dec={2} /> <span style={{fontSize: 48}}>TR</span></Txt>
        </div>
      </El>
      <El x={p[2].x - 160} y={p[2].y - 40} at={T(2, 6.4)} kind="pop">
        <div style={{background: C.darkCard, border: '3px solid rgba(239,226,196,.35)', padding: '24px 36px', width: 470}}>
          <Txt s={34} w={700} up={false} c={C.mute}>Trần Big4 5,5%/năm</Txt>
          <Txt s={96} it c={C.cream}><Count to={2.75} at={T(2, 6.4)} dec={2} /> <span style={{fontSize: 46}}>TR</span></Txt>
        </div>
      </El>
      <El x={p[2].x - 140} y={p[2].y + 230} at={T(2, 9.2)} kind="pop" rot={-3}>
        <Tag bg={C.red} s={58}>CHÊNH +1,8 TRIỆU</Tag>
      </El>
      <El x={p[2].x - 140} y={p[2].y + 340} at={T(2, 9.6)} kind="up">
        <Txt s={32} w={700} up={false} c={C.mute}>100 tr × lãi suất / 12 × 6 tháng</Txt>
      </El>

      {/* n4 — Cơn khát vốn 1,06 triệu tỷ (SEPIA object + rising color fill!) */}
      <El x={p[3].x - 205} y={p[3].y + 280} at={T(3, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c4_vault_scale.png`} w={460} h={550} tone={SEPIA} fill={ramp(f, T(3, 8.8), 45)} fillColor={C.orange} />
      </El>
      <El x={p[3].x} y={p[3].y - 580} at={T(3, 0.2)} kind="left">
        <Txt s={38} w={800} ls={5} c={C.mute}>SHS RESEARCH · 30/11/2026</Txt>
      </El>
      <El x={p[3].x} y={p[3].y - 465} at={T(3, 1.0)} kind="up">
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{textAlign: 'center'}}>
            <Txt s={26} w={700} c={C.mute}>NIÊM YẾT T6 → T11</Txt>
            <Txt s={72} it c={C.cream}>6,3% → 5,6%</Txt>
          </div>
          <div style={{width: 3, height: 80, background: 'rgba(239,226,196,.25)'}} />
          <div style={{textAlign: 'center'}}>
            <Txt s={26} w={700} c={C.orange}>THỰC TẾ CHÀO</Txt>
            <Txt s={72} it c={C.orange}>8,5–9%</Txt>
          </div>
        </div>
      </El>
      {[
        {v: 21.1, lbl: 'Tín dụng', sub: '+14,7%', h: 430, c: C.orange, at: 9.4, dx: 110},
        {v: 20.04, lbl: 'Huy động', sub: '+14,1%', h: 375, c: '#7a7365', at: 11.8, dx: 310},
      ].map((col) => {
        const curH = col.h * ramp(f, T(3, col.at), 22);
        return (
          <React.Fragment key={col.lbl}>
            <div style={{position: 'absolute', left: p[3].x + col.dx - 75, top: p[3].y + 420 - curH, width: 150, height: curH, background: col.c}}>
              {f >= T(3, col.at) && (
                <div style={{position: 'absolute', top: -72, left: -20, right: -20, textAlign: 'center'}}>
                  <Txt s={48} it c={col.c}><Count to={col.v} at={T(3, col.at)} dec={2} /></Txt>
                </div>
              )}
            </div>
            <El x={p[3].x + col.dx} y={p[3].y + 465} at={T(3, col.at)} kind="fade">
              <div style={{textAlign: 'center'}}>
                <Txt s={32} w={800} up={false}>{col.lbl}</Txt>
                <Txt s={28} w={700} c={col.c}>{col.sub}</Txt>
              </div>
            </El>
          </React.Fragment>
        );
      })}
      <El x={p[3].x + 210} y={p[3].y + 600} at={T(3, 13.8)} kind="pop">
        <Tag bg={C.red} s={46}>VƯỢT 1,06 TRIỆU TỶ</Tag>
      </El>
      <El x={p[3].x + 210} y={p[3].y + 675} at={T(3, 14.2)} kind="fade">
        <Txt s={26} w={700} up={false} c={C.mute}>Đơn vị: triệu tỷ đồng</Txt>
      </El>

      {/* n5 — Áp lực toàn cầu: Fed, ECB, BoJ (wide SEPIA building banner + Tape) */}
      <El x={p[4].x + 20} y={p[4].y - 380} at={T(4, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c5_central_bank.png`} w={810} h={272} tone={SEPIA} />
      </El>
      <El x={p[4].x - 365} y={p[4].y + 180} at={T(4, 0.2)} kind="up" rot={-90}>
        <Txt s={108} c={C.red}>TOÀN CẦU</Txt>
      </El>
      <El x={p[4].x} y={p[4].y - 595} at={T(4, 0.3)} kind="left">
        <Txt s={42} w={800} ls={5} c={C.cream}>3 NHTW LỚN CÙNG TĂNG LÃI</Txt>
      </El>
      {[
        {bank: 'FED · MỸ', val: '4–4,25%', note: '9/12/2026', c: C.orange, at: 2.6},
        {bank: 'ECB · CHÂU ÂU', val: '2,75%', note: '17/12 · lần 3', c: C.gold, at: 5.5},
        {bank: 'BOJ · NHẬT BẢN', val: '1,5%', note: '18/12 · đỉnh 31 năm', c: C.red, at: 8.2},
      ].map((b, k) => (
        <El key={b.bank} x={p[4].x + 70} y={p[4].y - 75 + k * 250} at={T(4, b.at)} kind="left" z={4}>
          <div style={{background: C.darkCard, borderLeft: `10px solid ${b.c}`, padding: '22px 32px', width: 570}}>
            <Txt s={30} w={800} ls={3} c={C.mute}>{b.bank}</Txt>
            <Txt s={92} it c={b.c}>{b.val}</Txt>
            <Txt s={28} w={700} up={false} c={C.cream}>{b.note}</Txt>
          </div>
        </El>
      ))}

      {/* n6 — Tỷ giá neo đỉnh 25.725 & DXY 106,12 */}
      <El x={p[5].x - 200} y={p[5].y + 240} at={T(5, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c6_fx_globe.png`} w={470} h={560} tone={SEPIA} />
      </El>
      <El x={p[5].x + 170} y={p[5].y - 260} at={T(5, 0.8)} kind="pop">
        <div
          style={{
            width: 340,
            height: 340,
            borderRadius: '50%',
            border: `12px solid ${C.orange}`,
            background: 'rgba(18,17,16,.68)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Txt s={36} w={800} ls={5} c={C.mute}>DXY</Txt>
          <Txt s={88} it c={C.orange}><Count to={106.12} at={T(5, 1.0)} dec={2} /></Txt>
          <Txt s={24} w={700} up={false} c={C.cream}>đỉnh từ 3/2025</Txt>
        </div>
      </El>
      <El x={p[5].x + 40} y={p[5].y + 210} at={T(5, 6.2)} kind="left">
        <Txt s={36} w={800} ls={5} c={C.mute}>TỶ GIÁ TRUNG TÂM · 19/12</Txt>
      </El>
      <El x={p[5].x + 60} y={p[5].y + 335} at={T(5, 6.8)} kind="pop">
        <Txt s={132} it ls={-4}><Count to={25725} at={T(5, 6.8)} /></Txt>
      </El>
      <El x={p[5].x + 60} y={p[5].y + 440} at={T(5, 7.6)} kind="up">
        <Txt s={42} w={800} c={C.cream}>ĐỒNG / USD</Txt>
      </El>
      <El x={p[5].x + 60} y={p[5].y + 560} at={T(5, 10.6)} kind="pop">
        <Tag bg={C.red} s={46}>+36 ĐỒNG / TUẦN</Tag>
      </El>

      {/* n7 — NHNN điều tiết song song (BW person) */}
      <El x={p[6].x - 240} y={p[6].y + 180} at={T(6, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c7_bank_director.png`} w={430} h={840} tone={BW} />
      </El>
      <El x={p[6].x + 40} y={p[6].y - 510} at={T(6, 0.2)} kind="left">
        <Txt s={38} w={800} ls={5} c={C.green}>NHNN · TUẦN 14–18/12/2026</Txt>
      </El>
      <El x={p[6].x + 150} y={p[6].y - 260} at={T(6, 2.0)} kind="left">
        <div style={{background: C.darkCard, borderLeft: `10px solid ${C.red}`, padding: '26px 32px', width: 510}}>
          <Txt s={30} w={800} c={C.red}>HÚT RÒNG OMO</Txt>
          <Txt s={78} it c={C.cream}>−<Count to={15169} at={T(6, 2.2)} /> <span style={{fontSize: 38}}>TỶ</span></Txt>
          <Txt s={28} w={700} up={false} c={C.mute}>Lũy kế 3 tuần: 51.527 tỷ đồng</Txt>
        </div>
      </El>
      <El x={p[6].x + 150} y={p[6].y + 140} at={T(6, 8.2)} kind="left">
        <div style={{background: C.darkCard, borderLeft: `10px solid ${C.green}`, padding: '26px 32px', width: 510}}>
          <Txt s={30} w={800} c={C.green}>HOÁN ĐỔI 1 TỶ USD · 63 NGÀY</Txt>
          <Txt s={78} it c={C.green}>+<Count to={24465} at={T(6, 8.6)} /> <span style={{fontSize: 38}}>TỶ</span></Txt>
          <Txt s={28} w={700} up={false} c={C.mute}>Bơm thanh khoản kỳ hạn dài hơn</Txt>
        </div>
      </El>
      <El x={p[6].x + 150} y={p[6].y + 470} at={T(6, 11.4)} kind="pop">
        <Tag bg={C.green} c={C.bg} s={38}>VỪA HÚT NGẮN · VỪA BƠM DÀI</Tag>
      </El>

      {/* n8 — Nghịch lý thanh khoản hai tầng (SEPIA hourglass) */}
      <El x={p[7].x + 240} y={p[7].y + 140} at={T(7, 0)} kind="fade">
        <Cut src={`${EP}/img/_cutout/c8_hourglass_coins.png`} w={430} h={640} tone={SEPIA} />
      </El>
      <El x={p[7].x - 80} y={p[7].y - 500} at={T(7, 0.2)} kind="left">
        <Txt s={38} w={800} ls={5} c={C.mute}>LIÊN NGÂN HÀNG</Txt>
      </El>
      <El x={p[7].x - 80} y={p[7].y - 415} at={T(7, 0.4)} kind="left">
        <Txt s={66} it c={C.cream}>LÃI SUẤT HAI TẦNG</Txt>
      </El>
      {[
        {lbl: 'Qua đêm', val: 2.16, h: 170, c: C.green, dx: -250, at: 2.0},
        {lbl: '3 tháng', val: 8.17, h: 610, c: C.red, dx: -30, at: 4.8},
      ].map((col) => {
        const curH = col.h * ramp(f, T(7, col.at), 24);
        return (
          <React.Fragment key={col.lbl}>
            <div style={{position: 'absolute', left: p[7].x + col.dx - 82, top: p[7].y + 420 - curH, width: 164, height: curH, background: col.c}}>
              {f >= T(7, col.at) && (
                <div style={{position: 'absolute', top: -74, left: -30, right: -30, textAlign: 'center'}}>
                  <Txt s={58} it c={col.c}><Count to={col.val} at={T(7, col.at)} dec={2} />%</Txt>
                </div>
              )}
            </div>
            <El x={p[7].x + col.dx} y={p[7].y + 475} at={T(7, col.at)} kind="fade">
              <Txt s={36} w={800} up={false}>{col.lbl}</Txt>
            </El>
          </React.Fragment>
        );
      })}
      <El x={p[7].x - 140} y={p[7].y + 590} at={T(7, 6.6)} kind="pop">
        <Tag bg={C.orange} c={C.bg} s={42}>CHÊNH 6,01 ĐIỂM %</Tag>
      </El>

      {/* mk — MẶT KHÁC (3 conditions to read carefully) */}
      <El x={p[8].x - 355} y={p[8].y - 10} at={T(8, 0)} kind="up" rot={-90}>
        <Txt s={146} c={C.red}>MẶT KHÁC</Txt>
      </El>
      <div style={{position: 'absolute', left: p[8].x - 245, top: p[8].y - 680, width: 5, height: 1360 * ramp(f, T(8, 0.2), 24), background: C.red}} />
      <El x={p[8].x + 110} y={p[8].y - 470} at={T(8, 1.2)} kind="left">
        <div style={{background: C.darkCard, border: `3px solid ${C.red}`, padding: '26px 32px', width: 610}}>
          <Txt s={32} w={800} c={C.orange}>1 · ĐIỀU KIỆN ẨN SAU 9%</Txt>
          <div style={{fontFamily: font, fontSize: 34, fontWeight: 700, color: C.cream, marginTop: 12, lineHeight: 1.35}}>
            Gửi lần đầu hoặc phê duyệt riêng.<br />
            Online thường GPBank: <b style={{color: C.red}}>5,05%/năm</b>
          </div>
        </div>
      </El>
      <El x={p[8].x + 110} y={p[8].y - 20} at={T(8, 7.6)} kind="left">
        <div style={{border: `3px dashed ${C.cream}`, background: 'rgba(46,15,15,.55)', padding: '26px 32px', width: 610}}>
          <Txt s={32} w={800} c={C.cream}>2 · GIỚI HẠN RẤT HẸP</Txt>
          <div style={{fontFamily: font, fontSize: 34, fontWeight: 700, color: C.cream, marginTop: 12, lineHeight: 1.38}}>
            SCB <b style={{color: C.gold}}>8,7%</b>: chỉ kỳ hạn 13 tháng.<br />
            PVcomBank <b style={{color: C.gold}}>10%</b>: số dư từ <b style={{color: C.orange}}>2.000 tỷ</b>
          </div>
        </div>
      </El>
      <El x={p[8].x + 110} y={p[8].y + 430} at={T(8, 14.0)} kind="left">
        <div style={{background: C.darkCard, borderLeft: `10px solid ${C.red}`, padding: '26px 32px', width: 610}}>
          <Txt s={32} w={800} c={C.red}>3 · ÁP LỰC LÃI VAY 2027</Txt>
          <div style={{fontFamily: font, fontSize: 34, fontWeight: 700, color: C.cream, marginTop: 12, lineHeight: 1.35}}>
            Chi phí vốn đầu vào neo cao →<br />lãi suất cho vay đầu 2027 khó hạ nhanh
          </div>
        </div>
      </El>

      {/* n9 — Câu hỏi kết + CTA + Thẻ tổng kết */}
      <El x={p[9].x} y={p[9].y - 310} at={T(9, 0.1)} kind="pop">
        <Tag bg={C.orange} c={C.bg} s={46}>5,5% AN TOÀN vs 9,1% ƯU ĐÃI</Tag>
      </El>
      <El x={p[9].x} y={p[9].y - 120} at={T(9, 0.5)} kind="up">
        <Txt s={66} w={900} c={C.cream}>BẠN ƯU TIÊN</Txt>
      </El>
      <El x={p[9].x} y={p[9].y - 20} at={T(9, 0.8)} kind="up">
        <Txt s={72} it c={C.green}>TIÊU CHÍ NÀO</Txt>
      </El>
      <El x={p[9].x} y={p[9].y + 85} at={T(9, 1.1)} kind="up">
        <Txt s={60} w={900} c={C.cream}>KHI GỬI TIỀN CUỐI NĂM?</Txt>
      </El>
      <El x={p[9].x} y={p[9].y + 275} at={T(9, 2.2)} kind="pop">
        <div style={{border: `4px solid ${C.green}`, borderRadius: 16, padding: '18px 34px', background: 'rgba(19,38,29,.8)'}}>
          <Txt s={38} w={800} c={C.green}>BÌNH LUẬN BÊN DƯỚI · 08:00 & 19:00</Txt>
        </div>
      </El>

      {/* Summary card below */}
      <El x={p[9].x} y={p[9].y + 730} at={T(9, 6.2)} kind="left">
        <Txt s={38} w={800} ls={7} c={C.orange}>TỔNG KẾT · 19/12/2026</Txt>
      </El>
      <div style={{position: 'absolute', left: p[9].x - 390, top: p[9].y + 800, width: 5, height: 610 * ramp(f, T(9, 6.3), 18), background: C.orange}} />
      {[
        {y: 885, v: '9,1% vs 5,5%', l: 'Chênh 3,6 điểm % · 100 tr/6T chênh 1,8 tr', g: '+1,8 TR', c: C.cream, gc: C.red},
        {y: 1095, v: '1,06 TRIỆU TỶ', l: 'Tín dụng 21,1 vượt huy động 20,04 triệu tỷ', g: 'THIẾU VỐN', c: C.orange, gc: C.orange},
        {y: 1305, v: '25.725 Đ/USD', l: 'DXY 106,12 · Fed, ECB, BoJ cùng tăng lãi', g: 'ÁP LỰC', c: C.green, gc: C.green},
      ].map((r, k) => (
        <El key={r.v} x={p[9].x + 25} y={p[9].y + r.y} at={T(9, 6.6 + k * 0.35)} kind="left">
          <div style={{width: 780}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
              <Txt s={72} it c={r.c}>{r.v}</Txt>
              <Tag bg={r.gc} c={r.gc === C.red ? '#fff' : C.bg} s={30}>{r.g}</Tag>
            </div>
            <Txt s={30} w={700} up={false} c={C.mute}>{r.l}</Txt>
          </div>
        </El>
      ))}
      <El x={p[9].x} y={p[9].y + 1500} at={T(9, 7.6)} kind="fade">
        <div style={{width: 880, fontFamily: font, fontSize: 24, color: C.mute, textAlign: 'center', lineHeight: 1.5}}>
          Nguồn: Dân Trí, Báo Lao Động, Thời báo Tài chính VN, VietnamPlus, VnEconomy, VOV
          <br />
          Nội dung mang tính thông tin, không phải khuyến nghị đầu tư.
        </div>
      </El>
    </>
  );
};

/* ---------- channel identity ---------- */
const Logo: React.FC<{size?: number}> = ({size = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16 * size}}>
    <Img src={staticFile('brand/logo-icon-dark.png')} style={{height: 88 * size}} />
    <Img src={staticFile('brand/logo-wordline-dark.png')} style={{height: 25 * size}} />
  </div>
);

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = TOTAL - F(OUTRO);
  if (f < a) return null;
  const k = ramp(f, a, 8);
  const p = ramp(f, a + 2, 16);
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
      <div style={{marginTop: 64, opacity: ramp(f, a + 16, 10), fontFamily: font, fontSize: 32, fontWeight: 800, letterSpacing: 4, color: '#45403a', textAlign: 'center'}}>
        THEO DÕI LÚC 08:00 &amp; 19:00 MỖI NGÀY
      </div>
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const LaiSuatTietKiemBoard: React.FC = () => {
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
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6))'}} />
      <div style={{position: 'absolute', top: 50, left: 50, opacity: 0.92 * (1 - ramp(f, TOTAL - F(OUTRO) - 6, 6))}}>
        <Logo size={1} />
      </div>
      <Outro />
      <Audio src={staticFile('board-music.m4a')} volume={0.18} />
      {VOICE.map((v, i) => (
        <Sequence key={v} from={T(i)}>
          <Audio src={staticFile(`${EP}/voice/${v}.wav`)} />
          {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.16} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
