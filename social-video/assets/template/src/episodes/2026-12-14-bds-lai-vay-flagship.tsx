import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import ST from '../../public/episodes/2026-12-14-bds-lai-vay/voice/timing.json';
import {C, ParallaxWorld, cl, easeInOut, font, mono, ramp} from '../engine/FlagshipEngine';

const FPS = 30;
const DIR = 'episodes/2026-12-14-bds-lai-vay';
const LINES = ST.lines.map((l, i) => l.dur + 0.18 + (i === ST.lines.length - 1 ? 1.4 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });
export const TOTAL = Math.round((START[START.length - 1] + LINES[LINES.length - 1] + 0.8) * FPS);

/* ---------- Match-Cut Hero: "3,99%" morphs from giant hook into Chart Bar #1 ---------- */
const Morph399: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f > S.s07 + 8) return null;

  // Phase 1 (s01): Giant center hero -> Phase 2 (s02-s03): parked top-left subtle -> Phase 3 (s04-s06): morphs into Bar #1 of Bank Chart!
  const pop = spring({frame: f - S.s01, fps, config: {damping: 12, stiffness: 120}});
  const toCorner = interpolate(f, [S.s02 - 10, S.s02 + 12], [0, 1], {...cl, easing: easeInOut});
  const toChart = interpolate(f, [S.s04 - 10, S.s04 + 14], [0, 1], {...cl, easing: easeInOut});
  const fadeOut = interpolate(f, [S.s07 - 8, S.s07 + 4], [1, 0], cl);

  const x = interpolate(toChart, [0, 1], [interpolate(toCorner, [0, 1], [540, 210]), 165]);
  const y = interpolate(toChart, [0, 1], [interpolate(toCorner, [0, 1], [660, 240]), 1020]);
  const sc = interpolate(toChart, [0, 1], [interpolate(toCorner, [0, 1], [0.6 + 0.4 * pop, 0.28]), 0.24]);

  const slash = ramp(f, S.s01 + 48, 12) * (1 - toCorner);
  const stampOp = ramp(f, S.s01 + 56, 10) * (1 - toCorner);

  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc})`, opacity: fadeOut, zIndex: 20}}>
      <div style={{position: 'relative', textAlign: 'center'}}>
        <div style={{fontFamily: mono, fontWeight: 900, fontSize: 196, color: toChart > 0.5 ? C.teal : C.white, lineHeight: 1, textShadow: '0 18px 40px rgba(0,0,0,0.85)'}}>
          3,99%
        </div>
        {slash > 0.01 && (
          <svg width="700" height="220" style={{position: 'absolute', left: -30, top: -10, overflow: 'visible'}}>
            <line x1="10" y1="190" x2={10 + 660 * slash} y2={190 - 175 * slash} stroke={C.red} strokeWidth={18} strokeLinecap="round" />
          </svg>
        )}
        {stampOp > 0.01 && (
          <div style={{
            marginTop: 24, display: 'inline-block', opacity: stampOp,
            border: `5px solid ${C.red}`, color: C.red, background: 'rgba(239,68,68,0.14)',
            fontFamily: font, fontWeight: 900, fontSize: 44, letterSpacing: 3,
            padding: '10px 28px', borderRadius: 8, transform: 'rotate(-3.5deg)',
          }}>
            CHỈ LÀ LỚP VỎ NGẮN HẠN
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- Main Flagship Composition ---------- */
export const BdsLaiVayFlagship: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Continuous 2.5D Parallax Camera Path across the episode
  const camX = interpolate(f, [0, S.s02, S.s04, S.s07, S.s10, TOTAL], [0, 60, -40, 50, -30, 0], cl);
  const camY = interpolate(f, [0, S.s02, S.s04, S.s07, S.s10, TOTAL], [0, -40, 30, -50, 20, 0], cl);
  const dim = interpolate(f, [0, S.s02, S.s04, S.s07, S.s10], [0.62, 0.34, 0.72, 0.66, 0.62], cl);

  // Dynamic Music Ducking (dramatic dip at s04 twist and s08 25tr punchline!)
  const musicVol = (() => {
    const dip1 = interpolate(f, [S.s04 - 8, S.s04 + 4, S.s04 + 34, S.s04 + 48], [1, 0.25, 0.25, 1], cl);
    const dip2 = interpolate(f, [S.s08 - 8, S.s08 + 4, S.s08 + 38, S.s08 + 52], [1, 0.25, 0.25, 1], cl);
    return 0.14 * dip1 * dip2;
  })();

  // Scene 2 (s02-s03) Blueprint & Price
  const s2Op = ramp(f, S.s02, 12) * interpolate(f, [S.s04 - 10, S.s04 + 4], [1, 0], cl);
  const bpDraw = ramp(f, S.s02 + 6, 30);
  const price69 = Math.round(interpolate(f, [S.s02 + 20, S.s02 + 60], [0, 69], cl));
  const total48 = interpolate(f, [S.s03, S.s03 + 28], [0, 4.8], cl);

  // Scene 3 (s04-s06) Bank Rate Race
  const s3Op = ramp(f, S.s04, 12) * interpolate(f, [S.s07 - 10, S.s07 + 4], [1, 0], cl);
  const bars = [
    {label: 'Quảng cáo', sub: 'ngắn hạn', val: 3.99, txt: '', color: C.teal, at: S.s04 + 6},
    {label: 'ACB', sub: '12–24T', val: 8.8, txt: '8,8%', color: C.amber, at: S.s06},
    {label: 'VCB / BIDV', sub: '12–24T', val: 10.0, txt: '9–10%', color: C.red, at: S.s05 + 10},
    {label: 'Sacombank', sub: 'khởi điểm', val: 10.35, txt: '10,35%', color: C.red, at: S.s06 + 48},
  ];

  // Scene 4 (s07-s09) 25tr/month Odometer
  const s4Op = ramp(f, S.s07, 12) * interpolate(f, [S.s10 - 10, S.s10 + 4], [1, 0], cl);
  const interest25 = Math.round(interpolate(f, [S.s08, S.s08 + 40], [0, 25], cl));
  const shock = f >= S.s09 ? spring({frame: f - S.s09, fps, config: {damping: 12, stiffness: 130}}) : 0;

  // Scene 5 (s10-s13) Bright Spots + 40% Income Slice
  const s5Op = ramp(f, S.s10, 12);
  const slice = ramp(f, S.s12 + 12, 26);

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <ParallaxWorld dir={DIR} total={TOTAL} midAt={S.s02} closeAt={S.s07} camX={camX} camY={camY} dim={dim}>
        {/* Match-Cut 3,99% Element */}
        <Morph399 />

        {/* SCENE 1 Question (s01) */}
        {f < S.s02 + 4 && (
          <div style={{
            position: 'absolute', top: 1040, left: 60, right: 60, textAlign: 'center',
            opacity: ramp(f, S.s01 + 84, 12) * interpolate(f, [S.s02 - 8, S.s02 + 2], [1, 0], cl),
          }}>
            <div style={{fontFamily: font, fontWeight: 900, fontSize: 54, color: C.amber, lineHeight: 1.25}}>
              VÌ SAO SỨC MUA CĂN HỘ<br />TP.HCM VẪN YẾU?
            </div>
          </div>
        )}

        {/* SCENE 2: Blueprint on Real Esri TP.HCM (s02-s03) */}
        {s2Op > 0.01 && (
          <AbsoluteFill style={{opacity: s2Op}}>
            <div style={{position: 'absolute', left: 540, top: 680, transform: 'translate(-50%, -50%)'}}>
              <svg width="440" height="310" style={{overflow: 'visible'}}>
                <rect x="10" y="10" width="420" height="290" rx="6" fill="rgba(245,176,65,0.14)" stroke={C.amber} strokeWidth="5" strokeDasharray="1420" strokeDashoffset={1420 * (1 - bpDraw)} />
                <line x1="220" y1="10" x2="220" y2={10 + 185 * bpDraw} stroke={C.amber} strokeWidth="3" strokeDasharray="8 6" />
                <line x1="10" y1="195" x2={10 + 420 * bpDraw} y2="195" stroke={C.amber} strokeWidth="3" strokeDasharray="8 6" />
                <text x="220" y="118" textAnchor="middle" fill={C.white} fontFamily={mono} fontWeight="900" fontSize="58" opacity={bpDraw}>70 m²</text>
                <text x="220" y="258" textAnchor="middle" fill={C.amber} fontFamily={font} fontWeight="800" fontSize="28" opacity={bpDraw}>SƠ CẤP TP.HCM · DKRA</text>
              </svg>
            </div>
            <div style={{position: 'absolute', top: 960, left: 60, right: 60, textAlign: 'center'}}>
              <div style={{fontFamily: mono, fontWeight: 900, fontSize: 118, color: C.amber, lineHeight: 1, textShadow: '0 14px 30px rgba(0,0,0,0.8)'}}>
                {price69} TRIỆU<span style={{fontSize: 54}}>/m²</span>
              </div>
              {f >= S.s03 && (
                <div style={{marginTop: 22, fontFamily: font, fontWeight: 900, fontSize: 68, color: C.white}}>
                  ≈ {total48.toFixed(1).replace('.', ',')} TỶ ĐỒNG
                </div>
              )}
              <div style={{
                marginTop: 36, opacity: ramp(f, S.s03 + 46, 12),
                display: 'inline-block', background: 'rgba(20,184,166,0.18)', border: `2px solid ${C.teal}`,
                borderRadius: 10, padding: '12px 26px', fontFamily: font, fontWeight: 800, fontSize: 32, color: C.teal,
              }}>
                Thứ cấp đã hạ về ~60 triệu/m² (CBRE)
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 3: Bank Rate Columns growing on cue (s04-s06) */}
        {s3Op > 0.01 && (
          <AbsoluteFill style={{opacity: s3Op}}>
            <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center'}}>
              <div style={{fontFamily: mono, fontSize: 26, color: C.amber, letterSpacing: 2}}>LÃI SUẤT CỐ ĐỊNH THỰC TẾ</div>
              <div style={{fontFamily: font, fontWeight: 900, fontSize: 54, color: C.white, marginTop: 10}}>SAU LỚP VỎ ƯU ĐÃI</div>
            </div>
            <div style={{
              position: 'absolute', left: 60, right: 60, top: 600, height: 760,
              display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
              borderBottom: '3px solid rgba(255,255,255,0.28)', paddingBottom: 16,
            }}>
              {bars.map((b, i) => {
                const sp = f >= b.at ? spring({frame: f - b.at, fps, config: {damping: 13, stiffness: 110}}) : 0;
                const h = sp * (b.val / 11.5) * 620;
                return (
                  <div key={i} style={{width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                    <div style={{fontFamily: mono, fontWeight: 900, fontSize: 38, color: b.color, marginBottom: 12, opacity: sp}}>{b.txt}</div>
                    <div style={{
                      width: 128, height: h, background: `linear-gradient(180deg, ${b.color}, rgba(15,23,42,0.45))`,
                      borderRadius: '10px 10px 0 0', borderTop: `4px solid ${C.white}`,
                      boxShadow: `0 0 36px ${b.color}55`,
                    }} />
                    <div style={{fontFamily: font, fontWeight: 900, fontSize: 26, color: C.white, marginTop: 16}}>{b.label}</div>
                    <div style={{fontFamily: font, fontSize: 21, color: C.mute}}>{b.sub}</div>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 4: 25tr/month Odometer & +1% Shockwave (s07-s09) */}
        {s4Op > 0.01 && (
          <AbsoluteFill style={{opacity: s4Op}}>
            <div style={{position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center'}}>
              <div style={{fontFamily: mono, fontSize: 28, color: C.amber, letterSpacing: 2}}>VAY 3 TỶ ĐỒNG · LÃI 10%/NĂM</div>
              <div style={{marginTop: 52, fontFamily: mono, fontWeight: 900, fontSize: 168, color: C.red, lineHeight: 1, textShadow: '0 16px 40px rgba(239,68,68,0.4)'}}>
                ~{interest25} <span style={{fontSize: 64}}>TR</span>
              </div>
              <div style={{fontFamily: font, fontWeight: 900, fontSize: 46, color: C.white, marginTop: 14}}>RIÊNG TIỀN LÃI MỖI THÁNG</div>
              <div style={{fontFamily: font, fontSize: 32, color: C.mute, marginTop: 10}}>(Chưa tính tiền gốc phải trả)</div>

              <div style={{
                marginTop: 96, opacity: shock, transform: `scale(${0.8 + 0.2 * shock})`,
                background: 'rgba(239,68,68,0.16)', border: `3px solid ${C.red}`,
                borderRadius: 16, padding: '28px 34px',
              }}>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 48, color: C.red}}>MỖI +1% LÃI THẢ NỔI</div>
                <div style={{fontFamily: font, fontWeight: 900, fontSize: 56, color: C.white, marginTop: 8}}>+30 TRIỆU TIỀN LÃI / NĂM</div>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* SCENE 5: Bright Spots + Visual 40% Income Slice (s10-s13) */}
        {s5Op > 0.01 && (
          <AbsoluteFill style={{opacity: s5Op}}>
            <div style={{
              position: 'absolute', top: 310, left: 60, right: 60,
              opacity: interpolate(f, [S.s12 - 8, S.s12 + 6], [1, 0.28], cl),
            }}>
              <div style={{fontFamily: mono, fontSize: 26, color: C.teal, letterSpacing: 2, marginBottom: 18}}>MẶT KHÁC · ĐIỂM SÁNG THỊ TRƯỜNG</div>
              <div style={{display: 'flex', gap: 20}}>
                <div style={{flex: 1, background: 'rgba(20,184,166,0.16)', border: `2px solid ${C.teal}`, borderRadius: 14, padding: 26}}>
                  <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.teal}}>&lt; 50 TR/m²</div>
                  <div style={{fontFamily: font, fontWeight: 700, fontSize: 26, color: C.white, marginTop: 8}}>Vẫn giữ lực mua thực</div>
                </div>
                <div style={{flex: 1, background: 'rgba(20,184,166,0.16)', border: `2px solid ${C.teal}`, borderRadius: 14, padding: 26}}>
                  <div style={{fontFamily: mono, fontWeight: 900, fontSize: 44, color: C.teal}}>6,5%/NĂM</div>
                  <div style={{fontFamily: font, fontWeight: 700, fontSize: 26, color: C.white, marginTop: 8}}>NOXH &lt; 35t (Agribank)</div>
                </div>
              </div>
            </div>

            <div style={{position: 'absolute', top: 820, left: 60, right: 60, opacity: ramp(f, S.s12, 14)}}>
              <div style={{fontFamily: mono, fontSize: 26, color: C.amber, letterSpacing: 2, textAlign: 'center'}}>NGUYÊN TẮC AN TOÀN DÒNG TIỀN</div>
              <div style={{fontFamily: font, fontWeight: 900, fontSize: 52, color: C.white, textAlign: 'center', marginTop: 10, marginBottom: 44}}>
                GỐC + LÃI ≤ 40% THU NHẬP
              </div>
              <div style={{
                height: 116, width: '100%', borderRadius: 14, overflow: 'hidden',
                display: 'flex', border: '3px solid rgba(255,255,255,0.28)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
              }}>
                <div style={{
                  width: `${40 * slice}%`, background: C.red,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: mono, fontWeight: 900, fontSize: 38, color: C.white, whiteSpace: 'nowrap', overflow: 'hidden',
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
        <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>TP.HCM · 10.7769°N</div>
      </div>

      {/* Footer Attribution */}
      <div style={{
        position: 'absolute', bottom: 252, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 20, color: 'rgba(248,250,252,0.45)',
      }}>
        <span>Ảnh vệ tinh: Esri · TP. Hồ Chí Minh</span>
        <span>Thông tin tham khảo, không phải khuyến nghị đầu tư</span>
      </div>

      {/* Multi-Layer Sound Design */}
      <Audio src={staticFile('board-music.m4a')} volume={musicVol} />
      {[
        {at: S.s01 + 48, sfx: 'marker', v: 0.4},
        {at: S.s01 + 56, sfx: 'thud', v: 0.45},
        {at: S.s02, sfx: 'whoosh', v: 0.35},
        {at: S.s02 + 24, sfx: 'coin', v: 0.25},
        {at: S.s04, sfx: 'whip', v: 0.38},
        {at: S.s05 + 10, sfx: 'click', v: 0.3},
        {at: S.s06, sfx: 'click', v: 0.3},
        {at: S.s06 + 48, sfx: 'click', v: 0.3},
        {at: S.s07, sfx: 'whoosh', v: 0.35},
        {at: S.s08, sfx: 'coin', v: 0.32},
        {at: S.s09, sfx: 'thud', v: 0.42},
        {at: S.s12 + 12, sfx: 'marker', v: 0.38},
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
