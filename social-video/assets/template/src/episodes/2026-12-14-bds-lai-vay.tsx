import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

import ST from '../../public/episodes/2026-12-14-bds-lai-vay/voice/timing.json';

const FPS = 30;
const DIR = 'episodes/2026-12-14-bds-lai-vay';
const LINES = ST.lines.map((l, i) => l.dur + 0.22 + (i === ST.lines.length - 1 ? 1.4 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
export const TOTAL = Math.round((START[START.length - 1] + LINES[LINES.length - 1] + 0.8) * FPS);

const C = {
  bg: '#0c0f14',
  paper: '#f6f3ec',
  ink: '#14171d',
  white: '#f8fafc',
  mute: '#94a3b8',
  amber: '#e5a93c',
  red: '#dc2626',
  teal: '#14b8a6',
};
const font = '"Noto Sans Display", "DejaVu Sans", sans-serif';
const mono = '"DejaVu Sans Mono", monospace';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: easeOut});

/* ---------- 1. Real Esri Multi-Layer Satellite Zoom ---------- */
const RealSatelliteBg: React.FC = () => {
  const f = useCurrentFrame();
  // Smooth continuous zoom: wide (s01) -> mid (s02..s06) -> close (s07..end)
  const midOp = interpolate(f, [S.s02 - 12, S.s02 + 12], [0, 1], cl);
  const closeOp = interpolate(f, [S.s07 - 14, S.s07 + 14], [0, 1], cl);
  const wideScale = interpolate(f, [0, S.s02 + 12], [1.02, 1.35], cl);
  const midScale = interpolate(f, [S.s02 - 12, S.s07 + 14], [1.0, 1.32], cl);
  const closeScale = interpolate(f, [S.s07 - 14, TOTAL], [1.0, 1.18], cl);
  // Darken map when charts/cards are on screen so flat editorial graphics read effortlessly
  const dim = interpolate(
    f,
    [0, S.s02, S.s04 - 6, S.s04 + 10, S.s10 - 6, S.s10 + 10],
    [0.42, 0.34, 0.34, 0.72, 0.72, 0.56],
    cl
  );

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${wideScale})`, filter: 'saturate(0.75) contrast(1.08)'}}>
        <Img src={staticFile(`${DIR}/map/wide.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: midOp, transform: `scale(${midScale})`, filter: 'saturate(0.75) contrast(1.08)'}}>
        <Img src={staticFile(`${DIR}/map/mid.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: closeOp, transform: `scale(${closeScale})`, filter: 'saturate(0.72) contrast(1.08)'}}>
        <Img src={staticFile(`${DIR}/map/close.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* Subtle documentary vignette + tint */}
      <AbsoluteFill style={{background: `rgba(10, 14, 22, ${dim})`}} />
      <AbsoluteFill style={{
        background: 'radial-gradient(circle at 50% 45%, transparent 35%, rgba(6,9,15,0.72) 100%)',
      }} />
    </AbsoluteFill>
  );
};

/* ---------- 2. Editorial News Clipping (Paper + Highlighter) ---------- */
const NewsClip: React.FC<{at: number; until: number; source: string; headline: string; highlight: string; top?: number}> = ({
  at, until, source, headline, highlight, top = 340,
}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 14);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  const hl = ramp(f, at + 12, 16);
  const idx = headline.indexOf(highlight);
  return (
    <div style={{
      position: 'absolute', left: 68, right: 68, top,
      transform: `translateY(${(1 - kIn) * 36}px) rotate(-1.2deg)`, opacity: kIn * kOut,
      background: C.paper, padding: '32px 38px 36px', borderRadius: 4,
      boxShadow: '0 28px 60px rgba(0,0,0,0.65)',
      borderLeft: `8px solid ${C.red}`,
    }}>
      <div style={{fontFamily: mono, fontWeight: 700, fontSize: 22, color: C.red, letterSpacing: 1.5}}>{source}</div>
      <div style={{height: 2, background: '#ddd6c8', margin: '14px 0 18px'}} />
      <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, lineHeight: 1.25, color: C.ink}}>
        {idx >= 0 ? (
          <>
            {headline.slice(0, idx)}
            <span style={{
              backgroundImage: 'linear-gradient(90deg, rgba(229,169,60,0.85), rgba(229,169,60,0.85))',
              backgroundRepeat: 'no-repeat', backgroundSize: `${hl * 100}% 85%`, backgroundPosition: '0 75%',
              padding: '0 6px',
            }}>{highlight}</span>
            {headline.slice(idx + highlight.length)}
          </>
        ) : headline}
      </div>
      <div style={{fontFamily: font, fontStyle: 'italic', fontSize: 20, color: '#78716c', marginTop: 14}}>
        Tóm tắt số liệu công bố 14/12/2026
      </div>
    </div>
  );
};

