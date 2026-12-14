import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import ST from '../../public/episodes/2026-12-14-lai-vay-tien-phong/voice/timing.json';
import {C, LineIcon, ParallaxWorld, cl, font, mono, ramp} from '../engine/FlagshipEngine';

const FPS = 30;
const VOICE_DIR = 'episodes/2026-12-14-lai-vay-tien-phong/voice';
const MAP_DIR = 'episodes/2026-12-14-bds-lai-vay';
const LINES = ST.lines.map((l, i) => l.dur + 0.18 + (i === ST.lines.length - 1 ? 1.4 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
export const TOTAL = Math.round((START[START.length - 1] + LINES[LINES.length - 1] + 0.8) * FPS);

export const LaiVayTienPhong: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Smooth 2.5D Parallax Camera Path
  const camX = interpolate(f, [0, S.s03, S.s08, S.s10, TOTAL], [0, 55, -50, 35, 0], cl);
  const camY = interpolate(f, [0, S.s03, S.s08, S.s10, TOTAL], [0, -35, 40, -25, 0], cl);
  const dim = interpolate(f, [0, S.s03, S.s08, S.s10], [0.64, 0.72, 0.62, 0.68], cl);

  // Dynamic Music Ducking at twist (s08) & closing punchline (s12)
  const musicVol = (() => {
    const d1 = interpolate(f, [S.s08 - 8, S.s08 + 4, S.s08 + 34, S.s08 + 48], [1, 0.25, 0.25, 1], cl);
    const d2 = interpolate(f, [S.s12 - 8, S.s12 + 4, S.s12 + 34, S.s12 + 48], [1, 0.25, 0.25, 1], cl);
    return 0.14 * d1 * d2;
  })();

  // Scene opacities
  const s1Op = ramp(f, S.s01, 10) * interpolate(f, [S.s03 - 10, S.s03 + 4], [1, 0], cl);
  const s2Op = ramp(f, S.s03, 12) * interpolate(f, [S.s08 - 10, S.s08 + 4], [1, 0], cl);
  const s3Op = ramp(f, S.s08, 12) * interpolate(f, [S.s10 - 10, S.s10 + 4], [1, 0], cl);
  const s4Op = ramp(f, S.s10, 12);

  // Scene 1 animations
  const gapPop = f >= S.s02 ? spring({frame: f - S.s02, fps, config: {damping: 12, stiffness: 130}}) : 0;

  // Scene 2: 5-bank comparison race
  const banks = [
    {name: 'VietinBank', sub: '12T (36T: 7,3%)', val: 5.8, txt: '5,8%', color: C.teal, at: S.s04},
    {name: 'Agribank', sub: '<35t (5 năm đầu)', val: 6.5, txt: '6,5%', color: C.teal, at: S.s05},
    {name: 'ACB', sub: '12–24 tháng', val: 8.8, txt: '8,3–8,8%', color: C.amber, at: S.s06},
    {name: 'VCB / BIDV', sub: '12–24 tháng', val: 10.0, txt: '9–10%', color: C.red, at: S.s06 + 46},
    {name: 'Sacombank', sub: 'Gói 10.000 tỷ', val: 10.35, txt: '10,35%', color: C.red, at: S.s07},
  ];

  // Scene 3: 20-Year Loan Timeline
  const tlFill = ramp(f, S.s09, 28);

  // Scene 4: 4-Point Checklist
  const checks = [
    {t: '1. Công thức tính lãi sau ưu đãi', at: S.s11 + 8},
    {t: '2. Biên độ cộng thêm (+1,5–2%...)', at: S.s11 + 36},
    {t: '3. Phí trả nợ trước hạn', at: S.s11 + 64},
    {t: '4. Dự phòng khi thu nhập biến động', at: S.s11 + 90},
  ];

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <ParallaxWorld dir={MAP_DIR} total={TOTAL} midAt={S.s03} closeAt={S.s08} camX={camX} camY={camY} dim={dim}>
        {/* SCENE 1: 5,8% vs 10,35% + Self-drawing Bank Icon (s01-s02) */}
        {s1Op > 0.01 && (
          <AbsoluteFill style={{opacity: s1Op}}>
            <div style={{position: 'absolute', top: 320, left: 60, right: 60, textAlign: 'center'}}>
              <div style={{display: 'flex', justifyContent: 'center', marginBottom: 28}}>
                <LineIcon name="bank" at={S.s01} size={130} color={C.amber} />
              </div>
              <div style={{fontFamily: mono, fontSize: 26, color: C.amber, letterSpacing: 2}}>
                LÃI VAY MUA NHÀ CUỐI NĂM 2026
              </div>

              <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'center', marginTop: 48}}>
                <div>
                  <div style={{fontFamily: mono, fontWeight: 900, fontSize: 120, color: C.teal, lineHeight: 1}}>5,8%</div>
                  <div style={{fontFamily: font, fontWeight: 700, fontSize: 28, color: C.mute, marginTop: 10}}>Thấp nhất</div>
                </div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.white}}>VS</div>
                <div>
                  <div style={{fontFamily: mono, fontWeight: 900, fontSize: 120, color: C.red, lineHeight: 1}}>10,35%</div>
                  <div style={{fontFamily: font, fontWeight: 700, fontSize: 28, color: C.mute, marginTop: 10}}>Cao nhất</div>
                </div>
              </div>

              <div style={{
                marginTop: 72, opacity: gapPop, transform: `scale(${0.75 + 0.25 * gapPop})`,
                display: 'inline-block', background: 'rgba(239,68,68,0.16)', border: `3px solid ${C.red}`,
                borderRadius: 14, padding: '20px 36px',
              }}>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 52, color: C.red}}>CHÊNH 4,55%</div>
                <div style={{fontFamily: font, fontWeight: 800, fontSize: 32, color: C.white, marginTop: 6}}>
                  Thấp nhất ≠ Rẻ nhất về dài hạn
                </div>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 2: 5-Bank Horizontal Race + ChartUp Icon (s03-s07) */}
        {s2Op > 0.01 && (
          <AbsoluteFill style={{opacity: s2Op}}>
            <div style={{position: 'absolute', top: 280, left: 60, right: 60}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 34}}>
                <LineIcon name="chartUp" at={S.s03} size={90} color={C.amber} />
                <div>
                  <div style={{fontFamily: mono, fontSize: 22, color: C.amber, letterSpacing: 1.5}}>BÁO TIỀN PHONG · 12/2026</div>
                  <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, color: C.white}}>PHÂN HOÁ LÃI VAY NGÂN HÀNG</div>
                </div>
              </div>

              {banks.map((b, i) => {
                const sp = f >= b.at ? spring({frame: f - b.at, fps, config: {damping: 14, stiffness: 120}}) : 0;
                const w = sp * (b.val / 11.2) * 100;
                return (
                  <div key={i} style={{marginBottom: 30, opacity: f >= b.at ? 1 : 0.15}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8}}>
                      <div>
                        <span style={{fontFamily: font, fontWeight: 900, fontSize: 34, color: C.white}}>{b.name}</span>
                        <span style={{fontFamily: font, fontSize: 24, color: C.mute, marginLeft: 14}}>{b.sub}</span>
                      </div>
                      <span style={{fontFamily: mono, fontWeight: 900, fontSize: 36, color: b.color}}>{b.txt}</span>
                    </div>
                    <div style={{height: 28, background: 'rgba(255,255,255,0.08)', borderRadius: 6, overflow: 'hidden'}}>
                      <div style={{height: '100%', width: `${w}%`, background: b.color, borderRadius: 6, boxShadow: `0 0 24px ${b.color}55`}} />
                    </div>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 3: 15-25 Year Loan Timeline + Building Icon (s08-s09) */}
        {s3Op > 0.01 && (
          <AbsoluteFill style={{opacity: s3Op}}>
            <div style={{position: 'absolute', top: 380, left: 60, right: 60, textAlign: 'center'}}>
              <div style={{display: 'flex', justifyContent: 'center', marginBottom: 26}}>
                <LineIcon name="building" at={S.s08} size={135} color={C.amber} />
              </div>
              <div style={{fontFamily: mono, fontSize: 28, color: C.amber, letterSpacing: 2}}>ĐIỂM MẤU CHỐT</div>
              <div style={{fontFamily: font, fontWeight: 900, fontSize: 64, color: C.white, marginTop: 12}}>
                KHOẢN VAY 15 – 25 NĂM
              </div>

              {/* Visual Timeline Bar */}
              <div style={{
                marginTop: 70, height: 116, width: '100%', borderRadius: 14, overflow: 'hidden',
                display: 'flex', border: '3px solid rgba(255,255,255,0.28)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.75)',
              }}>
                <div style={{
                  width: '14%', background: C.teal,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: mono, fontWeight: 900, fontSize: 26, color: '#060a12',
                }}>1–3N</div>
                <div style={{
                  width: `${86 * tlFill}%`, background: C.red,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: mono, fontWeight: 900, fontSize: 38, color: C.white, whiteSpace: 'nowrap', overflow: 'hidden',
                }}>
                  {tlFill > 0.4 ? 'LÃI SUẤT THẢ NỔI (PHẦN DÀI NHẤT)' : ''}
                </div>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: font, fontSize: 26, color: C.mute}}>
                <span>Ưu đãi ban đầu</span>
                <span style={{color: C.red, fontWeight: 800}}>85% thời gian trả nợ</span>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 4: 4-Point Checklist + Shield & Key Icons (s10-s12) */}
        {s4Op > 0.01 && (
          <AbsoluteFill style={{opacity: s4Op}}>
            <div style={{position: 'absolute', top: 290, left: 60, right: 60}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 36}}>
                <LineIcon name="shield" at={S.s10} size={100} color={C.teal} />
                <div>
                  <div style={{fontFamily: mono, fontSize: 24, color: C.teal, letterSpacing: 2}}>SOI KỸ TRƯỚC KHI KÝ</div>
                  <div style={{fontFamily: font, fontWeight: 900, fontSize: 48, color: C.white}}>4 ĐIỀU KHOẢN QUYẾT ĐỊNH</div>
                </div>
              </div>

              {checks.map((c, idx) => {
                const k = ramp(f, c.at, 12);
                return (
                  <div key={idx} style={{
                    opacity: k, transform: `translateX(${(1 - k) * 40}px)`,
                    background: 'rgba(13,18,28,0.88)', borderLeft: `6px solid ${C.amber}`,
                    borderRadius: 10, padding: '22px 28px', marginBottom: 20,
                    fontFamily: font, fontWeight: 800, fontSize: 34, color: C.white,
                    boxShadow: '0 14px 36px rgba(0,0,0,0.6)',
                  }}>
                    {c.t}
                  </div>
                );
              })}

              {/* Closing Thesis + Key Icon */}
              {f >= S.s12 && (
                <div style={{
                  marginTop: 44, opacity: ramp(f, S.s12, 14),
                  display: 'flex', alignItems: 'center', gap: 24,
                  background: 'rgba(245,176,65,0.14)', border: `2px solid ${C.amber}`,
                  borderRadius: 14, padding: '24px 28px',
                }}>
                  <LineIcon name="key" at={S.s12} size={84} color={C.amber} />
                  <div style={{fontFamily: font, fontWeight: 900, fontSize: 32, color: C.white, lineHeight: 1.35}}>
                    Lãi ban đầu chỉ <span style={{color: C.teal}}>mở cửa</span> — dòng tiền 15 năm mới <span style={{color: C.amber}}>giữ được nhà</span>.
                  </div>
                </div>
              )}
            </div>
          </AbsoluteFill>
        )}
      </ParallaxWorld>

      {/* Top Documentary Header */}
      <div style={{
        position: 'absolute', top: 72, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: 14,
      }}>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: C.white}}>GÓC NHÌN ĐA CHIỀU</div>
        <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>TIỀN PHONG · 12/2026</div>
      </div>

      {/* Footer Attribution */}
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
        {at: S.s11 + 8, sfx: 'click', v: 0.25},
        {at: S.s11 + 36, sfx: 'click', v: 0.25},
        {at: S.s11 + 64, sfx: 'click', v: 0.25},
        {at: S.s11 + 90, sfx: 'click', v: 0.25},
        {at: S.s12, sfx: 'coin', v: 0.32},
      ].map((x, idx) => (
        <Sequence key={`fx-${idx}`} from={x.at} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${x.sfx}.wav`)} volume={x.v} />
        </Sequence>
      ))}
      {ST.lines.map((l, i) => (
        <Sequence key={l.id} from={Math.round(START[i] * FPS)}>
          <Audio src={staticFile(`${VOICE_DIR}/${l.id}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
