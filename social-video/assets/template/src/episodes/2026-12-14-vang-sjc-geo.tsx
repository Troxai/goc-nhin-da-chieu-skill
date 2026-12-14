import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

import ST from '../../public/episodes/2026-12-14-vang-sjc-geo/voice/timing.json';

const FPS = 30;
const DIR = 'episodes/2026-12-14-vang-sjc-geo';
const LINES = ST.lines.map((l, i) => l.dur + 0.22 + (i === ST.lines.length - 1 ? 1.4 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
export const TOTAL = Math.round((START[START.length - 1] + LINES[LINES.length - 1] + 0.8) * FPS);

const C = {
  bg: '#060a12',
  gold: '#f5c451',
  orange: '#f97316',
  red: '#ef4444',
  cyan: '#38bdf8',
  white: '#f8fafc',
  mute: '#94a3b8',
};
const font = '"Noto Sans Display", "DejaVu Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (f: number, a: number, d = 16) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: easeOut});

/* ---------- Geo-Finance Visual Primitives ---------- */
const RadarPin: React.FC<{
  x: number; y: number; label: string; sub?: string; color?: string; at: number;
}> = ({x, y, label, sub, color = C.gold, at}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ramp(f, at, 14);
  const pulse = ((f - at) % 45) / 45;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * k})`, opacity: k}}>
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        width: 24 + pulse * 90, height: 24 + pulse * 90,
        borderRadius: '50%', border: `3px solid ${color}`,
        transform: 'translate(-50%, -50%)', opacity: (1 - pulse) * 0.8,
      }} />
      <div style={{
        width: 22, height: 22, borderRadius: '50%', background: color,
        boxShadow: `0 0 24px ${color}, 0 0 8px #fff`, border: '3px solid #fff',
      }} />
      <div style={{
        position: 'absolute', left: '50%', top: 28, transform: 'translateX(-50%)',
        whiteSpace: 'nowrap', background: 'rgba(6, 10, 18, 0.86)',
        border: `1.5px solid ${color}`, borderRadius: 10, padding: '8px 16px',
        backdropFilter: 'blur(8px)', textAlign: 'center',
        boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
      }}>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 26, color: C.white, letterSpacing: 1}}>{label}</div>
        {sub && <div style={{fontFamily: font, fontWeight: 700, fontSize: 22, color, marginTop: 2}}>{sub}</div>}
      </div>
    </div>
  );
};

const FlowArc: React.FC<{
  from: [number, number]; to: [number, number]; bend?: number; color?: string; at: number; dur?: number;
}> = ({from, to, bend = -140, color = C.gold, at, dur = 28}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ramp(f, at, dur);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + bend;
  const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  const len = 1400;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} fill="none" stroke={color} strokeWidth={10} strokeOpacity={0.28} strokeDasharray={len} strokeDashoffset={len * (1 - k)} filter="url(#glow)" />
      <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray="16 14" strokeDashoffset={-f * 3} opacity={k} />
    </svg>
  );
};

const HudCard: React.FC<{
  at: number; until: number; top?: number; badge?: string; big: string; sub?: string; color?: string; src?: string;
}> = ({at, until, top = 1230, badge, big, sub, color = C.gold, src}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 12);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  const op = kIn * kOut;
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top,
      transform: `translateY(${(1 - kIn) * 40}px)`, opacity: op,
      background: 'rgba(8, 13, 24, 0.86)', border: `2px solid ${color}`,
      borderRadius: 24, padding: '28px 34px',
      boxShadow: `0 24px 60px rgba(0,0,0,0.75), inset 0 0 30px rgba(255,255,255,0.04)`,
    }}>
      {badge && (
        <div style={{
          display: 'inline-block', fontFamily: font, fontWeight: 800, fontSize: 24,
          color: '#060a12', background: color, borderRadius: 8, padding: '5px 14px',
          letterSpacing: 1.5, marginBottom: 14,
        }}>{badge}</div>
      )}
      <div style={{fontFamily: font, fontWeight: 900, fontSize: 64, lineHeight: 1.12, color: C.white}}>{big}</div>
      {sub && <div style={{fontFamily: font, fontWeight: 600, fontSize: 32, lineHeight: 1.35, color: C.mute, marginTop: 12}}>{sub}</div>}
      {src && <div style={{fontFamily: font, fontStyle: 'italic', fontSize: 22, color: 'rgba(148,163,184,0.75)', marginTop: 14}}>{src}</div>}
    </div>
  );
};

