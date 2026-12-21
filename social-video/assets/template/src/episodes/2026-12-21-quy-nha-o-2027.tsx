import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-21-quy-nha-o-2027/voice/timing.json';

/* =========================================================================
   QUỸ NHÀ Ở CHO THUÊ TỪ 1/7/2027 (LUẬT NHÀ Ở 2026) — 21/12/2026
   Original "tấm bảng vô tận" (FptBoard) style:
   - Dark textured board shifting tint per chapter (NO SVG feTurbulence)
   - Smooth monotone spline camera with varied push-in / pull-out / pan rhythm
   - Sepia cutouts for objects/buildings (c01..c04, c06..c08), BW for people (c05)
   - Tape on 2 stations (c02 law book, c06 blueprint & helmet)
   - Rising % color fill ONLY on architectural cutouts (c01 apartment, c04 metro/TOD), NEVER on people
   - NO dashed connector Dots between stations
   - Official channel Logo (top-left) and circular light Outro (logo-full.png)
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-21-quy-nha-o-2027';
const PAD = 0.3;
export const VOICE = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'mk', 'n9'];
const DUR_MAP = new Map<string, number>(
  ST.lines.map((l: {id: string; dur: number}) => [l.id, l.dur]),
);
export const LINES: number[] = VOICE.map((id) => (DUR_MAP.get(id) ?? 10) + PAD);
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
const ramp = (f: number, a: number, d: number, e = out3) =>
  interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const SEPIA = 'grayscale(1) sepia(.55) contrast(1.16) brightness(.94)';
const BW = 'grayscale(1) contrast(1.2) brightness(.97)';

/* ---------- Vietnamese number formatting ---------- */
const fmtInt = (v: number) => Math.round(v).toLocaleString('de-DE');

/* ---------- 10 stations on the infinite board (zigzag layout) ---------- */
const P = [
  {x: 0, y: 0},         // 0: n1 hook — Quỹ nhà ở từ 1/7/2027, 191.023 căn
  {x: -180, y: 1950},   // 1: n2 Luật Nhà ở 2026 (56/2026/QH16), 13 chương 129 điều
  {x: 210, y: 3900},    // 2: n3 NQ 303: 899.857 căn (708.834 bán / 191.023 thuê)
  {x: -190, y: 5850},   // 3: n4 TP.HCM 181.257 vs Hà Nội 84.000 & ưu tiên TOD
  {x: 200, y: 7800},    // 4: n5 Đối tượng ưu tiên & bốc thăm công khai
  {x: -170, y: 9750},   // 5: n6 Nguồn cung linh hoạt: tái định cư, tài sản công
  {x: 190, y: 11700},   // 6: n7 Ưu đãi doanh nghiệp vs khóa trần giá thuê
  {x: -160, y: 13650},  // 7: n8 Siết bán lại NOXH: 1 căn, 5 năm
  {x: 170, y: 15600},   // 8: mk Mặt khác — 3 áp lực thực thi
  {x: 0, y: 17550},     // 9: n9 Câu hỏi kết + tóm tắt + CTA 08:00 & 19:00
];

/* ---------- smooth monotone spline camera (zoom in log space) ---------- */
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [
    {f: 0, x: P[0].x, y: P[0].y + 10, z: 0.95},
    {f: Tf(0, 0.5), x: P[0].x, y: P[0].y + 30, z: 1.02},
    {f: T(0) + F(LINES[0]) - 10, x: P[0].x + 14, y: P[0].y + 56, z: 1.06},
  ];
  for (let i = 1; i < NL; i++) {
    const s = T(i);
    const e = s + F(LINES[i]);
    if (i === 9) {
      k.push({f: s + 8, x: P[9].x, y: P[9].y - 10, z: 0.99});
      k.push({f: Tf(9, 0.48), x: P[9].x, y: P[9].y + 38, z: 1.04});
      k.push({f: TOTAL - F(OUTRO), x: P[9].x, y: P[9].y + 78, z: 0.98});
      k.push({f: TOTAL, x: P[9].x, y: P[9].y + 78, z: 1.01});
      break;
    }
    const mode = i % 3;
    const zStart = mode === 0 ? 1.04 : mode === 1 ? 0.96 : 1.0;
    const zEnd = mode === 0 ? 0.98 : mode === 1 ? 1.04 : 1.03;
    const dx = i % 2 ? -20 : 20;
    k.push({f: s + 8, x: P[i].x - dx * 0.4, y: P[i].y, z: zStart});
    k.push({f: Tf(i, 0.55), x: P[i].x + dx * 0.2, y: P[i].y + 16, z: (zStart + zEnd) / 2 + (i === 8 ? 0.02 : 0)});
    k.push({f: e - 10, x: P[i].x + dx, y: P[i].y + 28, z: zEnd});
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
  up?: boolean;
  lh?: number;
  align?: 'left' | 'center' | 'right';
  nowrap?: boolean;
  children: React.ReactNode;
}> = ({s, c = C.cream, w = 900, it, ls = -1, up = true, lh = 1.05, align = 'left', nowrap = true, children}) => (
  <div
    style={{
      fontFamily: font,
      fontSize: s,
      fontWeight: w,
      color: c,
      fontStyle: it ? 'italic' : 'normal',
      letterSpacing: ls,
      lineHeight: lh,
      textAlign: align,
      textTransform: up ? 'uppercase' : 'none',
      whiteSpace: nowrap ? 'nowrap' : 'normal',
      textShadow: '0 6px 24px rgba(0,0,0,.45)',
    }}>
    {children}
  </div>
);

