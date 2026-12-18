import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-18-vang-nguoc-chieu/voice/timing.json';

/* =========================================================================
   VÀNG SJC 136 TRIỆU (18/12/2026) — Infinite Board + Motion Grammar v2
   Applies bang-motion anti-slide rules + huashu-art-motion 9 grammars:
   - Frame 0 Hero (zero black frame)
   - Alternating camera push / pull / pan / zoom-highlight
   - G3 Split-Compare, G2 Financial Chart, G7 Counterpoint Tint, G9 Action Outro
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-18-vang-nguoc-chieu';
export const LINES = ST.lines.map((l) => l.dur + 0.22);
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.6;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);

const C = {bg: '#121110', cream: '#efe2c4', red: '#d6362b', orange: '#f28a1e', gold: '#e3b341', green: '#48d597', mute: '#a59c8a'};
const font = 'Inter, "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const SEPIA = 'grayscale(1) sepia(.58) contrast(1.14) brightness(.96)';
const BW = 'grayscale(1) contrast(1.2) brightness(.98)';

const P = [
  {x: 0, y: 0},
  {x: -200, y: 1850},
  {x: 220, y: 3700},
  {x: -180, y: 5550},
  {x: 180, y: 7400},
  {x: -150, y: 9250},
  {x: 0, y: 11100},
];

// Alternating camera choreography (push-in -> pull-out -> pan -> zoom-highlight) — anti-slide rule!
type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = [
  {f: 0, x: P[0].x, y: P[0].y, z: 0.96},
  {f: T(0) + F(LINES[0]) - 10, x: P[0].x + 20, y: P[0].y + 24, z: 1.07}, // Push-in
  {f: T(1) + 4, x: P[1].x, y: P[1].y, z: 1.02},
  {f: T(1) + F(LINES[1]) - 10, x: P[1].x - 24, y: P[1].y + 18, z: 0.95}, // Pull-out (Split-Compare)
  {f: T(2) + 4, x: P[2].x, y: P[2].y, z: 0.98},
  {f: T(2) + F(LINES[2]) - 10, x: P[2].x + 22, y: P[2].y + 20, z: 1.06}, // Push-in
  {f: T(3) + 4, x: P[3].x, y: P[3].y, z: 1.0},
  {f: T(3) + F(LINES[3]) - 10, x: P[3].x + 26, y: P[3].y + 14, z: 0.97}, // Horizontal pan
  {f: T(4) + 4, x: P[4].x, y: P[4].y, z: 0.96},
  {f: T(4) + F(LINES[4]) - 10, x: P[4].x, y: P[4].y + 10, z: 1.13}, // G6 Zoom-Highlight on 4,5tr spread
  {f: T(5) + 4, x: P[5].x, y: P[5].y, z: 1.02},
  {f: T(5) + F(LINES[5]) - 10, x: P[5].x - 16, y: P[5].y + 24, z: 0.96}, // Pull-out on Mặt khác
  {f: T(6) + 4, x: P[6].x, y: P[6].y, z: 0.98},
  {f: TOTAL, x: P[6].x, y: P[6].y + 30, z: 1.05}, // Action Outro push
];

const spline = (f: number, ks: Key[], ax: 'x' | 'y' | 'z') => {
  const n = ks.length, v = (k: Key) => (ax === 'z' ? Math.log(k.z) : k[ax]);
  if (f <= ks[0].f) return v(ks[0]);
  if (f >= ks[n - 1].f) return v(ks[n - 1]);
  const d = ks.slice(0, -1).map((k, i) => (v(ks[i + 1]) - v(k)) / (ks[i + 1].f - k.f));
  const m = ks.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0; while (f > ks[i + 1].f) i++;
  const h = ks[i + 1].f - ks[i].f, t = (f - ks[i].f) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v(ks[i]) + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * v(ks[i + 1]) + (t3 - t2) * h * m[i + 1];
};
const camAt = (f: number) => ({x: spline(f, KEYS, 'x'), y: spline(f, KEYS, 'y'), z: Math.exp(spline(f, KEYS, 'z'))});

const El: React.FC<{x: number; y: number; at: number; w?: number; h?: number; kind?: 'pop' | 'up' | 'left' | 'instant'; rot?: number; children: React.ReactNode; z?: number}> = ({x, y, at, w, h, kind = 'up', rot = 0, children, z = 1}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  if (kind === 'instant') {
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, transform: `translate(-50%,-50%) rotate(${rot}deg)`}}>{children}</div>
    );
  }
  const p = ramp(f, at, 9, kind === 'pop' ? back : out3);
  const tr = kind === 'pop' ? `scale(${0.62 + 0.38 * p})` : kind === 'up' ? `translateY(${(1 - p) * 56}px)` : `translateX(${(1 - p) * -76}px)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, opacity: Math.min(1, p * 1.4),
      transform: `translate(-50%,-50%) rotate(${rot}deg) ${tr}`, transformOrigin: 'center'}}>{children}</div>
  );
};
const Txt: React.FC<{s: number; c?: string; w?: number; it?: boolean; ls?: number; children: React.ReactNode; up?: boolean; lh?: number; wrap?: boolean}> = ({s, c = C.cream, w = 900, it, ls = -1, children, up = true, lh = 1.06, wrap = false}) => (
  <div style={{fontFamily: font, fontSize: s, fontWeight: w, color: c, fontStyle: it ? 'italic' : 'normal', letterSpacing: ls, lineHeight: lh,
    textTransform: up ? 'uppercase' : 'none', whiteSpace: wrap ? 'normal' : 'nowrap', textAlign: 'center', textShadow: '0 6px 24px rgba(0,0,0,.45)'}}>{children}</div>
);
const Count: React.FC<{to: number; at: number; dur?: number}> = ({to, at, dur = 18}) => {
  const f = useCurrentFrame();
  return <>{Math.round(to * ramp(f, at, dur))}</>;
};
const Cut: React.FC<{src: string; w: number; h: number; tone?: string}> = ({src, w, h, tone = SEPIA}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', filter: tone}} />
  </div>
);
const Tape: React.FC<{rot?: number}> = ({rot = -12}) => (
  <div style={{width: 150, height: 38, background: 'rgba(239,226,196,.32)', transform: `rotate(${rot}deg)`, boxShadow: '0 2px 8px rgba(0,0,0,.35)'}} />
);
const Tag: React.FC<{children: React.ReactNode; bg?: string; s?: number}> = ({children, bg = C.red, s = 40}) => (
  <div style={{display: 'inline-block', background: bg, padding: '8px 22px', fontFamily: font, fontWeight: 900, fontSize: s, color: '#fff', fontStyle: 'italic', whiteSpace: 'nowrap'}}>{children}</div>
);
const Bar: React.FC<{at: number; w: number; h?: number; color: string}> = ({at, w, h = 38, color}) => {
  const f = useCurrentFrame();
  return <div style={{width: w * ramp(f, at, 18), height: h, background: color, borderRadius: 6}} />;
};

const TINT = ['#1e1b16', '#241a18', '#2a2116', '#16241d', '#361614', '#2e0f0f', '#13261d'];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tintAt = (f: number) => {
  let i = 0; while (i < NL - 1 && f >= T(i + 1)) i++;
  const k = i > 0 ? ramp(f, T(i) - 6, 22, (t) => t) : 1;
  const a = hex(TINT[Math.max(0, i - 1)]), b = hex(TINT[i]);
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
  return {mid: `rgb(${c})`, edge: `rgb(${c.map((v) => Math.round(v * 0.52))})`};
};
const Board: React.FC<{cam: {x: number; y: number; z: number}}> = ({cam}) => {
  const f = useCurrentFrame();
  const t = tintAt(f);
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${t.mid}, ${t.edge} 75%)`}} />
      <AbsoluteFill style={{
        opacity: 0.08,
        backgroundImage: 'linear-gradient(to right, #efe2c4 1px, transparent 1px), linear-gradient(to bottom, #efe2c4 1px, transparent 1px)',
        backgroundSize: `${120 * Math.max(0.5, cam.z)}px ${120 * Math.max(0.5, cam.z)}px`,
        backgroundPosition: `${-cam.x * 0.35 * cam.z}px ${-cam.y * 0.35 * cam.z}px`,
      }} />
    </>
  );
};

export const VangNguocChieuBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Board cam={cam} />

      <div style={{
        position: 'absolute', left: 540, top: 960,
        transform: `scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
        transformOrigin: '0 0',
      }}>
        {/* STATION 0 (n1): FRAME 0 HERO (Zero Dead Frame!) */}
        <El x={P[0].x} y={P[0].y - 430} at={0} kind="instant"><Tag bg={C.red}>GIÁ VÀNG TỐI 18/12/2026</Tag></El>
        <El x={P[0].x} y={P[0].y - 100} at={0} kind="instant"><Cut src={`${DIR}/raw/_cutout/c01.png`} w={560} h={460} tone={SEPIA} /></El>
        <El x={P[0].x - 190} y={P[0].y - 310} at={0} kind="instant" z={2}><Tape rot={-16} /></El>
        <El x={P[0].x} y={P[0].y + 210} at={0} kind="instant"><Txt s={116} c={C.gold}>136 TRIỆU</Txt></El>
        <El x={P[0].x} y={P[0].y + 340} at={T(0, 0.4)} w={880}><Txt s={44} c={C.cream} wrap>SJC NGƯỢC CHIỀU TĂNG KHI THẾ GIỚI GIẢM 1%</Txt></El>

        {/* STATION 1 (n2): G3 SPLIT-COMPARE (Thế giới vs SJC trong nước) */}
        <El x={P[1].x} y={P[1].y - 340} at={T(1, 0.1)} kind="pop"><Tag bg={C.orange}>DIỄN BIẾN TRÁI CHIỀU</Tag></El>
        <El x={P[1].x - 225} y={P[1].y + 20} at={T(1, 0.3)} kind="left" w={410}>
          <div style={{background: 'rgba(214,54,43,0.16)', border: `3px solid ${C.red}`, borderRadius: 20, padding: '38px 20px'}}>
            <Txt s={32} c={C.red}>THẾ GIỚI</Txt>
            <div style={{marginTop: 18}}><Txt s={72} c={C.cream}>3.655</Txt></div>
            <Txt s={28} c={C.mute}>USD / OUNCE</Txt>
            <div style={{marginTop: 22}}><Tag bg={C.red} s={34}>GIẢM &gt; 1%</Tag></div>
          </div>
        </El>
        <El x={P[1].x + 225} y={P[1].y + 20} at={T(1, 1.0)} kind="pop" w={410}>
          <div style={{background: 'rgba(227,179,65,0.16)', border: `3px solid ${C.gold}`, borderRadius: 20, padding: '38px 20px'}}>
            <Txt s={32} c={C.gold}>SJC TRONG NƯỚC</Txt>
            <div style={{marginTop: 18}}><Txt s={72} c={C.gold}>136 TR</Txt></div>
            <Txt s={28} c={C.mute}>ĐỒNG / LƯỢNG</Txt>
            <div style={{marginTop: 22}}><Tag bg={C.green} s={34}>NGƯỢC CHIỀU</Tag></div>
          </div>
        </El>

        {/* STATION 2 (n3): Vàng nhẫn 9999 + Cutout c02 */}
        <El x={P[2].x} y={P[2].y - 400} at={T(2, 0.1)} kind="pop"><Tag bg={C.gold}>VÀNG NHẪN TRƠN 9999</Tag></El>
        <El x={P[2].x} y={P[2].y - 90} at={T(2, 0.2)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c02.png`} w={560} h={440} tone={SEPIA} /></El>
        <El x={P[2].x} y={P[2].y + 210} at={T(2, 0.8)} kind="pop"><Txt s={96} c={C.orange}>LỆCH 4,5 TRIỆU</Txt></El>
        <El x={P[2].x} y={P[2].y + 330} at={T(2, 1.4)} w={860}><Txt s={40} c={C.cream} wrap>GIỮA CÁC THƯƠNG HIỆU TRONG CÙNG 1 NGÀY</Txt></El>

        {/* STATION 3 (n4): G2 FINANCIAL CHART (So sánh 3 thương hiệu) */}
        <El x={P[3].x} y={P[3].y - 310} at={T(3, 0.1)} kind="pop"><Tag bg={C.green}>SO SÁNH GIÁ BÁN RA (TRIỆU/LƯỢNG)</Tag></El>
        <El x={P[3].x} y={P[3].y - 110} at={T(3, 0.4)} w={820}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}><Txt s={34} c={C.cream}>VÀNG MIẾNG SJC</Txt><Txt s={40} c={C.gold}>136,0 TR</Txt></div>
          <Bar at={T(3, 0.4)} w={780} color={C.gold} />
        </El>
        <El x={P[3].x} y={P[3].y + 60} at={T(3, 1.0)} w={820}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}><Txt s={34} c={C.cream}>NHẪN BTMC / BTMH</Txt><Txt s={40} c={C.orange}>135,5 TR</Txt></div>
          <Bar at={T(3, 1.0)} w={750} color={C.orange} />
        </El>
        <El x={P[3].x} y={P[3].y + 230} at={T(3, 1.8)} w={820}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}><Txt s={34} c={C.cream}>NHẪN TRƠN PNJ</Txt><Txt s={40} c={C.green}>131,0 TR</Txt></div>
          <Bar at={T(3, 1.8)} w={540} color={C.green} />
        </El>

        {/* STATION 4 (n5): G6 ZOOM-HIGHLIGHT — Biên độ mua - bán 4 - 4,5 triệu */}
        <El x={P[4].x} y={P[4].y - 210} at={T(4, 0.1)}><Txt s={42} c={C.mute}>CHÊNH LỆCH MUA VÀO – BÁN RA</Txt></El>
        <El x={P[4].x} y={P[4].y - 20} at={T(4, 0.4)} kind="pop"><Txt s={138} c={C.red}>4 – 4,5 TR</Txt></El>
        <El x={P[4].x} y={P[4].y + 130} at={T(4, 1.1)}><Txt s={44} c={C.cream}>MỖI LƯỢNG VÀNG</Txt></El>

        {/* STATION 5 (mk): G7 COUNTERPOINT TINT — MẶT KHÁC + BW shopper cutout */}
        <El x={P[5].x} y={P[5].y - 440} at={T(5, 0.1)} kind="pop"><Tag bg={C.red} s={48}>MẶT KHÁC</Tag></El>
        <El x={P[5].x} y={P[5].y - 110} at={T(5, 0.2)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c03.png`} w={480} h={520} tone={BW} /></El>
        <El x={P[5].x + 170} y={P[5].y - 340} at={T(5, 0.3)} z={2}><Tape rot={15} /></El>
        <El x={P[5].x} y={P[5].y + 220} at={T(5, 0.8)} w={860}><Txt s={44} c={C.orange} wrap>LƯỚT SÓNG NGẮN HẠN RỦI RO LỖ NGAY</Txt></El>
        <El x={P[5].x} y={P[5].y + 340} at={T(5, 2.2)} w={860}><Txt s={36} c={C.cream} up={false} wrap>Khi giá thế giới giảm &amp; biên độ mua-bán tới 4,5 triệu</Txt></El>

        {/* STATION 6 (n6): G9 ACTION OUTRO */}
        <El x={P[6].x} y={P[6].y - 150} at={T(6, 0.1)} w={880}><Txt s={52} c={C.cream} wrap>VÀNG SJC SẼ GIẢM THEO THẾ GIỚI</Txt></El>
        <El x={P[6].x} y={P[6].y} at={T(6, 0.8)} w={880}><Txt s={52} c={C.gold} wrap>HAY TIẾP TỤC GIỮ VÙNG 136 TRIỆU?</Txt></El>
        <El x={P[6].x} y={P[6].y + 150} at={T(6, 1.8)} w={860}><Txt s={36} c={C.mute} up={false} wrap>Bình luận góc nhìn của bạn bên dưới nhé!</Txt></El>
        <El x={P[6].x} y={P[6].y + 300} at={T(6, 2.6)} kind="pop"><Tag bg={C.orange} s={38}>GÓC NHÌN ĐA CHIỀU · 08:00 &amp; 19:00</Tag></El>
      </div>

      {/* Footer credit */}
      <div style={{
        position: 'absolute', bottom: 48, left: 48, right: 48,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(239,226,196,0.45)',
      }}>
        <span>Nguồn: CafeF, PNJ, BTMC</span>
        <span>Không phải khuyến nghị đầu tư</span>
      </div>

      <Audio src={staticFile('board-music.m4a')} volume={0.14} />
      {ST.lines.map((l, i) => (
        <Sequence key={l.id} from={T(i)}>
          <Audio src={staticFile(`${DIR}/voice/${l.id}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
