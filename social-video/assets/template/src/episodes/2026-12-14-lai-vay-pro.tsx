import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import ST from '../../public/episodes/2026-12-14-lai-vay-tien-phong/voice/timing.json';
import {C, LineIcon, cl, font, mono, ramp} from '../engine/FlagshipEngine';

const FPS = 30;
const DIR = 'episodes/2026-12-14-lai-vay-tien-phong';
const LINES = ST.lines.map((l, i) => l.dur + 0.18 + (i === ST.lines.length - 1 ? 0.6 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
const CTA_START = Math.round((START[START.length - 1] + LINES[LINES.length - 1]) * FPS);
export const TOTAL = CTA_START + 105; // +3.5s clean CTA Outro

/* ---------- Cinematic Ken Burns Editorial Photo Background ---------- */
const PhotoBg: React.FC<{src: string; from: number; to: number; dim?: number}> = ({src, from, to, dim = 0.56}) => {
  const f = useCurrentFrame();
  if (f < from - 10 || f > to + 10) return null;
  const op = ramp(f, from - 6, 12) * interpolate(f, [to - 8, to + 4], [1, 0], cl);
  const sc = interpolate(f, [from, to], [1.0, 1.12], cl);
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sc})`}} />
      <AbsoluteFill style={{background: `rgba(7, 10, 16, ${dim})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,10,16,0.75) 0%, rgba(7,10,16,0.22) 45%, rgba(7,10,16,0.88) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ---------- Brand-Accurate Bank Logo Badge ---------- */
const BankLogo: React.FC<{code: string; bg: string; fg?: string; accent?: string}> = ({code, bg, fg = '#fff', accent}) => (
  <div style={{
    width: 112, height: 54, borderRadius: 10, background: bg,
    border: accent ? `2.5px solid ${accent}` : '1.5px solid rgba(255,255,255,0.25)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: font, fontWeight: 900, fontSize: 22, color: fg, letterSpacing: 0.5,
    boxShadow: '0 8px 20px rgba(0,0,0,0.45)', flexShrink: 0,
  }}>
    {code}
  </div>
);