const Count: React.FC<{to: number; at: number; dur?: number}> = ({to, at, dur = 24}) => {
  const f = useCurrentFrame();
  return <>{fmtInt(to * ramp(f, at, dur))}</>;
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
        filter: `${tone} drop-shadow(0 20px 30px rgba(0,0,0,.55))`,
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
          WebkitMaskPosition: 'center bottom',
          clipPath: `inset(${(1 - fill) * 100}% 0 0 0)`,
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
      borderRadius: 4,
      fontFamily: font,
      fontWeight: 900,
      fontSize: s,
      color: c,
      fontStyle: 'italic',
      whiteSpace: 'nowrap',
      boxShadow: '0 8px 20px rgba(0,0,0,.35)',
    }}>
    {children}
  </div>
);

const Bar: React.FC<{at: number; maxW: number; ratio: number; h?: number; color: string; dur?: number}> = ({
  at,
  maxW,
  ratio,
  h = 40,
  color,
  dur = 20,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{width: maxW, height: h, background: 'rgba(239,226,196,.12)', borderRadius: 4, overflow: 'hidden'}}>
      <div style={{width: maxW * ratio * ramp(f, at, dur), height: '100%', background: color, borderRadius: 4}} />
    </div>
  );
};

/* ---------- board texture (wave contours + chapter tint, NO feTurbulence) ---------- */
const waveBg = (() => {
  let d = '';
  for (let i = 0; i < 46; i++) {
    const y0 = i * 44;
    d += `M0 ${y0} `;
    for (let x = 0; x <= 1200; x += 40) {
      d += `L${x} ${(y0 + 26 * Math.sin(x / 170 + i * 0.35) + 14 * Math.sin(x / 61 + i)).toFixed(1)} `;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='2024'><path d='${d}' fill='none' stroke='rgba(255,255,255,0.055)' stroke-width='2'/></svg>`,
  )}")`;
})();

const TINT = [
  '#1d1b19', // 0: charcoal hook
  '#281f16', // 1: warm amber-brown law book
  '#1c1a17', // 2: deep charcoal targets
  '#12261e', // 3: moss-slate cities & TOD
  '#1c1e24', // 4: cool slate priority groups
  '#2a2118', // 5: warm paper-brown reuse supply
  '#232014', // 6: amber-olive developer incentives
  '#2b1715', // 7: muted terracotta resale lock
  '#2e0f0f', // 8: deep burgundy MẶT KHÁC
  '#13261d', // 9: dark moss closing
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tintAt = (f: number) => {
  let i = 0;
  while (i < NL - 1 && f >= T(i + 1)) i++;
  const k = i > 0 ? ramp(f, T(i) - 6, 26, (t) => t) : 1;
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
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${t.mid}, ${t.edge} 78%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: waveBg,
          backgroundSize: `${1200 * Math.max(0.5, cam.z)}px ${2024 * Math.max(0.5, cam.z)}px`,
          backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(239,226,196,.045) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          opacity: 0.7,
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
  <div style={{width: 600, height: 800, background: 'rgba(239,226,196,.042)', padding: 32, boxSizing: 'border-box'}}>
    <div style={{height: 44, width: '68%', background: 'rgba(239,226,196,.12)'}} />
    <div style={{height: 3, background: 'rgba(239,226,196,.1)', margin: '18px 0 22px'}} />
    <div style={{display: 'flex', gap: 20}}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{flex: 1}}>
          {Array.from({length: 24}, (_, r) => (
            <div
              key={r}
              style={{
                height: 7,
                margin: '0 0 11px',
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

const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 175}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 22,
      width: w,
      height: 44,
      transform: `rotate(${r}deg)`,
      zIndex: 8,
      background: 'linear-gradient(90deg, rgba(236,224,196,.56), rgba(236,224,196,.38))',
      boxShadow: '0 3px 8px rgba(0,0,0,.3)',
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
          top: y + sy * 840 - (sy > 0 ? 48 : 0),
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
            left: q.x + (i % 2 ? 150 : -760),
            top: q.y - 680 + (i % 3) * 110,
            transform: `rotate(${(rnd(i) - 0.5) * 9}deg)`,
          }}>
          <News seed={i} />
        </div>
        <Crop x={q.x} y={q.y} />
        <div
          style={{
            position: 'absolute',
            left: q.x + 380,
            top: q.y - 805,
            fontFamily: font,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 4,
            color: 'rgba(239,226,196,.3)',
          }}>
          {`${String(i + 1).padStart(2, '0')}/${String(P.length).padStart(2, '0')}`}
        </div>
        <div style={{position: 'absolute', left: q.x - 1600, top: q.y, width: 3200, height: 1, background: 'rgba(239,226,196,.05)'}} />
      </React.Fragment>
    ))}
    {/* Tape on exactly 2 stations: c02 (law gavel) & c06 (hard hat) */}
    <Tape x={P[1].x - 140} y={P[1].y - 295} r={-6} />
    <Tape x={P[5].x + 205} y={P[5].y - 220} r={5} w={155} />
  </>
);

/* ---------- foreground parallax drift ---------- */
const FG = Array.from({length: 44}, (_, i) => ({
  x: (rnd(i * 3) - 0.5) * 1600,
  y: -900 + i * 390 + rnd(i * 5) * 180,
  r: (rnd(i * 7) - 0.5) * 55,
  k: i % 3,
  w: 60 + rnd(i * 11) * 130,
  txt: ['191.023', '1/7/2027', '899.857', '181.257', '84.000', '129 ĐIỀU', '3,3×', '120.000 TỶ', '5 NĂM', '24%'][i % 10],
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
        opacity: 0.45,
        pointerEvents: 'none',
      }}>
      {FG.map((e, i) => (
        <div key={i} style={{position: 'absolute', left: e.x, top: e.y * k, transform: `rotate(${e.r}deg)`}}>
          {e.k === 0 && <div style={{width: e.w, height: e.w * 1.25, background: 'rgba(236,226,206,.13)'}} />}
          {e.k === 1 && (
            <div style={{fontFamily: font, fontWeight: 900, fontStyle: 'italic', fontSize: 66 + e.w / 3, color: 'rgba(239,226,196,.13)'}}>
              {e.txt}
            </div>
          )}
          {e.k === 2 && (
            <div style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,220,170,.32)', boxShadow: '0 0 28px rgba(255,200,140,.38)'}} />
          )}
        </div>
      ))}
    </div>
  );
};