/* ---------- 3. Flat Editorial Bar Chart (Bank Mortgage Rates) ---------- */
const RateBarChart: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 14);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  const bars = [
    {name: 'Ưu đãi quảng cáo (ngắn hạn)', val: 3.99, label: '3,99%', color: C.teal, delay: 4},
    {name: 'Agribank (NOXH dưới 35 tuổi)', val: 6.5, label: '6,5%', color: C.teal, delay: 10},
    {name: 'ACB (cố định 12–24 tháng)', val: 8.8, label: '8,3–8,8%', color: C.amber, delay: 18},
    {name: 'Vietcombank / BIDV (12–24T)', val: 10.0, label: '9–10%', color: C.red, delay: 26},
    {name: 'Sacombank (khởi điểm)', val: 10.35, label: '10,35%', color: C.red, delay: 34},
  ];
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top: 440,
      opacity: kIn * kOut, transform: `translateY(${(1 - kIn) * 30}px)`,
      background: 'rgba(15, 20, 30, 0.92)', border: '1px solid rgba(255,255,255,0.14)',
      borderRadius: 12, padding: '34px 36px', boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
    }}>
      <div style={{fontFamily: mono, fontSize: 22, color: C.amber, letterSpacing: 1.5, marginBottom: 8}}>
        BIỂU ĐỒ LÃI SUẤT VAY MUA NHÀ · 12/2026
      </div>
      <div style={{fontFamily: font, fontWeight: 900, fontSize: 40, color: C.white, marginBottom: 30}}>
        Quảng cáo vs Cố định thực tế (%/năm)
      </div>
      {bars.map((b, i) => {
        const w = ramp(f, at + b.delay, 18) * (b.val / 11.5) * 100;
        return (
          <div key={i} style={{marginBottom: 24}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
              <span style={{fontFamily: font, fontWeight: 700, fontSize: 26, color: C.white}}>{b.name}</span>
              <span style={{fontFamily: mono, fontWeight: 900, fontSize: 28, color: b.color}}>{b.label}</span>
            </div>
            <div style={{height: 22, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${w}%`, background: b.color, borderRadius: 4}} />
            </div>
          </div>
        );
      })}
      <div style={{fontFamily: font, fontStyle: 'italic', fontSize: 21, color: C.mute, marginTop: 10}}>
        Nguồn: 24H, MoneyF (14/12/2026)
      </div>
    </div>
  );
};

/* ---------- 4. Flat Editorial Ledger Card (Loan Math) ---------- */
const LedgerCard: React.FC<{
  at: number; until: number; top?: number; tag: string; rows: [string, string, string?][]; foot?: string; accent?: string;
}> = ({at, until, top = 520, tag, rows, foot, accent = C.amber}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 14);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top,
      opacity: kIn * kOut, transform: `translateY(${(1 - kIn) * 32}px)`,
      background: 'rgba(15, 20, 30, 0.92)', borderTop: `6px solid ${accent}`,
      borderRadius: 10, padding: '32px 36px', boxShadow: '0 24px 60px rgba(0,0,0,0.72)',
    }}>
      <div style={{fontFamily: mono, fontWeight: 700, fontSize: 22, color: accent, letterSpacing: 1.5, marginBottom: 22}}>
        {tag}
      </div>
      {rows.map(([k, v, col], idx) => (
        <div key={idx} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          padding: '18px 0', borderBottom: idx < rows.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
        }}>
          <span style={{fontFamily: font, fontWeight: 600, fontSize: 30, color: C.mute}}>{k}</span>
          <span style={{fontFamily: mono, fontWeight: 900, fontSize: 38, color: col || C.white}}>{v}</span>
        </div>
      ))}
      {foot && <div style={{fontFamily: font, fontSize: 24, color: C.white, marginTop: 20, lineHeight: 1.4}}>{foot}</div>}
    </div>
  );
};

/* ---------- 5. Documentary Location Pin (Flat Crosshair) ---------- */
const MapPin: React.FC<{at: number; until: number; label: string; sub: string}> = ({at, until, label, sub}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const k = ramp(f, at, 12) * interpolate(f, [until - 8, until], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: 540, top: 820, transform: 'translate(-50%, -50%)', opacity: k, textAlign: 'center'}}>
      <div style={{
        width: 140, height: 140, borderRadius: '50%', border: `2px dashed ${C.amber}`,
        margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(229,169,60,0.12)',
      }}>
        <div style={{width: 18, height: 18, borderRadius: '50%', background: C.amber, border: '3px solid #fff'}} />
      </div>
      <div style={{
        marginTop: 14, background: 'rgba(12,15,20,0.9)', border: `1.5px solid ${C.amber}`,
        padding: '10px 22px', borderRadius: 6, display: 'inline-block',
      }}>
        <div style={{fontFamily: mono, fontWeight: 900, fontSize: 28, color: C.white, letterSpacing: 1.5}}>{label}</div>
        <div style={{fontFamily: font, fontWeight: 700, fontSize: 24, color: C.amber, marginTop: 2}}>{sub}</div>
      </div>
    </div>
  );
};

/* ---------- Main Documentary Composition ---------- */
export const BdsLaiVayDoc: React.FC = () => {
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <RealSatelliteBg />

      {/* Top Documentary Header */}
      <div style={{
        position: 'absolute', top: 72, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: 16,
      }}>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: C.white}}>
          GÓC NHÌN ĐA CHIỀU
        </div>
        <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>
          10.7769°N · 106.7009°E
        </div>
      </div>

      {/* Scene 1 (s01): Hook news clipping */}
      <NewsClip
        at={S.s01} until={S.s02} top={540}
        source="VNEXPRESS & 24H · 14/12/2026"
        headline="Lãi vay quảng cáo từ 3,99%/năm, nhưng sức mua căn hộ TP.HCM vẫn yếu"
        highlight="sức mua căn hộ TP.HCM vẫn yếu"
      />

      {/* Scene 2 (s02-s03): Real satellite TP.HCM + Price Ledger */}
      <MapPin at={S.s02} until={S.s04} label="TP. HỒ CHÍ MINH" sub="Sơ cấp ~69 triệu/m² · Thứ cấp ~60 triệu/m²" />
      <LedgerCard
        at={S.s02} until={S.s04} top={1100}
        tag="MẶT BẰNG GIÁ CĂN HỘ · 12/2026"
        rows={[
          ['Sơ cấp TP.HCM (DKRA)', '~69 tr/m²', C.amber],
          ['Căn hộ 70 m²', '≈ 4,8 tỷ', C.white],
          ['Thứ cấp HN & TP.HCM (CBRE)', '~60 tr/m²', C.teal],
        ]}
        accent={C.amber}
      />

      {/* Scene 3 (s04-s06): Flat Horizontal Bar Chart (Bank Rates) */}
      <RateBarChart at={S.s04} until={S.s07} />

      {/* Scene 4 (s07-s09): Real Cashflow Math Ledger */}
      <LedgerCard
        at={S.s07} until={S.s10} top={520}
        tag="BÀI TOÁN TÚI TIỀN THỰC TẾ"
        rows={[
          ['Giá căn hộ 70 m²', '4,8 tỷ đồng', C.white],
          ['Số tiền vay ngân hàng', '3,0 tỷ đồng', C.amber],
          ['Riêng tiền lãi @ 10%/năm', '~25 triệu/tháng', C.red],
          ['Mỗi +1% lãi thả nổi', '+30 triệu/năm', C.red],
        ]}
        foot="Chưa bao gồm tiền gốc phải trả hàng tháng · Nguồn: MoneyF, 24H"
        accent={C.red}
      />

      {/* Scene 5 (s10-s11): Mặt khác */}
      <LedgerCard
        at={S.s10} until={S.s12} top={560}
        tag="MẶT KHÁC · ĐIỂM SÁNG THỊ TRƯỜNG"
        rows={[
          ['Căn hộ dưới 50 tr/m²', 'Giữ lực mua thực', C.teal],
          ['NOXH < 35 tuổi (Agribank)', '6,5% (5 năm đầu)', C.teal],
        ]}
        foot="Thị trường phân hoá mạnh theo phân khúc ở thực · Nguồn: VietnamNet, MoneyF"
        accent={C.teal}
      />

      {/* Scene 6 (s12-s13): Kết & 40% Rule */}
      <LedgerCard
        at={S.s12} until={TOTAL} top={580}
        tag="NGUYÊN TẮC AN TOÀN DÒNG TIỀN"
        rows={[
          ['Biến số quyết định', 'Lãi sau ưu đãi', C.amber],
          ['Trần gốc + lãi an toàn', '≤ 40% thu nhập', C.teal],
        ]}
        foot="Mua nhà không chỉ nhìn giá/m², mà là sức chịu đựng dòng tiền sau khi hết ưu đãi."
        accent={C.amber}
      />

      {/* Footer attribution & disclaimer */}
      <div style={{
        position: 'absolute', bottom: 256, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(248,250,252,0.45)',
      }}>
        <span>Ảnh vệ tinh: Esri · TP. Hồ Chí Minh</span>
        <span>Thông tin tham khảo, không phải khuyến nghị đầu tư</span>
      </div>

      {/* Audio */}
      <Audio src={staticFile('board-music.m4a')} volume={0.13} />
      {[S.s02, S.s04, S.s07, S.s10, S.s12].map((at, idx) => (
        <Sequence key={`sfx-${idx}`} from={at} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${idx % 2 === 0 ? 'whoosh' : 'click'}.wav`)} volume={0.28} />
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