export const LaiVayPro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Dynamic Music Ducking (dips on twist & swells on CTA outro)
  const musicVol = (() => {
    const d1 = interpolate(f, [S.s08 - 8, S.s08 + 4, S.s08 + 34, S.s08 + 48], [1, 0.25, 0.25, 1], cl);
    const outroSwell = interpolate(f, [CTA_START, CTA_START + 20, TOTAL - 15, TOTAL], [1, 1.45, 1.45, 0.1], cl);
    return 0.14 * d1 * outroSwell;
  })();

  const s1Op = ramp(f, S.s01, 10) * interpolate(f, [S.s03 - 10, S.s03 + 4], [1, 0], cl);
  const s2Op = ramp(f, S.s03, 12) * interpolate(f, [S.s08 - 10, S.s08 + 4], [1, 0], cl);
  const s3Op = ramp(f, S.s08, 12) * interpolate(f, [S.s10 - 10, S.s10 + 4], [1, 0], cl);
  const s4Op = ramp(f, S.s10, 12) * interpolate(f, [CTA_START - 10, CTA_START + 4], [1, 0], cl);
  const ctaOp = ramp(f, CTA_START, 14);

  const gapPop = f >= S.s02 ? spring({frame: f - S.s02, fps, config: {damping: 12, stiffness: 130}}) : 0;
  const tlFill = ramp(f, S.s09, 28);

  const banks = [
    {code: 'Vietin', bg: '#0055a5', accent: '#e11d48', name: 'VietinBank', sub: '12T (36T: 7,3%)', val: 5.8, txt: '5,8%', color: C.teal, at: S.s04},
    {code: 'Agri', bg: '#8b1538', accent: '#f5b041', name: 'Agribank', sub: '<35t (5 năm đầu)', val: 6.5, txt: '6,5%', color: C.teal, at: S.s05},
    {code: 'ACB', bg: '#0033a0', accent: '#38bdf8', name: 'ACB', sub: '12–24 tháng', val: 8.8, txt: '8,3–8,8%', color: C.amber, at: S.s06},
    {code: 'VCB/BIDV', bg: '#006837', accent: '#14b8a6', name: 'VCB & BIDV', sub: '12–24 tháng', val: 10.0, txt: '9–10%', color: C.red, at: S.s06 + 46},
    {code: 'Sacom', bg: '#004b93', accent: '#f5b041', name: 'Sacombank', sub: 'Gói 10.000 tỷ', val: 10.35, txt: '10,35%', color: C.red, at: S.s07},
  ];

  const checks = [
    {t: '1. Công thức tính lãi sau ưu đãi', at: S.s11 + 8},
    {t: '2. Biên độ cộng thêm (+1,5–2%...)', at: S.s11 + 36},
    {t: '3. Phí trả nợ trước hạn', at: S.s11 + 64},
    {t: '4. Dự phòng khi thu nhập biến động', at: S.s11 + 90},
  ];

  return (
    <AbsoluteFill style={{background: '#080b12', overflow: 'hidden'}}>
      {/* DYNAMIC BACKGROUNDS (Switches cleanly per story beat — NO stuck map!) */}
      <PhotoBg src={`${DIR}/photos/bank.jpg`} from={S.s01} to={S.s03} dim={0.58} />
      {/* Scene 2: Clean Dark Editorial Grid Stage */}
      {s2Op > 0.01 && (
        <AbsoluteFill style={{
          opacity: s2Op,
          background: 'radial-gradient(circle at 50% 30%, #111827 0%, #070a10 100%)',
        }}>
          <AbsoluteFill style={{
            opacity: 0.12,
            backgroundImage: 'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '100px 100px',
          }} />
        </AbsoluteFill>
      )}
      <PhotoBg src={`${DIR}/photos/apartments.jpg`} from={S.s08} to={S.s10} dim={0.54} />
      <PhotoBg src={`${DIR}/photos/contract.jpg`} from={S.s10} to={CTA_START} dim={0.62} />

      {/* SCENE 1: Bank Lobby Documentary + 5,8% vs 10,35% */}
      {s1Op > 0.01 && (
        <AbsoluteFill style={{opacity: s1Op}}>
          <div style={{position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center'}}>
            <div style={{
              display: 'inline-block', background: C.amber, color: '#080b12',
              fontFamily: mono, fontWeight: 900, fontSize: 24, padding: '6px 18px', borderRadius: 6, letterSpacing: 1.5,
            }}>LÃI VAY MUA NHÀ CUỐI NĂM 2026</div>

            <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'center', marginTop: 56}}>
              <div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 124, color: C.teal, lineHeight: 1, textShadow: '0 14px 34px rgba(0,0,0,0.85)'}}>5,8%</div>
                <div style={{fontFamily: font, fontWeight: 800, fontSize: 28, color: C.white, marginTop: 10}}>Thấp nhất</div>
              </div>
              <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.amber}}>VS</div>
              <div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 124, color: C.red, lineHeight: 1, textShadow: '0 14px 34px rgba(0,0,0,0.85)'}}>10,35%</div>
                <div style={{fontFamily: font, fontWeight: 800, fontSize: 28, color: C.white, marginTop: 10}}>Cao nhất</div>
              </div>
            </div>

            <div style={{
              marginTop: 76, opacity: gapPop, transform: `scale(${0.75 + 0.25 * gapPop})`,
              display: 'inline-block', background: 'rgba(8,11,18,0.85)', border: `3px solid ${C.red}`,
              borderRadius: 16, padding: '22px 38px', boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            }}>
              <div style={{fontFamily: mono, fontWeight: 900, fontSize: 54, color: C.red}}>CHÊNH 4,55%</div>
              <div style={{fontFamily: font, fontWeight: 800, fontSize: 32, color: C.white, marginTop: 6}}>
                Thấp nhất ≠ Rẻ nhất về dài hạn
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 2: 5-Bank Chart with Brand Badges */}
      {s2Op > 0.01 && (
        <AbsoluteFill style={{opacity: s2Op}}>
          <div style={{position: 'absolute', top: 260, left: 56, right: 56}}>
            <div style={{fontFamily: mono, fontSize: 22, color: C.amber, letterSpacing: 1.5}}>BÁO TIỀN PHONG · 12/2026</div>
            <div style={{fontFamily: font, fontWeight: 900, fontSize: 46, color: C.white, marginBottom: 40, marginTop: 6}}>
              SO SÁNH LÃI VAY 5 NGÂN HÀNG
            </div>

            {banks.map((b, i) => {
              const sp = f >= b.at ? spring({frame: f - b.at, fps, config: {damping: 14, stiffness: 120}}) : 0;
              const w = sp * (b.val / 11.2) * 100;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 34, opacity: f >= b.at ? 1 : 0.14}}>
                  <BankLogo code={b.code} bg={b.bg} accent={b.accent} />
                  <div style={{flex: 1}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8}}>
                      <div>
                        <span style={{fontFamily: font, fontWeight: 900, fontSize: 30, color: C.white}}>{b.name}</span>
                        <span style={{fontFamily: font, fontSize: 22, color: C.mute, marginLeft: 12}}>{b.sub}</span>
                      </div>
                      <span style={{fontFamily: mono, fontWeight: 900, fontSize: 34, color: b.color}}>{b.txt}</span>
                    </div>
                    <div style={{height: 24, background: 'rgba(255,255,255,0.08)', borderRadius: 6, overflow: 'hidden'}}>
                      <div style={{height: '100%', width: `${w}%`, background: b.color, borderRadius: 6}} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 3: Apartment Skyline + 15-25 Year Loan Timeline */}
      {s3Op > 0.01 && (
        <AbsoluteFill style={{opacity: s3Op}}>
          <div style={{position: 'absolute', top: 420, left: 60, right: 60, textAlign: 'center'}}>
            <div style={{fontFamily: mono, fontSize: 28, color: C.amber, letterSpacing: 2}}>ĐIỂM MẤU CHỐT</div>
            <div style={{fontFamily: font, fontWeight: 900, fontSize: 66, color: C.white, marginTop: 12, textShadow: '0 12px 30px rgba(0,0,0,0.85)'}}>
              KHOẢN VAY 15 – 25 NĂM
            </div>

            <div style={{
              marginTop: 72, height: 118, width: '100%', borderRadius: 14, overflow: 'hidden',
              display: 'flex', border: '3px solid rgba(255,255,255,0.32)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
            }}>
              <div style={{
                width: '14%', background: C.teal,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: mono, fontWeight: 900, fontSize: 26, color: '#060a12',
              }}>1–3N</div>
              <div style={{
                width: `${86 * tlFill}%`, background: C.red,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: mono, fontWeight: 900, fontSize: 36, color: C.white, whiteSpace: 'nowrap', overflow: 'hidden',
              }}>
                {tlFill > 0.4 ? 'LÃI SUẤT THẢ NỔI (PHẦN DÀI NHẤT)' : ''}
              </div>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18, fontFamily: font, fontWeight: 800, fontSize: 28, color: C.white}}>
              <span>Ưu đãi ban đầu</span>
              <span style={{color: C.red}}>~85% thời gian trả nợ</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 4: Couple Contract Photo + 4 Checklist */}
      {s4Op > 0.01 && (
        <AbsoluteFill style={{opacity: s4Op}}>
          <div style={{position: 'absolute', top: 300, left: 60, right: 60}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 34}}>
              <LineIcon name="shield" at={S.s10} size={92} color={C.teal} />
              <div>
                <div style={{fontFamily: mono, fontSize: 24, color: C.teal, letterSpacing: 2}}>SOI KỸ TRƯỚC KHI KÝ</div>
                <div style={{fontFamily: font, fontWeight: 900, fontSize: 46, color: C.white}}>4 ĐIỀU KHOẢN QUYẾT ĐỊNH</div>
              </div>
            </div>

            {checks.map((c, idx) => {
              const k = ramp(f, c.at, 12);
              return (
                <div key={idx} style={{
                  opacity: k, transform: `translateX(${(1 - k) * 40}px)`,
                  background: 'rgba(8,11,18,0.86)', borderLeft: `6px solid ${C.amber}`,
                  borderRadius: 10, padding: '22px 28px', marginBottom: 18,
                  fontFamily: font, fontWeight: 800, fontSize: 34, color: C.white,
                  boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
                }}>
                  {c.t}
                </div>
              );
            })}

            {f >= S.s12 && (
              <div style={{
                marginTop: 36, opacity: ramp(f, S.s12, 14),
                background: 'rgba(245,176,65,0.18)', border: `2.5px solid ${C.amber}`,
                borderRadius: 14, padding: '22px 28px', textAlign: 'center',
                fontFamily: font, fontWeight: 900, fontSize: 34, color: C.white, lineHeight: 1.35,
              }}>
                Lãi ban đầu chỉ <span style={{color: C.teal}}>mở cửa</span> — dòng tiền 15 năm mới <span style={{color: C.amber}}>giữ được nhà</span>.
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 5: Clean Branded CTA Outro (3.5s) */}
      {f >= CTA_START && (
        <AbsoluteFill style={{
          opacity: ctaOp,
          background: 'radial-gradient(circle at 50% 42%, #131c2e 0%, #060910 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '0 70px', textAlign: 'center',
        }}>
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 52, letterSpacing: 4, color: C.amber}}>
            GÓC NHÌN ĐA CHIỀU
          </div>
          <div style={{height: 3, width: 180, background: C.amber, margin: '26px 0'}} />
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, color: C.white, lineHeight: 1.35}}>
            Bạn đang chọn vay cố định hay thả nổi?
          </div>
          <div style={{fontFamily: font, fontSize: 32, color: C.mute, marginTop: 18}}>
            Để lại góc nhìn của bạn dưới bình luận!
          </div>
          <div style={{
            marginTop: 52, background: C.amber, color: '#060910',
            fontFamily: font, fontWeight: 900, fontSize: 34, padding: '18px 40px',
            borderRadius: 50, boxShadow: '0 14px 40px rgba(245,176,65,0.4)',
          }}>
            THEO DÕI KÊNH · 08:00 · 11:00 · 20:00
          </div>
        </AbsoluteFill>
      )}

      {/* Top Header */}
      {f < CTA_START && (
        <div style={{
          position: 'absolute', top: 72, left: 60, right: 60,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.22)', paddingBottom: 14,
        }}>
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: C.white}}>GÓC NHÌN ĐA CHIỀU</div>
          <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>TIỀN PHONG · 12/2026</div>
        </div>
      )}

      {/* Footer Disclaimer */}
      <div style={{
        position: 'absolute', bottom: 252, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(248,250,252,0.45)',
      }}>
        <span>Nguồn: Báo Tiền Phong, CafeF, 24H</span>
        <span>Thông tin tham khảo, không phải khuyến nghị đầu tư</span>
      </div>

      {/* Multi-Layer Sound Design */}
      <Audio src={staticFile('board-music.m4a')} volume={musicVol} />
      {[
        {at: S.s02, sfx: 'thud', v: 0.42},
        {at: S.s03, sfx: 'whoosh', v: 0.34},
        {at: S.s04, sfx: 'click', v: 0.28},
        {at: S.s05, sfx: 'click', v: 0.28},
        {at: S.s06, sfx: 'click', v: 0.28},
        {at: S.s07, sfx: 'click', v: 0.28},
        {at: S.s08, sfx: 'whip', v: 0.36},
        {at: S.s09, sfx: 'marker', v: 0.38},
        {at: S.s10, sfx: 'whoosh', v: 0.34},
        {at: CTA_START, sfx: 'coin', v: 0.36},
      ].map((x, idx) => (
        <Sequence key={`fx-${idx}`} from={x.at} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${x.sfx}.wav`)} volume={x.v} />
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
