import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-18-chung-cu-ha-noi/voice/timing.json';

/* =========================================================================
   CHUNG CƯ HÀ NỘI 18/12/2026 — Original "tấm bảng vô tận" (infinite board)
   Clean dark textured board, smooth spline camera, sepia/BW cutouts, no dots.
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-18-chung-cu-ha-noi';
export const LINES = ST.lines.map((l) => l.dur + 0.25);
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.8;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);

const C = {bg: '#121110', cream: '#efe2c4', red: '#d6362b', orange: '#f28a1e', green: '#48d597', mute: '#a59c8a'};
const font = 'Inter, "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const SEPIA = 'grayscale(1) sepia(.55) contrast(1.15) brightness(.95)';
const BW = 'grayscale(1) contrast(1.2) brightness(.98)';

const P = [
  {x: 0, y: 0}, {x: -150, y: 1900}, {x: 240, y: 3800}, {x: -200, y: 5700}, {x: 200, y: 7600},
  {x: -160, y: 9500}, {x: 200, y: 11400}, {x: -150, y: 13300}, {x: 150, y: 15200}, {x: 0, y: 17100},
];

type Key = {f: number; x: number; y: number; z: number};
const KEYS: Key[] = (() => {
  const k: Key[] = [{f: 0, x: P[0].x, y: P[0].y + 80, z: 0.9}];
  for (let i = 0; i < NL; i++) {
    const s = T(i), e = T(i) + F(LINES[i]);
    if (i > 0) k.push({f: s + 4, x: P[i].x, y: P[i].y, z: 1.0});
    if (i === 9) {
      k.push({f: T(9, 4.2), x: P[9].x, y: P[9].y + 30, z: 1.06});
      k.push({f: TOTAL, x: P[9].x, y: P[9].y + 110, z: 1.0});
      break;
    }
    k.push({f: e - 12, x: P[i].x + (i % 2 ? -18 : 18), y: P[i].y + 28, z: 1.06});
  }
  return k;
})();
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

const El: React.FC<{x: number; y: number; at: number; w?: number; h?: number; kind?: 'pop' | 'up' | 'left' | 'fade'; rot?: number; children: React.ReactNode; z?: number}> = ({x, y, at, w, h, kind = 'up', rot = 0, children, z = 1}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 9, kind === 'pop' ? back : out3);
  if (f < at) return null;
  const tr = kind === 'pop' ? `scale(${0.6 + 0.4 * p})` : kind === 'up' ? `translateY(${(1 - p) * 60}px)` : kind === 'left' ? `translateX(${(1 - p) * -80}px)` : '';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, opacity: Math.min(1, p * 1.4),
      transform: `translate(-50%,-50%) rotate(${rot}deg) ${tr}`, transformOrigin: 'center'}}>{children}</div>
  );
};
const Txt: React.FC<{s: number; c?: string; w?: number; it?: boolean; ls?: number; children: React.ReactNode; up?: boolean; lh?: number; wrap?: boolean}> = ({s, c = C.cream, w = 900, it, ls = -1, children, up = true, lh = 1.05, wrap = false}) => (
  <div style={{fontFamily: font, fontSize: s, fontWeight: w, color: c, fontStyle: it ? 'italic' : 'normal', letterSpacing: ls, lineHeight: lh,
    textTransform: up ? 'uppercase' : 'none', whiteSpace: wrap ? 'normal' : 'nowrap', textAlign: 'center', textShadow: '0 6px 24px rgba(0,0,0,.45)'}}>{children}</div>
);
const Count: React.FC<{to: number; at: number; dur?: number}> = ({to, at, dur = 20}) => {
  const f = useCurrentFrame();
  return <>{Math.round(to * ramp(f, at, dur))}</>;
};
const Cut: React.FC<{src: string; w: number; h: number; tone?: string; fill?: number; fillColor?: string}> = ({src, w, h, tone = SEPIA, fill = 0, fillColor = C.red}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', filter: tone}} />
    {fill > 0 && <div style={{position: 'absolute', inset: 0, background: fillColor, opacity: 0.72, mixBlendMode: 'hard-light',
      WebkitMaskImage: `url(${staticFile(src)})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'bottom',
      clipPath: `inset(${(1 - fill) * 100}% 0 0 0)`}} />}
  </div>
);
const Tape: React.FC<{rot?: number}> = ({rot = -12}) => (
  <div style={{width: 150, height: 38, background: 'rgba(239,226,196,.32)', transform: `rotate(${rot}deg)`, boxShadow: '0 2px 8px rgba(0,0,0,.35)'}} />
);
const Tag: React.FC<{children: React.ReactNode; bg?: string; s?: number}> = ({children, bg = C.red, s = 42}) => (
  <div style={{display: 'inline-block', background: bg, padding: '8px 22px', fontFamily: font, fontWeight: 900, fontSize: s, color: '#fff', fontStyle: 'italic', whiteSpace: 'nowrap'}}>{children}</div>
);
const Bar: React.FC<{at: number; w: number; h?: number; color: string}> = ({at, w, h = 36, color}) => {
  const f = useCurrentFrame();
  return <div style={{width: w * ramp(f, at, 18), height: h, background: color, borderRadius: 4}} />;
};

const TINT = ['#1d1b19', '#1e1c18', '#3b1715', '#2a2118', '#1c1a17', '#2e0f0f', '#10291d', '#1e1b17', '#2a2118', '#13261d'];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tintAt = (f: number) => {
  let i = 0; while (i < NL - 1 && f >= T(i + 1)) i++;
  const k = i > 0 ? ramp(f, T(i) - 6, 24, (t) => t) : 1;
  const a = hex(TINT[Math.max(0, i - 1)]), b = hex(TINT[i]);
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
  return {mid: `rgb(${c})`, edge: `rgb(${c.map((v) => Math.round(v * 0.55))})`};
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

export const ChungCuHaNoiBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const fill80 = 0.8 * ramp(f, T(3, 0.5), 24);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Board cam={cam} />

      <div style={{
        position: 'absolute', left: 540, top: 960,
        transform: `scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
        transformOrigin: '0 0',
      }}>
        {/* STATION 0 (n1): Hook — >80% chung cư Hà Nội giảm giá */}
        <El x={P[0].x} y={P[0].y - 450} at={T(0, 0.1)} kind="pop"><Tag bg={C.red}>THỊ TRƯỜNG HÀ NỘI · 18/12</Tag></El>
        <El x={P[0].x} y={P[0].y - 100} at={T(0, 0.2)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c01.png`} w={540} h={540} tone={SEPIA} /></El>
        <El x={P[0].x - 190} y={P[0].y - 340} at={T(0, 0.3)} z={2}><Tape rot={-16} /></El>
        <El x={P[0].x} y={P[0].y + 230} at={T(0, 0.5)} kind="pop"><Txt s={118} c={C.red}>HƠN <Count to={80} at={T(0, 0.5)} />%</Txt></El>
        <El x={P[0].x} y={P[0].y + 370} at={T(0, 1.4)} w={880}><Txt s={44} c={C.cream} wrap>CHUNG CƯ HÀ NỘI GIẢM GIÁ RAO BÁN</Txt></El>

        {/* STATION 1 (n2): Báo cáo CBRE Q3/2026 */}
        <El x={P[1].x} y={P[1].y - 360} at={T(1, 0.2)} kind="pop"><Tag bg={C.orange}>BÁO CÁO CBRE QUÝ III/2026</Tag></El>
        <El x={P[1].x} y={P[1].y - 70} at={T(1, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c02.png`} w={520} h={460} tone={SEPIA} /></El>
        <El x={P[1].x} y={P[1].y + 240} at={T(1, 0.9)} w={860}><Txt s={54} c={C.cream} wrap>CĂN HỘ THỨ CẤP HẠ NHIỆT RÕ RỆT</Txt></El>

        {/* STATION 2 (n3): 60 triệu/m2, giảm 8% */}
        <El x={P[2].x} y={P[2].y - 260} at={T(2, 0.2)}><Txt s={40} c={C.mute}>GIÁ CHÀO BÁN BÌNH QUÂN</Txt></El>
        <El x={P[2].x} y={P[2].y - 80} at={T(2, 0.5)} kind="pop"><Txt s={148} c={C.cream}><Count to={60} at={T(2, 0.5)} /> TRIỆU</Txt></El>
        <El x={P[2].x} y={P[2].y + 50} at={T(2, 0.9)}><Txt s={42} c={C.mute}>ĐỒNG / M²</Txt></El>
        <El x={P[2].x} y={P[2].y + 210} at={T(2, 1.5)} kind="pop"><Tag bg={C.red} s={54}>GIẢM 8% SO VỚI CÙNG KỲ</Tag></El>

        {/* STATION 3 (n4): Vùng ven giảm rộng — Bản đồ Hà Nội tô đỏ 80% */}
        <El x={P[3].x} y={P[3].y - 430} at={T(3, 0.2)} kind="pop"><Tag bg={C.red}>VÙNG VEN GIẢM DIỆN RỘNG</Tag></El>
        <El x={P[3].x} y={P[3].y - 100} at={T(3, 0.3)} kind="pop">
          <Cut src={`${DIR}/raw/_cutout/c03.png`} w={540} h={500} tone={SEPIA} fill={fill80} fillColor={C.red} />
        </El>
        <El x={P[3].x} y={P[3].y + 230} at={T(3, 1.0)} w={880}><Txt s={46} c={C.orange} wrap>ĐÔNG ANH · GIA LÂM · BẮC &amp; NAM TỪ LIÊM</Txt></El>

        {/* STATION 4 (n5): 4 quận trung tâm cũ 25–39% */}
        <El x={P[4].x} y={P[4].y - 260} at={T(4, 0.2)} kind="pop"><Tag bg={C.orange}>4 QUẬN TRUNG TÂM CŨ</Tag></El>
        <El x={P[4].x} y={P[4].y - 120} at={T(4, 0.5)} w={860}><Txt s={38} c={C.mute} wrap>HOÀN KIẾM · BA ĐÌNH · ĐỐNG ĐA · TÂY HỒ</Txt></El>
        <El x={P[4].x} y={P[4].y + 40} at={T(4, 1.0)} kind="pop"><Txt s={132} c={C.green}>25 – 39%</Txt></El>
        <El x={P[4].x} y={P[4].y + 190} at={T(4, 1.6)} w={840}><Txt s={42} c={C.cream} wrap>DỰ ÁN GIỮ HOẶC TĂNG GIÁ</Txt></El>

        {/* STATION 5 (n6): Tăng quá nóng 2024–2025 */}
        <El x={P[5].x} y={P[5].y - 220} at={T(5, 0.2)} kind="pop"><Tag bg={C.red}>NGUYÊN NHÂN</Tag></El>
        <El x={P[5].x} y={P[5].y - 40} at={T(5, 0.6)} kind="pop"><Txt s={108} c={C.orange}>2024 – 2025</Txt></El>
        <El x={P[5].x} y={P[5].y + 130} at={T(5, 1.3)} w={860}><Txt s={48} c={C.cream} wrap>TĂNG QUÁ NÓNG DO DÒNG TIỀN ĐẦU CƠ</Txt></El>

        {/* STATION 6 (n7): Nguồn cung mới bung ra — Crane cutout */}
        <El x={P[6].x} y={P[6].y - 420} at={T(6, 0.2)} kind="pop"><Tag bg={C.green}>NGUỒN CUNG MỚI BUNG RA</Tag></El>
        <El x={P[6].x} y={P[6].y - 90} at={T(6, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c04.png`} w={560} h={520} tone={SEPIA} /></El>
        <El x={P[6].x} y={P[6].y + 250} at={T(6, 1.0)} w={860}><Txt s={46} c={C.cream} wrap>ÁP LỰC CHỐT LỜI → HẠ GIÁ RAO BÁN</Txt></El>

        {/* STATION 7 (n8): Nghịch lý — Giá giảm nhưng thanh khoản chậm */}
        <El x={P[7].x} y={P[7].y - 420} at={T(7, 0.2)} kind="pop"><Tag bg={C.orange}>NGHỊCH LÝ THỊ TRƯỜNG</Tag></El>
        <El x={P[7].x} y={P[7].y - 100} at={T(7, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c05.png`} w={540} h={520} tone={BW} /></El>
        <El x={P[7].x} y={P[7].y + 240} at={T(7, 0.8)} w={860}><Txt s={50} c={C.cream} wrap>GIÁ GIẢM NHƯNG THANH KHOẢN CHƯA BỨT PHÁ</Txt></El>

        {/* STATION 8 (mk): MẶT KHÁC — 60 triệu/m2 vẫn vượt khả năng chi trả */}
        <El x={P[8].x} y={P[8].y - 440} at={T(8, 0.2)} kind="pop"><Tag bg={C.red} s={48}>MẶT KHÁC</Tag></El>
        <El x={P[8].x} y={P[8].y - 150} at={T(8, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c06.png`} w={560} h={420} tone={SEPIA} /></El>
        <El x={P[8].x + 170} y={P[8].y - 340} at={T(8, 0.4)} z={2}><Tape rot={14} /></El>
        <El x={P[8].x} y={P[8].y + 130} at={T(8, 1.2)} w={860}><Txt s={44} c={C.orange} wrap>60 TRIỆU/M² VẪN VƯỢT TẦM THU NHẬP</Txt></El>
        <El x={P[8].x} y={P[8].y + 270} at={T(8, 3.6)} w={860}><Txt s={38} c={C.cream} up={false} wrap>Người mua ở thực vẫn đứng ngoài chờ giảm thêm</Txt></El>

        {/* STATION 9 (n9): Closing question + CTA */}
        <El x={P[9].x} y={P[9].y - 160} at={T(9, 0.2)} w={880}><Txt s={52} c={C.cream} wrap>NĂM 2027 CHUNG CƯ HÀ NỘI</Txt></El>
        <El x={P[9].x} y={P[9].y - 10} at={T(9, 0.9)} w={880}><Txt s={52} c={C.red} wrap>CÒN GIẢM TIẾP HAY ĐÃ CÂN BẰNG?</Txt></El>
        <El x={P[9].x} y={P[9].y + 150} at={T(9, 2.2)} w={860}><Txt s={36} c={C.mute} up={false} wrap>Bình luận bên dưới nhé!</Txt></El>
        <El x={P[9].x} y={P[9].y + 300} at={T(9, 3.2)} kind="pop"><Tag bg={C.orange} s={38}>GÓC NHÌN ĐA CHIỀU · 08:00 &amp; 19:00</Tag></El>
      </div>

      {/* Footer credit */}
      <div style={{
        position: 'absolute', bottom: 48, left: 48, right: 48,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(239,226,196,0.45)',
      }}>
        <span>Nguồn: VnExpress, CafeF, CBRE</span>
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
