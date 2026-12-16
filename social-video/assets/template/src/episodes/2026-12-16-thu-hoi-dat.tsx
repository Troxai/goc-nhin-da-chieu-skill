import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import ST from '../../public/episodes/2026-12-16-thu-hoi-dat/voice/timing.json';

/* =========================================================================
   THU HỒI ĐẤT 2026 — Original "tấm bảng vô tận" (infinite board) template
   One dark textured board. Every fact is a station with a large sepia/BW
   cutout illustration, dotted threads, and smooth spline camera travel.
   ========================================================================= */

export const FPS = 30;
const DIR = 'episodes/2026-12-16-thu-hoi-dat';
export const LINES = ST.lines.map((l) => l.dur + 0.25);
export const VOICE = ST.lines.map((l) => l.id);
const NL = LINES.length;
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
export const OUTRO = 1.8;
export const TOTAL = Math.round((START[NL - 1] + LINES[NL - 1] + OUTRO) * FPS);
const F = (s: number) => Math.round(s * FPS);
const T = (line: number, s = 0) => F(START[line] + s);

/* ---------- design tokens (original FptBoard palette) ---------- */
const C = {bg: '#121110', cream: '#efe2c4', red: '#d6362b', orange: '#f28a1e', green: '#48d597', mute: '#a59c8a', line: 'rgba(239,226,196,.55)'};
const font = 'Inter, "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const SEPIA = 'grayscale(1) sepia(.55) contrast(1.15) brightness(.95)';
const BW = 'grayscale(1) contrast(1.2) brightness(.98)';

/* ---------- 10 stations (world coordinates) ---------- */
const P = [
  {x: 0, y: 0}, {x: -150, y: 1900}, {x: 240, y: 3800}, {x: -200, y: 5700}, {x: 200, y: 7600},
  {x: -160, y: 9500}, {x: 200, y: 11400}, {x: -150, y: 13300}, {x: 150, y: 15200}, {x: 0, y: 17100},
];

/* ---------- camera: monotone spline through keys, zoom in log space ---------- */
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