const Cutout: React.FC<{
  src: string; at: number; until: number; x?: number; y?: number; w?: number;
}> = ({src, at, until, x = 540, y = 780, w = 520}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 14);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  const bob = Math.sin(f / 20) * 8;
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y - w / 2 + bob, width: w, height: w,
      opacity: kIn * kOut, transform: `scale(${0.75 + 0.25 * kIn})`,
      filter: 'drop-shadow(0 28px 36px rgba(0,0,0,0.85))',
    }}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
    </div>
  );
};

/* ---------- Main Geo-Finance Composition ---------- */
export const VangSjcGeo: React.FC = () => {
  const f = useCurrentFrame();

  // Map layer switching:
  // s01: Vietnam map -> s02..s07: World map (Washington -> London -> Vietnam) -> s08..s17: Vietnam map
  const worldAlpha = interpolate(
    f,
    [S.s02 - 10, S.s02 + 8, S.s08 - 10, S.s08 + 8],
    [0, 1, 1, 0],
    cl
  );

  // Smooth camera motion on Vietnam map
  const vnScale = interpolate(f, [0, S.s02, S.s08, S.s10, TOTAL], [1.08, 1.0, 1.02, 1.14, 1.06], cl);
  const vnDim = interpolate(f, [S.s09 - 6, S.s09 + 10], [0.22, 0.52], cl);

  // Smooth camera motion on World map (pan from US -> Europe -> Asia)
  const wScale = interpolate(f, [S.s02, S.s04, S.s06, S.s08], [1.05, 1.48, 1.32, 1.12], cl);
  const wTx = interpolate(f, [S.s02, S.s04, S.s06, S.s08], [0, 260, 20, -180], cl);
  const wTy = interpolate(f, [S.s02, S.s04, S.s06, S.s08], [0, 60, 80, -30], cl);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* 1. VIETNAM SATELLITE MAP */}
      <AbsoluteFill style={{transform: `scale(${vnScale})`, opacity: 1 - worldAlpha}}>
        <Img src={staticFile(`${DIR}/map/vietnam.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{background: `rgba(6,10,18,${vnDim})`}} />
      </AbsoluteFill>

      {/* 2. WORLD SATELLITE MAP + GLOBAL FLOW ARCS */}
      <AbsoluteFill style={{opacity: worldAlpha}}>
        <AbsoluteFill style={{transform: `translate(${wTx}px, ${wTy}px) scale(${wScale})`}}>
          <Img src={staticFile(`${DIR}/map/world.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          <AbsoluteFill style={{background: 'rgba(6,10,18,0.28)'}} />

          {/* Global Money-Flow Arcs */}
          <FlowArc from={[250, 860]} to={[530, 810]} bend={-120} color={C.cyan} at={S.s04} dur={24} />
          <FlowArc from={[530, 810]} to={[835, 965]} bend={-140} color={C.gold} at={S.s06} dur={26} />

          {/* Global City Pins */}
          <RadarPin x={250} y={860} label="WASHINGTON · FED" sub="USD 26.240 đ" color={C.cyan} at={S.s04} />
          <RadarPin x={530} y={810} label="THẾ GIỚI" sub="3.730 USD/oz ≈ 117,6 TR" color={C.gold} at={S.s02} />
          <RadarPin x={835} y={965} label="VIỆT NAM · SJC" sub="136 TRIỆU (+18,4 TR)" color={C.red} at={S.s03} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* 3. VIETNAM CITY PINS (s01 & s08-s09) */}
      {f < S.s02 && (
        <>
          <RadarPin x={420} y={440} label="HÀ NỘI" sub="SJC 136 TRIỆU" color={C.gold} at={S.s01 + 4} />
          <RadarPin x={510} y={1480} label="TP. HỒ CHÍ MINH" sub="SJC 136 TRIỆU" color={C.orange} at={S.s01 + 14} />
        </>
      )}
      {f >= S.s08 && f < S.s10 && (
        <>
          <RadarPin x={420} y={440} label="HÀ NỘI" sub="136 TRIỆU (+15,6%)" color={C.red} at={S.s08} />
          <RadarPin x={510} y={1480} label="TP. HCM" sub="SJC · DOJI · PNJ" color={C.gold} at={S.s08 + 8} />
        </>
      )}

      {/* 4. 3D CUTOUTS OVERLAY */}
      <Cutout src={`${DIR}/raw/_cutout/c01.png`} at={S.s05} until={S.s06} x={540} y={640} w={460} />
      <Cutout src={`${DIR}/raw/_cutout/c02.png`} at={S.s09} until={S.s10} x={540} y={760} w={520} />
      <Cutout src={`${DIR}/raw/_cutout/c03.png`} at={S.s10} until={S.s13} x={540} y={740} w={540} />
      <Cutout src="episodes/2026-12-14-bitcoin-9-tuan/raw/_cutout/c06.png" at={S.s14} until={S.s16} x={540} y={760} w={500} />

      {/* 5. DOCUMENTARY HUD CARDS */}
      <HudCard at={S.s01} until={S.s02} top={920} badge="14/12/2026 · VIỆT NAM" big="SJC: 136 TRIỆU" sub="Vàng miếng SJC neo cao tại Hà Nội & TP.HCM" color={C.gold} src="Nguồn: VOV, CafeF" />
      <HudCard at={S.s02} until={S.s04} top={1220} badge="SO SÁNH TOÀN CẦU" big="CHÊNH +18,4 TRIỆU" sub="Thế giới quy đổi ~117,6 triệu vs SJC 136 triệu/lượng" color={C.red} src="Nguồn: Doanh Nghiệp & Đầu Tư, VietnamNet" />
      <HudCard at={S.s04} until={S.s06} top={1220} badge="TRẠM 1 · WASHINGTON" big="USD: 26.240 ĐỒNG" sub="Tín hiệu lãi suất Fed giữ đồng USD ở vùng cao" color={C.cyan} src="Nguồn: Vietcombank, Bảo Lâm Đồng" />
      <HudCard at={S.s06} until={S.s08} top={1220} badge="TRẠM 2 · SÀN QUỐC TẾ" big="3.730 USD / OUNCE" sub="Quy đổi tương đương ~117,6 triệu đồng/lượng" color={C.gold} src="Nguồn: 24h, Doanh Nghiệp & Đầu Tư" />
      <HudCard at={S.s08} until={S.s10} top={1180} badge="TRẠM 3 · VIỆT NAM" big="ĐẮT HƠN +15,6%" sub="SJC, DOJI, PNJ đồng loạt bán ra 136 triệu/lượng" color={C.orange} src="Nguồn: CafeF, VOV" />
      <HudCard at={S.s10} until={S.s12} top={1180} badge="BIÊN ĐỘ TẠI QUẦY" big="MUA 132 · BÁN 136" sub="Chênh lệch 4 triệu/lượng — quay đầu bán lại mất ngay 4 triệu" color={C.red} src="Nguồn: Lao Động, VOV" />
      <HudCard at={S.s12} until={S.s13} top={1180} badge="THỰC TẾ TUẦN QUA" big="LỖ 5 – 7 TRIỆU" sub="Người mua vùng đỉnh đầu tuần trước nếu bán sáng 14/12" color={C.red} src="Nguồn: CafeF, MarketTimes" />
      <HudCard at={S.s13} until={S.s16} top={1180} badge="MẶT KHÁC" big="VÌ SAO VẪN NEO CAO?" sub="Nguồn cung vàng miếng hạn chế · Nhu cầu tích trữ cuối năm · Tỷ giá 26.240" color={C.cyan} />
      <HudCard at={S.s16} until={TOTAL} top={980} badge="BỨC TRANH THẬT" big="2 LỚP CHI PHÍ" sub="+18,4 triệu chênh thế giới + 4 triệu tại quầy · Theo dõi khoảng cách này & Fed" color={C.gold} />

      {/* 6. TOP BRANDING & SAFE DISCLAIMER */}
      <div style={{
        position: 'absolute', top: 72, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: 'rgba(248,250,252,0.8)'}}>
          GÓC NHÌN ĐA CHIỀU
        </div>
        <div style={{
          fontFamily: font, fontWeight: 800, fontSize: 22, color: C.gold,
          background: 'rgba(245,196,81,0.14)', border: `1px solid ${C.gold}`,
          borderRadius: 20, padding: '4px 14px',
        }}>
          GEO-FINANCE · 14/12
        </div>
      </div>

      <div style={{
        position: 'absolute', bottom: 256, left: 60, right: 60, textAlign: 'right',
        fontFamily: font, fontSize: 21, color: 'rgba(248,250,252,0.4)',
      }}>
        Thông tin tham khảo, không phải khuyến nghị đầu tư
      </div>

      {/* 7. AUDIO: MUSIC + SFX + VIENEU VOICE */}
      <Audio src={staticFile('board-music.m4a')} volume={0.14} />
      {[S.s02, S.s04, S.s06, S.s08, S.s10, S.s13, S.s16].map((at, idx) => (
        <Sequence key={`sfx-${idx}`} from={at} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${idx % 2 === 0 ? 'whoosh' : 'coin'}.wav`)} volume={0.32} />
        </Sequence>
      ))}
      {ST.lines.map((l, i) => (
        <Sequence key={l.id} from={Math.round(START[i] * FPS)}>
          <Audio src={staticFile(`${DIR}/voice/${l.id}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
