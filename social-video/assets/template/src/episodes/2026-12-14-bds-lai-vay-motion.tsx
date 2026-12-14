import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import ST from '../../public/episodes/2026-12-14-bds-lai-vay/voice/timing.json';

const FPS = 30;
const DIR = 'episodes/2026-12-14-bds-lai-vay';
const LINES = ST.lines.map((l, i) => l.dur + 0.18 + (i === ST.lines.length - 1 ? 1.4 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
export const TOTAL = Math.round((START[START.length - 1] + LINES[LINES.length - 1] + 0.8) * FPS);

const C = {
  bg: '#080b10',
  white: '#f8fafc',
  mute: '#94a3b8',
  amber: '#f5b041',
  red: '#ef4444',
  teal: '#14b8a6',
  ink: '#0f172a',
};
const font = '"Noto Sans Display", "DejaVu Sans", sans-serif';
const mono = '"DejaVu Sans Mono", monospace';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: easeOut});

/* ---------- Continuous Real Esri Satellite World ---------- */
const SatelliteWorld: React.FC = () => {
  const f = useCurrentFrame();
  const midOp = interpolate(f, [S.s02 - 12, S.s02 + 12], [0, 1], cl);
  const closeOp = interpolate(f, [S.s07 - 14, S.s07 + 14], [0, 1], cl);
  const wideScale = interpolate(f, [0, S.s02 + 12], [1.02, 1.45], cl);
  const midScale = interpolate(f, [S.s02 - 12, S.s07 + 14], [1.0, 1.38], cl);
  const closeScale = interpolate(f, [S.s07 - 14, TOTAL], [1.0, 1.24], cl);
  const dim = interpolate(f, [0, S.s02, S.s04, S.s10], [0.58, 0.36, 0.72, 0.64], cl);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${wideScale})`, filter: 'saturate(0.75) contrast(1.1)'}}>
        <Img src={staticFile(`${DIR}/map/wide.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: midOp, transform: `scale(${midScale})`, filter: 'saturate(0.75) contrast(1.1)'}}>
        <Img src={staticFile(`${DIR}/map/mid.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: closeOp, transform: `scale(${closeScale})`, filter: 'saturate(0.72) contrast(1.1)'}}>
        <Img src={staticFile(`${DIR}/map/close.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(8, 11, 16, ${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 30%, rgba(4,6,10,0.78) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ---------- Whip-Pan Scene Wrapper ---------- */
const MotionScene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  if (f < from - 10 || f > to + 10) return null;
  const inK = ramp(f, from - 6, 14);
  const outK = ramp(f, to - 6, 12);
  const tx = (1 - inK) * 180 - outK * 180;
  const sc = 0.94 + 0.06 * inK - 0.06 * outK;
  const op = inK * (1 - outK);
  const blur = (1 - inK) * 10 + outK * 10;
  return (
    <AbsoluteFill style={{
      transform: `translateX(${tx}px) scale(${sc})`,
      opacity: op,
      filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
    }}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- SCENE 1: Kinetic "3,99%" Slashed Open (s01) ---------- */
const Scene1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - S.s01, fps, config: {damping: 12, stiffness: 120}});
  const slash = ramp(f, S.s01 + 48, 12);
  const stamp = spring({frame: f - (S.s01 + 56), fps, config: {damping: 10, stiffness: 160}});
  const qPop = ramp(f, S.s01 + 88, 12);

  return (
    <MotionScene from={S.s01} to={S.s02}>
      <div style={{position: 'absolute', top: 440, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontFamily: mono, fontSize: 28, color: C.teal, letterSpacing: 3, marginBottom: 16}}>
          QUẢNG CÁO VAY MUA NHÀ · 12/2026
        </div>
        <div style={{position: 'relative', display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop})`}}>
          <div style={{fontFamily: mono, fontWeight: 900, fontSize: 190, color: C.white, lineHeight: 1}}>
            3,99%
          </div>
          {/* Animated red diagonal slash */}
          <svg width="700" height="220" style={{position: 'absolute', left: -40, top: -10, overflow: 'visible'}}>
            <line
              x1="20" y1="190" x2={20 + 640 * slash} y2={190 - 170 * slash}
              stroke={C.red} strokeWidth={18} strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Impact Stamp */}
        {f >= S.s01 + 56 && (
          <div style={{
            marginTop: 28, display: 'inline-block',
            border: `5px solid ${C.red}`, color: C.red,
            fontFamily: font, fontWeight: 900, fontSize: 44, letterSpacing: 3,
            padding: '10px 28px', borderRadius: 8,
            transform: `rotate(-4deg) scale(${0.5 + 0.5 * stamp})`,
            background: 'rgba(239,68,68,0.12)',
          }}>
            CHỈ LÀ ƯU ĐÃI NGẮN HẠN
          </div>
        )}

        {/* Question kinetic reveal */}
        <div style={{
          marginTop: 70, opacity: qPop, transform: `translateY(${(1 - qPop) * 30}px)`,
          fontFamily: font, fontWeight: 900, fontSize: 52, color: C.amber, lineHeight: 1.25,
        }}>
          VÌ SAO SỨC MUA CĂN HỘ<br />TP.HCM VẪN YẾU?
        </div>
      </div>
    </MotionScene>
  );
};

/* ---------- SCENE 2: Live Architectural Blueprint Drawing on Real Map (s02-s03) ---------- */
const Scene2Blueprint: React.FC = () => {
  const f = useCurrentFrame();
  const draw = ramp(f, S.s02 + 8, 32);
  const priceVal = Math.round(interpolate(f, [S.s02 + 24, S.s02 + 64], [0, 69], cl));
  const totalVal = interpolate(f, [S.s03, S.s03 + 30], [0, 4.8], cl);
  const secOp = ramp(f, S.s03 + 48, 14);
  const pulse = ((f - S.s02) % 40) / 40;

  return (
    <MotionScene from={S.s02} to={S.s04}>
      {/* Radar circle on real TP.HCM satellite */}
      <div style={{position: 'absolute', left: 540, top: 680, transform: 'translate(-50%, -50%)'}}>
        <div style={{
          position: 'absolute', left: '50%', top: '50%',
          width: 120 + pulse * 240, height: 120 + pulse * 240,
          borderRadius: '50%', border: `2px solid ${C.amber}`,
          transform: 'translate(-50%, -50%)', opacity: (1 - pulse) * 0.7,
        }} />
        {/* Animated SVG 70m² Floorplan */}
        <svg width="420" height="300" style={{overflow: 'visible'}}>
          <rect
            x="10" y="10" width="400" height="280" rx="6"
            fill="rgba(245,176,65,0.14)" stroke={C.amber} strokeWidth="5"
            strokeDasharray="1360" strokeDashoffset={1360 * (1 - draw)}
          />
          <line x1="210" y1="10" x2="210" y2={10 + 180 * draw} stroke={C.amber} strokeWidth="3" strokeDasharray="8 6" />
          <line x1="10" y1="190" x2={10 + 400 * draw} y2="190" stroke={C.amber} strokeWidth="3" strokeDasharray="8 6" />
          <text x="210" y="115" textAnchor="middle" fill={C.white} fontFamily={mono} fontWeight="900" fontSize="54" opacity={draw}>
            70 m²
          </text>
          <text x="210" y="250" textAnchor="middle" fill={C.amber} fontFamily={font} fontWeight="800" fontSize="28" opacity={draw}>
            CĂN HỘ SƠ CẤP TP.HCM
          </text>
        </svg>
      </div>

      {/* Live Kinetic Numbers */}
      <div style={{position: 'absolute', top: 980, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontFamily: mono, fontWeight: 900, fontSize: 112, color: C.amber, lineHeight: 1}}>
          {priceVal} TRIỆU<span style={{fontSize: 54}}>/m²</span>
        </div>
        {f >= S.s03 && (
          <div style={{marginTop: 24, fontFamily: font, fontWeight: 900, fontSize: 64, color: C.white}}>
            ≈ {totalVal.toFixed(1).replace('.', ',')} TỶ ĐỒNG
          </div>
        )}
        <div style={{
          marginTop: 34, opacity: secOp, transform: `translateY(${(1 - secOp) * 20}px)`,
          display: 'inline-block', background: 'rgba(20,184,166,0.18)', border: `2px solid ${C.teal}`,
          borderRadius: 12, padding: '12px 26px', fontFamily: font, fontWeight: 800, fontSize: 32, color: C.teal,
        }}>
          Thứ cấp đã hạ về ~60 triệu/m² (CBRE)
        </div>
      </div>
    </MotionScene>
  );
};

/* ---------- SCENE 3: Kinetic Growing Vertical Bar Race (s04-s06) ---------- */
const Scene3BankRace: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bars = [
    {label: 'Quảng cáo', sub: 'ngắn hạn', val: 3.99, txt: '3,99%', color: C.teal, at: S.s04 + 6},
    {label: 'ACB', sub: '12–24T', val: 8.8, txt: '8,8%', color: C.amber, at: S.s06},
    {label: 'VCB / BIDV', sub: '12–24T', val: 10.0, txt: '9–10%', color: C.red, at: S.s05 + 10},
    {label: 'Sacombank', sub: 'khởi điểm', val: 10.35, txt: '10,35%', color: C.red, at: S.s06 + 52},
  ];

  return (
    <MotionScene from={S.s04} to={S.s07}>
      <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontFamily: mono, fontSize: 26, color: C.amber, letterSpacing: 2}}>LÃI SUẤT CỐ ĐỊNH THỰC TẾ (%/NĂM)</div>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 54, color: C.white, marginTop: 10}}>
          SAU LỚP VỎ ƯU ĐÃI
        </div>
      </div>

      {/* Vertical Animated Columns */}
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 580, height: 760,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
        borderBottom: '3px solid rgba(255,255,255,0.25)', paddingBottom: 16,
      }}>
        {bars.map((b, i) => {
          const sp = f >= b.at ? spring({frame: f - b.at, fps, config: {damping: 13, stiffness: 110}}) : 0;
          const h = sp * (b.val / 11.5) * 620;
          return (
            <div key={i} style={{width: 195, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{
                fontFamily: mono, fontWeight: 900, fontSize: 38, color: b.color,
                marginBottom: 12, opacity: sp,
              }}>{b.txt}</div>
              <div style={{
                width: 128, height: h, background: `linear-gradient(180deg, ${b.color}, rgba(15,23,42,0.5))`,
                borderRadius: '10px 10px 0 0', borderTop: `4px solid ${C.white}`,
                boxShadow: `0 0 30px ${b.color}55`,
              }} />
              <div style={{fontFamily: font, fontWeight: 900, fontSize: 26, color: C.white, marginTop: 16, textAlign: 'center'}}>{b.label}</div>
              <div style={{fontFamily: font, fontSize: 21, color: C.mute}}>{b.sub}</div>
            </div>
          );
        })}
      </div>
    </MotionScene>
  );
};

/* ---------- SCENE 4: Live Interest Meter & +1% Shockwave (s07-s09) ---------- */
const Scene4Cashflow: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const interest = Math.round(interpolate(f, [S.s08, S.s08 + 42], [0, 25], cl));
  const bump = f >= S.s09 ? spring({frame: f - S.s09, fps, config: {damping: 12, stiffness: 120}}) : 0;

  return (
    <MotionScene from={S.s07} to={S.s10}>
      <div style={{position: 'absolute', top: 340, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontFamily: mono, fontSize: 28, color: C.amber, letterSpacing: 2}}>VAY 3 TỶ ĐỒNG · LÃI 10%/NĂM</div>

        {/* Animated Odometer */}
        <div style={{marginTop: 50, fontFamily: mono, fontWeight: 900, fontSize: 160, color: C.red, lineHeight: 1}}>
          ~{interest} <span style={{fontSize: 64}}>TR</span>
        </div>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, color: C.white, marginTop: 14}}>
          RIÊNG TIỀN LÃI MỖI THÁNG
        </div>
        <div style={{fontFamily: font, fontSize: 32, color: C.mute, marginTop: 10}}>
          (Chưa tính tiền gốc phải trả)
        </div>

        {/* +1% Floating Rate Shockwave */}
        <div style={{
          marginTop: 90, opacity: bump, transform: `scale(${0.8 + 0.2 * bump})`,
          background: 'rgba(239,68,68,0.16)', border: `3px solid ${C.red}`,
          borderRadius: 16, padding: '26px 32px',
        }}>
          <div style={{fontFamily: mono, fontWeight: 900, fontSize: 48, color: C.red}}>
            MỖI +1% LÃI THẢ NỔI
          </div>
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 56, color: C.white, marginTop: 8}}>
            +30 TRIỆU TIỀN LÃI / NĂM
          </div>
        </div>
      </div>
    </MotionScene>
  );
};

/* ---------- SCENE 5 & 6: Visual Income Bar Sliced at 40% (s10-s13) ---------- */
const Scene5IncomeSlice: React.FC = () => {
  const f = useCurrentFrame();
  const slice = ramp(f, S.s12 + 12, 26);
  const bright = ramp(f, S.s10 + 6, 16);
  const ruleOp = ramp(f, S.s12, 14);

  return (
    <MotionScene from={S.s10} to={TOTAL + 10}>
      {/* Top: Mặt khác bright spots (s10-s11) */}
      <div style={{
        position: 'absolute', top: 300, left: 60, right: 60,
        opacity: bright * interpolate(f, [S.s12 - 8, S.s12 + 6], [1, 0.25], cl),
      }}>
        <div style={{fontFamily: mono, fontSize: 26, color: C.teal, letterSpacing: 2, marginBottom: 18}}>
          MẶT KHÁC · ĐIỂM SÁNG THỊ TRƯỜNG
        </div>
        <div style={{display: 'flex', gap: 20}}>
          <div style={{flex: 1, background: 'rgba(20,184,166,0.16)', border: `2px solid ${C.teal}`, borderRadius: 14, padding: 24}}>
            <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.teal}}>&lt; 50 TR/m²</div>
            <div style={{fontFamily: font, fontWeight: 700, fontSize: 26, color: C.white, marginTop: 8}}>Vẫn giữ lực mua thực</div>
          </div>
          <div style={{flex: 1, background: 'rgba(20,184,166,0.16)', border: `2px solid ${C.teal}`, borderRadius: 14, padding: 24}}>
            <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.teal}}>6,5%/NĂM</div>
            <div style={{fontFamily: font, fontWeight: 700, fontSize: 26, color: C.white, marginTop: 8}}>NOXH &lt; 35t (Agribank)</div>
          </div>
        </div>
      </div>

      {/* Bottom: Visual 100% Income Bar getting sliced at 40% (s12-s13) */}
      <div style={{position: 'absolute', top: 760, left: 60, right: 60, opacity: ruleOp}}>
        <div style={{fontFamily: mono, fontSize: 26, color: C.amber, letterSpacing: 2, textAlign: 'center'}}>
          NGUYÊN TẮC AN TOÀN DÒNG TIỀN
        </div>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 50, color: C.white, textAlign: 'center', marginTop: 10, marginBottom: 42}}>
          GỐC + LÃI ≤ 40% THU NHẬP
        </div>

        {/* Animated Sliced Income Bar */}
        <div style={{
          height: 110, width: '100%', borderRadius: 14, overflow: 'hidden',
          display: 'flex', border: '3px solid rgba(255,255,255,0.25)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
        }}>
          <div style={{
            width: `${40 * slice}%`, background: C.red,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: mono, fontWeight: 900, fontSize: 38, color: C.white,
            whiteSpace: 'nowrap', overflow: 'hidden',
          }}>
            {slice > 0.5 ? '≤ 40% TRẢ NỢ' : ''}
          </div>
          <div style={{
            flex: 1, background: 'rgba(20,184,166,0.28)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: mono, fontWeight: 800, fontSize: 34, color: C.teal,
          }}>
            60% SINH HOẠT &amp; DỰ PHÒNG
          </div>
        </div>
      </div>
    </MotionScene>
  );
};

/* ---------- Kinetic Bottom Subtitle Ribbon ---------- */
const SUBTITLES = [
  'Quảng cáo lãi vay từ 3,99%/năm — vì sao sức mua vẫn yếu?',
  'Giá căn hộ sơ cấp TP.HCM vẫn quanh 69 triệu/m² (DKRA)',
  'Căn 70m² ≈ 4,8 tỷ · Thứ cấp hạ về ~60 triệu/m² (CBRE)',
  'Nút thắt nằm ở bảng lãi suất cố định sau ưu đãi',
  'Vietcombank & BIDV: cố định 1–2 năm ở mức 9–10%/năm',
  'ACB 8,3–8,8%/năm · Sacombank khởi điểm 10,35%/năm',
  'Bài toán thật: mua nhà 4,8 tỷ và vay ngân hàng 3 tỷ đồng',
  'Lãi 10%/năm → riêng tiền lãi đã ~25 triệu/tháng (chưa tính gốc)',
  'Mỗi +1% lãi thả nổi → thêm ~30 triệu tiền lãi mỗi năm',
  'Nhìn từ phía ngược lại, thị trường không hoàn toàn đóng băng',
  'Căn hộ <50 tr/m² giữ sức mua · NOXH Agribank 6,5% (5 năm đầu)',
  'Quan trọng không chỉ là giá/m², mà là dòng tiền sau ưu đãi',
  'Giữ tổng gốc + lãi không vượt quá 40% thu nhập gia đình',
];

const SubRibbon: React.FC = () => {
  const f = useCurrentFrame();
  let cur = 0;
  for (let i = 0; i < START.length; i++) {
    if (f >= Math.round(START[i] * FPS)) cur = i;
  }
  const k = ramp(f, Math.round(START[cur] * FPS), 8);
  return (
    <div style={{
      position: 'absolute', bottom: 300, left: 54, right: 54, textAlign: 'center',
      opacity: k, transform: `translateY(${(1 - k) * 14}px)`,
    }}>
      <div style={{
        display: 'inline-block', background: 'rgba(8,11,16,0.82)',
        borderLeft: `5px solid ${C.amber}`, borderRadius: 8,
        padding: '14px 24px', fontFamily: font, fontWeight: 800, fontSize: 32,
        color: C.white, lineHeight: 1.3, boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
      }}>
        {SUBTITLES[cur]}
      </div>
    </div>
  );
};

/* ---------- Main Composition ---------- */
export const BdsLaiVayMotion: React.FC = () => {
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <SatelliteWorld />

      {/* Top Documentary Bar */}
      <div style={{
        position: 'absolute', top: 72, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: 14,
      }}>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: C.white}}>
          GÓC NHÌN ĐA CHIỀU
        </div>
        <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>
          TP.HCM · 10.7769°N
        </div>
      </div>

      {/* Seamless Motion-Graphic Scenes */}
      <Scene1Hook />
      <Scene2Blueprint />
      <Scene3BankRace />
      <Scene4Cashflow />
      <Scene5IncomeSlice />

      {/* Kinetic Subtitle Ribbon */}
      <SubRibbon />

      {/* Attribution */}
      <div style={{
        position: 'absolute', bottom: 252, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(248,250,252,0.45)',
      }}>
        <span>Ảnh vệ tinh: Esri · TP. Hồ Chí Minh</span>
        <span>Thông tin tham khảo, không phải khuyến nghị đầu tư</span>
      </div>

      {/* Audio */}
      <Audio src={staticFile('board-music.m4a')} volume={0.14} />
      {[S.s01 + 48, S.s02, S.s04, S.s07, S.s10, S.s12].map((at, idx) => (
        <Sequence key={`sfx-${idx}`} from={at} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${idx === 0 ? 'thud' : idx % 2 === 0 ? 'whip' : 'coin'}.wav`)} volume={0.32} />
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