/* ---------- primitives ---------- */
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
const Dots: React.FC<{d: string; at: number; dur?: number; color?: string; w?: number}> = ({d, at, dur = 16, color = C.line, w = 5}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, dur, (t) => t);
  if (p <= 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={1} height={1}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray="10 14" strokeLinecap="round" opacity={p} />
    </svg>
  );
};
const Count: React.FC<{to: number; at: number; dur?: number}> = ({to, at, dur = 20}) => {
  const f = useCurrentFrame();
  return <>{Math.round(to * ramp(f, at, dur))}</>;
};
const Cut: React.FC<{src: string; w: number; h: number; tone?: string; fill?: number; fillColor?: string}> = ({src, w, h, tone = SEPIA, fill = 0, fillColor = C.red}) => (
  <div style={{position: 'relative', width: w, height: h}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', filter: tone}} />
    {fill > 0 && <div style={{position: 'absolute', inset: 0, background: fillColor, opacity: 0.78, mixBlendMode: 'hard-light',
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

/* ---------- board texture (parallax, screen space) ---------- */
const TINT = ['#1d1b19', '#1e1c18', '#2a2118', '#1c1a17', '#10291d', '#2a2118', '#3b1715', '#1e1b17', '#2e0f0f', '#13261d'];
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

export const ThuHoiDatBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const fill75 = 0.75 * ramp(f, T(6, 0.8), 26);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Board cam={cam} />

      {/* WORLD CAMERA */}
      <div style={{
        position: 'absolute', left: 540, top: 960,
        transform: `scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
        transformOrigin: '0 0',
      }}>
        {/* Dotted threads connecting all 10 stations */}
        {P.slice(0, -1).map((a, i) => {
          const b = P[i + 1];
          const midY = (a.y + b.y) / 2;
          return <Dots key={i} d={`M ${a.x} ${a.y + 420} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y - 420}`} at={T(i + 1) - 14} dur={20} />;
        })}

        {/* STATION 0 (n1): Hook + Apartment cutout */}
        <El x={P[0].x} y={P[0].y - 440} at={T(0, 0.1)} kind="pop"><Tag bg={C.red}>LUẬT ĐẤT ĐAI SỬA ĐỔI</Tag></El>
        <El x={P[0].x} y={P[0].y - 100} at={T(0, 0.2)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c01.png`} w={520} h={540} tone={SEPIA} /></El>
        <El x={P[0].x - 190} y={P[0].y - 340} at={T(0, 0.3)} z={2}><Tape rot={-18} /></El>
        <El x={P[0].x} y={P[0].y + 240} at={T(0, 0.6)} w={900}><Txt s={60} c={C.cream} wrap>NHÀ Ở CHO THUÊ &amp; LOGISTICS &gt; 50 HA</Txt></El>
        <El x={P[0].x} y={P[0].y + 390} at={T(0, 1.6)} w={860}><Txt s={44} c={C.orange} it wrap>Sắp thuộc diện Nhà nước thu hồi đất?</Txt></El>

        {/* STATION 1 (n2): 32 giữ nguyên + 3 bổ sung + Law book cutout */}
        <El x={P[1].x} y={P[1].y - 400} at={T(1, 0.2)}><Tag bg={C.orange}>DỰ THẢO TRÌNH QUỐC HỘI</Tag></El>
        <El x={P[1].x} y={P[1].y - 140} at={T(1, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c02.png`} w={540} h={420} tone={SEPIA} /></El>
        <El x={P[1].x - 220} y={P[1].y + 220} at={T(1, 0.8)} kind="pop">
          <Txt s={128} c={C.cream}><Count to={32} at={T(1, 0.8)} /></Txt>
          <Txt s={30} c={C.mute}>GIỮ NGUYÊN</Txt>
        </El>
        <El x={P[1].x + 20} y={P[1].y + 200} at={T(1, 1.3)} kind="pop"><Txt s={88} c={C.orange}>+</Txt></El>
        <El x={P[1].x + 240} y={P[1].y + 220} at={T(1, 1.6)} kind="pop">
          <Txt s={128} c={C.red}><Count to={3} at={T(1, 1.6)} /></Txt>
          <Txt s={30} c={C.red}>BỔ SUNG MỚI</Txt>
        </El>

        {/* STATION 2 (n3): Trường hợp 1 — Điều ước quốc tế + Globe cutout */}
        <El x={P[2].x} y={P[2].y - 410} at={T(2, 0.2)} kind="pop"><Tag bg={C.red}>TRƯỜNG HỢP 01</Tag></El>
        <El x={P[2].x} y={P[2].y - 90} at={T(2, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c03.png`} w={560} h={500} tone={SEPIA} /></El>
        <El x={P[2].x} y={P[2].y + 230} at={T(2, 0.7)} w={860}><Txt s={62} c={C.cream} wrap>ĐIỀU ƯỚC QUỐC TẾ</Txt></El>
        <El x={P[2].x} y={P[2].y + 340} at={T(2, 1.3)} w={820}><Txt s={34} c={C.mute} up={false} wrap>Mà Việt Nam là thành viên có yêu cầu phải thu hồi đất</Txt></El>

        {/* STATION 3 (n4): Trường hợp 2 — Nhà ở công vụ, cho thuê, chính sách + Public housing cutout */}
        <El x={P[3].x} y={P[3].y - 420} at={T(3, 0.2)} kind="pop"><Tag bg={C.orange}>TRƯỜNG HỢP 02</Tag></El>
        <El x={P[3].x} y={P[3].y - 120} at={T(3, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c06.png`} w={640} h={460} tone={SEPIA} /></El>
        <El x={P[3].x} y={P[3].y + 180} at={T(3, 0.6)} w={880}><Txt s={52} c={C.cream} wrap>NHÀ Ở CÔNG VỤ</Txt></El>
        <El x={P[3].x} y={P[3].y + 270} at={T(3, 1.1)} w={880}><Txt s={52} c={C.orange} wrap>NHÀ Ở CHO THUÊ · CHÍNH SÁCH</Txt></El>

        {/* STATION 4 (n5): Trường hợp 3 — Trung tâm Logistics > 50 ha + Crane cutout */}
        <El x={P[4].x} y={P[4].y - 420} at={T(4, 0.2)} kind="pop"><Tag bg={C.green}>TRƯỜNG HỢP 03</Tag></El>
        <El x={P[4].x} y={P[4].y - 100} at={T(4, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c04.png`} w={680} h={500} tone={SEPIA} /></El>
        <El x={P[4].x} y={P[4].y + 210} at={T(4, 0.7)} w={880}><Txt s={54} c={C.cream} wrap>TRUNG TÂM LOGISTICS</Txt></El>
        <El x={P[4].x} y={P[4].y + 330} at={T(4, 1.2)} kind="pop"><Txt s={116} c={C.green}>&gt; <Count to={50} at={T(4, 1.2)} /> HA</Txt></El>

        {/* STATION 5 (n6): Luật hóa 3 trường hợp từ Nghị quyết 254 */}
        <El x={P[5].x} y={P[5].y - 240} at={T(5, 0.2)} kind="pop"><Tag bg={C.orange}>NGHỊ QUYẾT 254</Tag></El>
        <El x={P[5].x} y={P[5].y - 40} at={T(5, 0.6)} w={880}><Txt s={64} c={C.cream} wrap>LUẬT HÓA 3 CƠ CHẾ</Txt></El>
        <El x={P[5].x} y={P[5].y + 130} at={T(5, 1.4)} kind="pop"><Txt s={108} c={C.orange}>MỐC 75%</Txt></El>

        {/* STATION 6 (n7): Mốc >75% + Handshake BW cutout with rising 75% red fill */}
        <El x={P[6].x} y={P[6].y - 420} at={T(6, 0.2)}><Txt s={38} c={C.mute}>CHỦ ĐẦU TƯ THỎA THUẬN ĐƯỢC</Txt></El>
        <El x={P[6].x} y={P[6].y - 120} at={T(6, 0.3)} kind="pop">
          <Cut src={`${DIR}/raw/_cutout/c05.png`} w={560} h={480} tone={BW} fill={fill75} fillColor={C.red} />
        </El>
        <El x={P[6].x} y={P[6].y + 180} at={T(6, 0.8)} w={760}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}><Txt s={30} c={C.cream}>DIỆN TÍCH &amp; SỐ NGƯỜI</Txt><Txt s={38} c={C.red}>&gt; 75%</Txt></div>
          <Bar at={T(6, 0.8)} w={570} color={C.red} />
        </El>
        <El x={P[6].x} y={P[6].y + 320} at={T(6, 2.4)} w={860}><Txt s={36} c={C.cream} up={false} wrap>→ HĐND cấp tỉnh xem xét thu hồi phần còn lại</Txt></El>

        {/* STATION 7 (n8): Quốc phòng - An ninh + Tow truck cutout */}
        <El x={P[7].x} y={P[7].y - 400} at={T(7, 0.2)} kind="pop"><Tag bg={C.mute}>QUỐC PHÒNG · AN NINH</Tag></El>
        <El x={P[7].x} y={P[7].y - 120} at={T(7, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c07.png`} w={680} h={420} tone={SEPIA} /></El>
        <El x={P[7].x} y={P[7].y + 160} at={T(7, 0.7)} w={860}><Txt s={52} c={C.cream} wrap>BÃI TẠM GIỮ PHƯƠNG TIỆN</Txt></El>
        <El x={P[7].x} y={P[7].y + 280} at={T(7, 1.5)} w={860}><Txt s={42} c={C.orange} wrap>TRUNG TÂM SÁT HẠCH LÁI XE · NHÀ KHÁCH</Txt></El>

        {/* STATION 8 (mk): MẶT KHÁC + Justice scale & Vietnamese house cutout */}
        <El x={P[8].x} y={P[8].y - 450} at={T(8, 0.2)} kind="pop"><Tag bg={C.red} s={48}>MẶT KHÁC</Tag></El>
        <El x={P[8].x} y={P[8].y - 170} at={T(8, 0.3)} kind="pop"><Cut src={`${DIR}/raw/_cutout/c08.png`} w={500} h={440} tone={SEPIA} /></El>
        <El x={P[8].x + 170} y={P[8].y - 360} at={T(8, 0.4)} z={2}><Tape rot={15} /></El>
        <El x={P[8].x} y={P[8].y + 120} at={T(8, 1.2)} w={860}><Txt s={38} c={C.cream} up={false} wrap>• Lượng hóa rõ tiêu chí lợi ích công cộng</Txt></El>
        <El x={P[8].x} y={P[8].y + 230} at={T(8, 3.4)} w={860}><Txt s={38} c={C.orange} up={false} wrap>• Hạn chế tối đa thu hồi đất ở chỉ để đấu giá</Txt></El>
        <El x={P[8].x} y={P[8].y + 340} at={T(8, 6.0)} w={860}><Txt s={38} c={C.red} up={false} wrap>• Tránh thu hồi đất 2 lần cho cùng 1 dự án</Txt></El>

        {/* STATION 9 (n9): Closing question + Channel sign-off */}
        <El x={P[9].x} y={P[9].y - 140} at={T(9, 0.2)} w={880}><Txt s={54} c={C.cream} wrap>MỞ RỘNG ĐỂ GỠ ĐIỂM NGHẼN</Txt></El>
        <El x={P[9].x} y={P[9].y} at={T(9, 1.0)}><Txt s={44} c={C.orange} it>HAY</Txt></El>
        <El x={P[9].x} y={P[9].y + 130} at={T(9, 1.6)} w={880}><Txt s={54} c={C.green} wrap>SIẾT CHẶT ĐỂ BẢO VỆ DÂN?</Txt></El>
        <El x={P[9].x} y={P[9].y + 320} at={T(9, 3.8)} kind="pop"><Tag bg={C.orange} s={40}>GÓC NHÌN ĐA CHIỀU</Tag></El>
      </div>

      {/* Footer credit */}
      <div style={{
        position: 'absolute', bottom: 48, left: 48, right: 48,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(239,226,196,0.45)',
      }}>
        <span>Nguồn: VnExpress, VietnamBiz</span>
        <span>Không phải khuyến nghị đầu tư</span>
      </div>

      {/* Sound: original board-music + voice */}
      <Audio src={staticFile('board-music.m4a')} volume={0.14} />
      {ST.lines.map((l, i) => (
        <Sequence key={l.id} from={T(i)}>
          <Audio src={staticFile(`${DIR}/voice/${l.id}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