/* ---------- board world content (NO Dots anywhere!) ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  const p = P;

  return (
    <>
      <Material />

      {/* 0 — n1: HOOK — Quỹ nhà ở không vì lợi nhuận từ 1/7/2027 */}
      <El x={p[0].x} y={p[0].y - 590} at={0} kind="instant">
        <Tag bg={C.orange} c={C.dark} s={34}>CHÍNH SÁCH NHÀ Ở · 21/12/2026</Tag>
      </El>
      <El x={p[0].x} y={p[0].y - 455} at={0} kind="instant">
        <Txt s={86} it align="center">LẬP <span style={{color: C.gold}}>QUỸ NHÀ Ở</span></Txt>
      </El>
      <El x={p[0].x} y={p[0].y - 365} at={0} kind="instant">
        <Txt s={48} c={C.cream} w={800} align="center">CHO THUÊ KHÔNG VÌ LỢI NHUẬN</Txt>
      </El>
      <El x={p[0].x - 235} y={p[0].y + 110} at={0} kind="fade">
        <Cut
          src={`${DIR}/img/_cutout/c01.png`}
          w={330}
          h={780}
          tone={SEPIA}
          fill={ramp(f, T(0, 0.8), 65) * 0.72}
          fillColor={C.orange}
        />
      </El>
      <El x={p[0].x + 175} y={p[0].y - 50} at={Tf(0, 0.14)} kind="pop">
        <div style={{background: 'rgba(18,17,16,.9)', border: `3px solid ${C.gold}`, padding: '24px 34px', borderRadius: 10, textAlign: 'center', minWidth: 420}}>
          <Txt s={28} w={800} c={C.mute} ls={4} align="center">CÓ HIỆU LỰC TỪ</Txt>
          <Txt s={82} it c={C.gold} align="center">01/07/2027</Txt>
        </div>
      </El>
      <El x={p[0].x + 175} y={p[0].y + 210} at={Tf(0, 0.56)} kind="pop">
        <div style={{background: 'rgba(24,22,20,.88)', borderLeft: `8px solid ${C.orange}`, padding: '22px 30px', borderRadius: 8, textAlign: 'left', minWidth: 420}}>
          <Txt s={88} it c={C.cream}><Count to={191023} at={Tf(0, 0.56)} /></Txt>
          <Txt s={38} w={900} c={C.orange}>CĂN CHO THUÊ</Txt>
          <Txt s={28} w={700} up={false} c={C.mute}>chỉ tiêu cả nước đến năm 2030</Txt>
        </div>
      </El>

      {/* 1 — n2: Luật Nhà ở 2026 (56/2026/QH16) — c02 with Tape */}
      <El x={p[1].x + 290} y={p[1].y - 120} at={T(1, 0.2)} kind="up" rot={90}>
        <Txt s={82} c="rgba(239,226,196,.24)">LUẬT NHÀ Ở 2026</Txt>
      </El>
      <El x={p[1].x - 140} y={p[1].y - 120} at={T(1, 0.1)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c02.png`} w={430} h={490} tone={SEPIA} />
      </El>
      <El x={p[1].x - 140} y={p[1].y - 440} at={Tf(1, 0.12)} kind="pop">
        <Tag bg={C.cream} c={C.dark} s={38}>56/2026/QH16</Tag>
      </El>
      <El x={p[1].x} y={p[1].y + 235} at={Tf(1, 0.28)} kind="pop">
        <div style={{display: 'flex', gap: 36, alignItems: 'center', justifyContent: 'center'}}>
          <div style={{background: 'rgba(24,22,20,.92)', borderTop: `6px solid ${C.gold}`, padding: '22px 34px', textAlign: 'center', minWidth: 270}}>
            <Txt s={116} it c={C.gold} align="center"><Count to={13} at={Tf(1, 0.28)} dur={16} /></Txt>
            <Txt s={34} w={800} align="center">CHƯƠNG</Txt>
          </div>
          <div style={{background: 'rgba(24,22,20,.92)', borderTop: `6px solid ${C.orange}`, padding: '22px 34px', textAlign: 'center', minWidth: 270}}>
            <Txt s={116} it c={C.orange} align="center"><Count to={129} at={Tf(1, 0.36)} dur={20} /></Txt>
            <Txt s={34} w={800} align="center">ĐIỀU</Txt>
          </div>
        </div>
      </El>
      <El x={p[1].x} y={p[1].y + 420} at={Tf(1, 0.56)} kind="left">
        <Tag bg={C.red} s={40}>GIẢM 69 ĐIỀU SO VỚI LUẬT 2023</Tag>
      </El>
      <El x={p[1].x} y={p[1].y + 530} at={Tf(1, 0.72)} kind="up">
        <div style={{background: 'rgba(239,226,196,.08)', borderLeft: `8px solid ${C.green}`, padding: '18px 30px', width: 700}}>
          <Txt s={38} w={800} up={false} c={C.cream}>Thông qua 21/11/2026 · Dành riêng</Txt>
          <Txt s={42} w={900} up={false} c={C.green}>1 chương cho nhà ở cho thuê</Txt>
        </div>
      </El>

      {/* 2 — n3: Nghị quyết 303: 899.857 căn (708.834 bán/thuê mua vs 191.023 cho thuê) */}
      <El x={p[2].x} y={p[2].y - 545} at={T(2, 0.1)} kind="left">
        <Txt s={36} w={800} ls={5} c={C.mute}>NGHỊ QUYẾT 303 · 2026–2030</Txt>
      </El>
      <El x={p[2].x} y={p[2].y - 430} at={Tf(2, 0.14)} kind="pop">
        <Txt s={132} it c={C.cream} align="center"><Count to={899857} at={Tf(2, 0.14)} /></Txt>
      </El>
      <El x={p[2].x} y={p[2].y - 340} at={Tf(2, 0.22)} kind="fade">
        <Txt s={36} w={800} c={C.gold} align="center">TỔNG CĂN NOXH & CHO THUÊ CẢ NƯỚC</Txt>
      </El>
      <El x={p[2].x} y={p[2].y - 60} at={T(2, 0.15)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c03.png`} w={640} h={410} tone={SEPIA} />
      </El>
      <El x={p[2].x} y={p[2].y + 275} at={Tf(2, 0.44)} kind="up">
        <div style={{width: 780}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <Txt s={34} w={800} up={false} c={C.mute}>Bán / thuê mua (78,8%)</Txt>
            <Txt s={42} it c={C.cream}>708.834 căn</Txt>
          </div>
          <Bar at={Tf(2, 0.44)} maxW={780} ratio={0.788} h={42} color="#8a8273" />
        </div>
      </El>
      <El x={p[2].x} y={p[2].y + 425} at={Tf(2, 0.6)} kind="up">
        <div style={{width: 780}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <Txt s={34} w={900} up={false} c={C.orange}>Thuần túy cho thuê (21,2%)</Txt>
            <Txt s={44} it c={C.orange}>191.023 căn</Txt>
          </div>
          <Bar at={Tf(2, 0.6)} maxW={780} ratio={0.212} h={46} color={C.orange} />
        </div>
      </El>
      <El x={p[2].x} y={p[2].y + 560} at={Tf(2, 0.74)} kind="pop">
        <Tag bg={C.orange} c={C.dark} s={40}>HƠN 1/5 TỔNG CHỈ TIÊU</Tag>
      </El>

      {/* 3 — n4: TP.HCM 181.257 vs Hà Nội 84.000 & TOD — c04 green rising fill */}
      <El x={p[3].x} y={p[3].y - 540} at={T(3, 0.1)} kind="left">
        <Txt s={58} it c={C.cream} align="center">ÁP LỰC TẠI <span style={{color: C.green}}>2 ĐÔ THỊ LỚN</span></Txt>
      </El>
      <El x={p[3].x} y={p[3].y - 220} at={T(3, 0.15)} kind="fade">
        <Cut
          src={`${DIR}/img/_cutout/c04.png`}
          w={680}
          h={430}
          tone={SEPIA}
          fill={ramp(f, Tf(3, 0.18), 55) * 0.65}
          fillColor={C.green}
        />
      </El>
      <El x={p[3].x} y={p[3].y + 150} at={Tf(3, 0.3)} kind="up">
        <div style={{width: 780}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <Txt s={38} w={900} c={C.green}>TP.HCM (~1/5 cả nước)</Txt>
            <Txt s={48} it c={C.green}><Count to={181257} at={Tf(3, 0.3)} /></Txt>
          </div>
          <Bar at={Tf(3, 0.3)} maxW={780} ratio={1.0} h={46} color={C.green} />
        </div>
      </El>
      <El x={p[3].x} y={p[3].y + 300} at={Tf(3, 0.48)} kind="up">
        <div style={{width: 780}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <Txt s={38} w={900} c={C.cream}>HÀ NỘI</Txt>
            <Txt s={48} it c={C.cream}><Count to={84000} at={Tf(3, 0.48)} /></Txt>
          </div>
          <Bar at={Tf(3, 0.48)} maxW={780} ratio={84000 / 181257} h={46} color={C.gold} />
        </div>
      </El>
      <El x={p[3].x} y={p[3].y + 475} at={Tf(3, 0.66)} kind="pop">
        <div style={{display: 'flex', gap: 18, justifyContent: 'center'}}>
          {['GẦN METRO · TOD', 'KHU CÔNG NGHIỆP', 'ĐẠI HỌC'].map((lbl) => (
            <div key={lbl} style={{border: `2px solid ${C.green}`, background: 'rgba(18,38,30,.86)', padding: '14px 20px', borderRadius: 6}}>
              <Txt s={26} w={800} c={C.green}>{lbl}</Txt>
            </div>
          ))}
        </div>
      </El>

      {/* 4 — n5: Priority groups — c05 PEOPLE (BW, NO color fill!) */}
      <El x={p[4].x} y={p[4].y - 540} at={T(4, 0.1)} kind="left">
        <Txt s={66} it c={C.cream} align="center">AI ĐƯỢC <span style={{color: C.gold}}>ƯU TIÊN THUÊ?</span></Txt>
      </El>
      <El x={p[4].x + 195} y={p[4].y + 45} at={T(4, 0.1)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c05.png`} w={430} h={660} tone={BW} />
      </El>
      {[
        {y: -250, t: 'Người có công · Hộ nghèo · Công chức', col: C.mute, at: 0.22},
        {y: -60, t: 'Gia đình có từ 2 con đẻ\n(có con sinh từ 1/7/2026)', col: C.gold, at: 0.38},
        {y: 165, t: 'Người độc thân nuôi con nhỏ', col: C.orange, at: 0.56},
        {y: 350, t: 'Vượt số căn → BỐC THĂM', col: C.red, at: 0.72},
      ].map((item, idx) => (
        <El key={idx} x={p[4].x - 210} y={p[4].y + item.y} at={Tf(4, item.at)} kind="left">
          <div style={{width: 440, background: 'rgba(20,20,24,.9)', borderLeft: `8px solid ${item.col}`, padding: '20px 24px', borderRadius: 4}}>
            <Txt s={33} w={900} up={false} lh={1.25} nowrap={false} c={idx === 3 ? C.red : C.cream}>
              {item.t}
            </Txt>
          </div>
        </El>
      ))}
      <El x={p[4].x} y={p[4].y + 530} at={Tf(4, 0.8)} kind="fade">
        <Txt s={30} w={700} up={false} c={C.mute} align="center">Giá do UBND tỉnh quyết định · Không vì mục tiêu lợi nhuận</Txt>
      </El>

      {/* 5 — n6: Supply sources — c06 blueprint & helmet (SEPIA, Tape) */}
      <El x={p[5].x - 10} y={p[5].y - 540} at={T(5, 0.1)} kind="left">
        <Txt s={66} it c={C.cream} align="center">QUỸ <span style={{color: C.orange}}>LẤY NHÀ Ở ĐÂU?</span></Txt>
      </El>
      <El x={p[5].x + 195} y={p[5].y - 90} at={T(5, 0.1)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c06.png`} w={430} h={490} tone={SEPIA} />
      </El>
      {[
        {num: '01', head: 'ĐẦU TƯ XÂY MỚI', sub: 'Quỹ đất đô thị & TOD', col: C.cream, at: 0.2},
        {num: '02', head: 'TÁI ĐỊNH CƯ · TÀI SẢN CÔNG', sub: 'Chuyển đổi nhà bỏ trống', col: C.gold, at: 0.4},
        {num: '03', head: 'MUA LẠI CĂN HỘ', sub: 'Từ dự án NOXH & thương mại', col: C.green, at: 0.62},
      ].map((row, idx) => (
        <El key={row.num} x={p[5].x - 185} y={p[5].y - 230 + idx * 240} at={Tf(5, row.at)} kind="left">
          <div style={{width: 470, background: 'rgba(28,23,18,.92)', borderTop: `5px solid ${row.col}`, padding: '22px 26px', borderRadius: 6}}>
            <Txt s={48} it c={row.col}>{row.num}</Txt>
            <Txt s={34} w={900} c={C.cream} nowrap={false}>{row.head}</Txt>
            <Txt s={26} w={600} up={false} c={C.mute}>{row.sub}</Txt>
          </div>
        </El>
      ))}
      <El x={p[5].x} y={p[5].y + 530} at={Tf(5, 0.78)} kind="pop">
        <Tag bg={C.gold} c={C.dark} s={36}>TRÁNH LÃNG PHÍ NHÀ BỎ KHÔNG</Tag>
      </El>

      {/* 6 — n7: Developer incentives vs cap — c07 brass balance scale */}
      <El x={p[6].x} y={p[6].y - 540} at={T(6, 0.1)} kind="left">
        <Txt s={58} it c={C.cream} align="center">BÀI TOÁN <span style={{color: C.gold}}>DOANH NGHIỆP</span></Txt>
      </El>
      <El x={p[6].x} y={p[6].y - 200} at={T(6, 0.12)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c07.png`} w={430} h={430} tone={SEPIA} />
      </El>
      <El x={p[6].x - 205} y={p[6].y + 240} at={Tf(6, 0.25)} kind="left">
        <div style={{width: 390, background: 'rgba(18,38,30,.92)', borderTop: `6px solid ${C.green}`, padding: '26px 26px', borderRadius: 6}}>
          <Txt s={36} w={900} c={C.green}>ƯU ĐÃI</Txt>
          <div style={{height: 16}} />
          <Txt s={29} w={700} up={false} lh={1.4} nowrap={false} c={C.cream}>
            • Giao đất không đấu giá{'\n'}• Miễn, giảm tiền thuê đất{'\n'}• Ưu đãi thuế VAT, TNDN{'\n'}• Trích sàn làm thương mại
          </Txt>
        </div>
      </El>
      <El x={p[6].x + 205} y={p[6].y + 240} at={Tf(6, 0.55)} kind="right">
        <div style={{width: 390, background: 'rgba(43,23,21,.92)', borderTop: `6px solid ${C.red}`, padding: '26px 26px', borderRadius: 6}}>
          <Txt s={36} w={900} c={C.red}>RÀNG BUỘC</Txt>
          <div style={{height: 16}} />
          <Txt s={29} w={700} up={false} lh={1.4} nowrap={false} c={C.cream}>
            • Chôn vốn nhiều năm{'\n'}• Hạch toán riêng chi phí{'\n'}• Giữ mục đích cho thuê{'\n'}• Giá bị khóa trần khung tỉnh
          </Txt>
        </div>
      </El>
      <El x={p[6].x} y={p[6].y + 520} at={Tf(6, 0.78)} kind="pop">
        <Tag bg={C.cream} c={C.dark} s={34}>CÂN BẰNG DÒNG TIỀN & GIÁ THUÊ</Tag>
      </El>

      {/* 7 — n8: Tightening NOXH resale — c08 padlock & keys */}
      <El x={p[7].x} y={p[7].y - 540} at={T(7, 0.1)} kind="left">
        <Txt s={60} it c={C.cream} align="center">SIẾT BÁN LẠI <span style={{color: C.red}}>NOXH</span></Txt>
      </El>
      <El x={p[7].x} y={p[7].y - 230} at={T(7, 0.1)} kind="fade">
        <Cut src={`${DIR}/img/_cutout/c08.png`} w={420} h={420} tone={SEPIA} />
      </El>
      <El x={p[7].x} y={p[7].y + 65} at={Tf(7, 0.2)} kind="pop">
        <Tag bg={C.red} s={46}>MỖI NGƯỜI TỐI ĐA 1 CĂN</Tag>
      </El>
      <El x={p[7].x} y={p[7].y + 255} at={Tf(7, 0.38)} kind="left">
        <div style={{width: 760, background: 'rgba(24,22,20,.92)', borderLeft: `10px solid ${C.orange}`, padding: '24px 30px', borderRadius: 6}}>
          <Txt s={40} it c={C.orange}>TRONG 5 NĂM ĐẦU</Txt>
          <Txt s={32} w={700} up={false} lh={1.3} nowrap={false} c={C.cream}>
            Chỉ bán lại cho chủ đầu tư hoặc người đủ điều kiện, tối đa bằng giá hợp đồng.
          </Txt>
        </div>
      </El>
      <El x={p[7].x} y={p[7].y + 465} at={Tf(7, 0.65)} kind="left">
        <div style={{width: 760, background: 'rgba(24,22,20,.92)', borderLeft: `10px solid ${C.red}`, padding: '24px 30px', borderRadius: 6}}>
          <Txt s={40} it c={C.red}>SAU 5 NĂM (CÓ SỔ HỒNG)</Txt>
          <Txt s={32} w={700} up={false} lh={1.3} nowrap={false} c={C.cream}>
            Vẫn chỉ được bán cho người đủ điều kiện mua nhà ở xã hội.
          </Txt>
        </div>
      </El>

      {/* 8 — mk: MẶT KHÁC (burgundy chapter, 3 concrete pressure metrics) */}
      <El x={p[8].x - 380} y={p[8].y - 30} at={T(8, 0.05)} kind="up" rot={-90}>
        <Txt s={142} c={C.red}>MẶT KHÁC</Txt>
      </El>
      {/* Card 1: 17.176 (2026) vs 57.852 (2030) = 3,37x */}
      <El x={p[8].x + 65} y={p[8].y - 430} at={Tf(8, 0.14)} kind="left">
        <div style={{width: 670, background: 'rgba(22,12,12,.92)', border: `2px solid ${C.red}`, padding: '26px 30px', borderRadius: 8}}>
          <Txt s={30} w={800} c={C.red}>01 · CHỈ TIÊU CHO THUÊ TĂNG DỐC</Txt>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, margin: '10px 0 14px'}}>
            <Txt s={48} it c={C.mute}>17.176</Txt>
            <Txt s={42} w={900} c={C.red}>→</Txt>
            <Txt s={66} it c={C.gold}>57.852</Txt>
            <Tag bg={C.red} s={32}>×3,37</Tag>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
            <Bar at={Tf(8, 0.18)} maxW={590} ratio={17176 / 57852} h={22} color="#8a8273" />
            <Bar at={Tf(8, 0.24)} maxW={590} ratio={1.0} h={24} color={C.red} />
          </div>
          <Txt s={26} w={600} up={false} c={C.mute}>2026 (ước đạt 16.944 căn) so với mục tiêu 2030</Txt>
        </div>
      </El>
      {/* Card 2: 120.000 tỷ credit pack */}
      <El x={p[8].x + 65} y={p[8].y - 30} at={Tf(8, 0.44)} kind="left">
        <div style={{width: 670, background: 'rgba(22,12,12,.92)', border: `2px dashed ${C.orange}`, padding: '26px 30px', borderRadius: 8}}>
          <Txt s={30} w={800} c={C.orange}>02 · VƯỚNG VỐN & CHI PHÍ ĐẦU VÀO</Txt>
          <Txt s={72} it c={C.cream}>120.000 TỶ</Txt>
          <Txt s={30} w={700} up={false} lh={1.3} nowrap={false} c={C.cream}>
            Doanh nghiệp vẫn khó tiếp cận gói tín dụng ưu đãi, trong khi vật liệu & nhân công tăng giá.
          </Txt>
        </div>
      </El>
      {/* Card 3: 226.019 / 926.329 completed (~24,4%) */}
      <El x={p[8].x + 65} y={p[8].y + 360} at={Tf(8, 0.7)} kind="left">
        <div style={{width: 670, background: 'rgba(22,12,12,.92)', border: `2px solid ${C.cream}`, padding: '26px 30px', borderRadius: 8}}>
          <Txt s={30} w={800} c={C.gold}>03 · TIẾN ĐỘ BÀN GIAO & NGHỊ ĐỊNH</Txt>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 18, margin: '8px 0 12px'}}>
            <Txt s={66} it c={C.cream}>24,4%</Txt>
            <Txt s={32} w={700} up={false} c={C.mute}>(226.019 / 926.329 căn)</Txt>
          </div>
          <Bar at={Tf(8, 0.74)} maxW={590} ratio={0.244} h={28} color={C.gold} />
          <div style={{height: 10}} />
          <Txt s={28} w={700} up={false} nowrap={false} c={C.mute}>
            Chưa tới 1/4 đã hoàn thành · Khung giá thuê vẫn chờ nghị định trước 1/7/2027.
          </Txt>
        </div>
      </El>

      {/* 9 — n9: Closing question + summary card + CTA 08:00 & 19:00 + small disclaimer */}
      <El x={p[9].x} y={p[9].y - 500} at={T(9, 0.05)} kind="pop">
        <Tag bg={C.green} c={C.dark} s={36}>CÂU HỎI MỞ</Tag>
      </El>
      <El x={p[9].x} y={p[9].y - 310} at={Tf(9, 0.12)} kind="up">
        <div style={{width: 820, textAlign: 'center'}}>
          <Txt s={58} w={900} lh={1.22} nowrap={false} align="center">
            <span style={{color: C.gold}}>QUỸ NHÀ Ở CHO THUÊ</span>
          </Txt>
          <Txt s={52} w={900} lh={1.22} nowrap={false} align="center">
            GIÚP NGƯỜI TRẺ AN CƯ
          </Txt>
          <Txt s={52} w={900} lh={1.22} nowrap={false} align="center" c={C.orange}>
            HAY KẸT ĐẤT SẠCH & VỐN?
          </Txt>
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 85} at={Tf(9, 0.34)} kind="up">
        <div style={{width: 780, background: 'rgba(18,30,24,.9)', border: `2px solid rgba(239,226,196,.25)`, borderRadius: 10, padding: '26px 34px'}}>
          {[
            ['01/07/2027', 'Hiệu lực Luật Nhà ở 56/2026/QH16', C.gold],
            ['191.023 CĂN', 'Chỉ tiêu nhà ở cho thuê 2026–2030', C.orange],
            ['3,37 LẦN', 'Áp lực tăng tốc từ 2026 đến 2030', C.red],
          ].map(([big, desc, col]) => (
            <div key={big} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(239,226,196,.12)'}}>
              <Txt s={42} it c={col}>{big}</Txt>
              <Txt s={28} w={700} up={false} c={C.cream}>{desc}</Txt>
            </div>
          ))}
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 390} at={Tf(9, 0.6)} kind="pop">
        <div style={{background: C.orange, color: C.dark, padding: '18px 42px', borderRadius: 999, textAlign: 'center', boxShadow: '0 10px 28px rgba(0,0,0,.45)'}}>
          <Txt s={34} w={900} c={C.dark} align="center">BÌNH LUẬN & THEO DÕI · 08:00 & 19:00</Txt>
        </div>
      </El>
      <El x={p[9].x} y={p[9].y + 520} at={Tf(9, 0.72)} kind="fade">
        <div style={{width: 820, fontFamily: font, fontSize: 22, color: C.mute, textAlign: 'center', lineHeight: 1.45}}>
          Nội dung mang tính thông tin, không phải khuyến nghị đầu tư.
        </div>
      </El>
    </>
  );
};

/* ---------- channel identity: Góc Nhìn Đa Chiều ---------- */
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
          textAlign: 'center',
        }}>
        THEO DÕI ĐỂ XEM PHÂN TÍCH TIẾP
        <div style={{marginTop: 14, fontSize: 26, letterSpacing: 4, color: '#c4720c'}}>
          08:00 &amp; 19:00 MỖI NGÀY
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const QuyNhaO2027Board: React.FC = () => {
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
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.58))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 50,
          left: 50,
          opacity: 0.9 * (1 - ramp(f, TOTAL - F(OUTRO) - 6, 6)),
        }}>
        <Logo size={1} />
      </div>
      <Outro />
      <Audio src={staticFile('board-music.m4a')} volume={0.18} loop />
      {VOICE.map((v, i) => (
        <Sequence key={v} from={T(i)}>
          <Audio src={staticFile(`${DIR}/voice/${v}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
