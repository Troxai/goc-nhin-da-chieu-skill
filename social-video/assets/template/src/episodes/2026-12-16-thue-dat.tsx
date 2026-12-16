import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import ST from '../../public/episodes/2026-12-16-thue-dat/voice/timing.json';
import {C, LineIcon, cl, font, mono, ramp} from '../engine/FlagshipEngine';

const FPS = 30;
const DIR = 'episodes/2026-12-16-thue-dat';
const LINES = ST.lines.map((l, i) => l.dur + 0.16 + (i === ST.lines.length - 1 ? 0.5 : 0));
const START = LINES.reduce<number[]>((a, d, i) => [...a, i ? a[i - 1] + LINES[i - 1] : 0], []);
const S: Record<string, number> = {};
ST.lines.forEach((l, i) => { S[l.id] = Math.round(START[i] * FPS); });

// CTA starts right when s12 (voiced CTA) begins!
const CTA_START = S.s12;
const END_VOICE = Math.round((START[START.length - 1] + LINES[LINES.length - 1]) * FPS);
export const TOTAL = END_VOICE + 36; // +1.2s clean hold after voice CTA

const PhotoBg: React.FC<{src: string; from: number; to: number; dim?: number}> = ({src, from, to, dim = 0.56}) => {
  const f = useCurrentFrame();
  if (f < from - 10 || f > to + 10) return null;
  const op = ramp(f, from - 6, 12) * interpolate(f, [to - 8, to + 4], [1, 0], cl);
  const sc = interpolate(f, [from, to], [1.0, 1.12], cl);
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sc})`}} />
      <AbsoluteFill style={{background: `rgba(7, 10, 16, ${dim})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,10,16,0.78) 0%, rgba(7,10,16,0.24) 45%, rgba(7,10,16,0.9) 100%)'}} />
    </AbsoluteFill>
  );
};

export const ThueDat2027: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  const musicVol = (() => {
    const d1 = interpolate(f, [S.s06 - 8, S.s06 + 4, S.s06 + 34, S.s06 + 48], [1, 0.25, 0.25, 1], cl);
    const outroSwell = interpolate(f, [CTA_START, CTA_START + 20, TOTAL - 18, TOTAL], [1, 1.35, 1.35, 0.1], cl);
    return 0.14 * d1 * outroSwell;
  })();

  const s1Op = ramp(f, S.s01, 10) * interpolate(f, [S.s03 - 10, S.s03 + 4], [1, 0], cl);
  const s2Op = ramp(f, S.s03, 12) * interpolate(f, [S.s06 - 10, S.s06 + 4], [1, 0], cl);
  const s3Op = ramp(f, S.s06, 12) * interpolate(f, [S.s09 - 10, S.s09 + 4], [1, 0], cl);
  const s4Op = ramp(f, S.s09, 12) * interpolate(f, [CTA_START - 10, CTA_START + 4], [1, 0], cl);
  const ctaOp = ramp(f, CTA_START, 14);

  const popHook = f >= S.s02 ? spring({frame: f - S.s02, fps, config: {damping: 12, stiffness: 130}}) : 0;
  const cycleBar = ramp(f, S.s04, 24);
  const horeaPop = f >= S.s07 ? spring({frame: f - S.s07, fps, config: {damping: 12, stiffness: 130}}) : 0;
  const hkdPop = f >= S.s10 ? spring({frame: f - S.s10, fps, config: {damping: 12, stiffness: 130}}) : 0;

  return (
    <AbsoluteFill style={{background: '#080b12', overflow: 'hidden'}}>
      {/* DYNAMIC EDITORIAL BACKGROUNDS — unique 35mm photography per beat */}
      <PhotoBg src={`${DIR}/img/vacant_land.jpg`} from={S.s01} to={S.s03} dim={0.55} />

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

      <PhotoBg src={`${DIR}/img/tax_law.jpg`} from={S.s06} to={S.s09} dim={0.58} />
      <PhotoBg src={`${DIR}/img/family_street.jpg`} from={S.s09} to={CTA_START} dim={0.58} />

      {/* SCENE 1: Hook — Thuế đất bỏ hoang 0,2% từ 1/7/2027 */}
      {s1Op > 0.01 && (
        <AbsoluteFill style={{opacity: s1Op}}>
          <div style={{position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center'}}>
            <div style={{
              display: 'inline-block', background: C.red, color: C.white,
              fontFamily: mono, fontWeight: 900, fontSize: 24, padding: '8px 20px', borderRadius: 6, letterSpacing: 1.5,
            }}>CHÍNH SÁCH THUẾ MỚI · 16/12/2026</div>

            <div style={{
              fontFamily: font, fontWeight: 900, fontSize: 66, color: C.white,
              marginTop: 42, lineHeight: 1.12, textShadow: '0 12px 32px rgba(0,0,0,0.85)',
            }}>
              THUẾ ĐẤT BỎ HOANG
            </div>

            <div style={{
              fontFamily: mono, fontWeight: 900, fontSize: 168, color: C.amber,
              lineHeight: 1.0, marginTop: 18, textShadow: '0 16px 40px rgba(0,0,0,0.9)',
            }}>
              0,2%
            </div>

            <div style={{
              marginTop: 34, transform: `scale(${0.85 + 0.15 * popHook})`, opacity: popHook,
              display: 'inline-block', background: 'rgba(15,23,42,0.86)', border: `2px solid ${C.amber}`,
              borderRadius: 16, padding: '18px 34px',
            }}>
              <div style={{fontFamily: mono, fontWeight: 900, fontSize: 38, color: C.white}}>HIỆU LỰC TỪ 01/07/2027</div>
              <div style={{fontFamily: font, fontSize: 26, color: C.amber, marginTop: 6}}>Mua 1 nền nhà để dành có bị đánh thuế?</div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 2: Luật thuế sửa đổi & Chu kỳ 5 năm -> 3 năm */}
      {s2Op > 0.01 && (
        <AbsoluteFill style={{opacity: s2Op}}>
          <div style={{position: 'absolute', top: 240, left: 60, right: 60}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <LineIcon type="scale" size={56} color={C.amber} startFrame={S.s03} />
              <div>
                <div style={{fontFamily: mono, fontSize: 22, color: C.amber, letterSpacing: 1.5}}>QUỐC HỘI THÔNG QUA · 20/11/2026</div>
                <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, color: C.white}}>2 ĐIỂM THAY ĐỔI CỐT LÕI</div>
              </div>
            </div>

            {/* Card 1: 0,2% */}
            <div style={{
              marginTop: 44, background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.14)',
              borderLeft: `6px solid ${C.red}`, borderRadius: 16, padding: '28px 32px',
            }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                  <div style={{fontFamily: font, fontWeight: 800, fontSize: 34, color: C.white}}>Đất bỏ hoang</div>
                  <div style={{fontFamily: font, fontSize: 24, color: 'rgba(248,250,252,0.7)', marginTop: 6}}>Áp dụng từ ngày 01/07/2027</div>
                </div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 72, color: C.red}}>0,2%</div>
              </div>
            </div>

            {/* Card 2: Cycle 5 -> 3 years */}
            <div style={{
              marginTop: 32, background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.14)',
              borderLeft: `6px solid ${C.amber}`, borderRadius: 16, padding: '28px 32px',
            }}>
              <div style={{fontFamily: font, fontWeight: 800, fontSize: 34, color: C.white}}>Chu kỳ ổn định giá đất tính thuế</div>
              <div style={{fontFamily: font, fontSize: 24, color: 'rgba(248,250,252,0.7)', marginTop: 6}}>Từ năm 2028 — bám sát giá thị trường nhanh hơn</div>

              <div style={{marginTop: 28}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 26, color: 'rgba(248,250,252,0.65)', marginBottom: 8}}>
                  <span>TRƯỚC ĐÂY</span><span>5 NĂM</span>
                </div>
                <div style={{height: 22, background: 'rgba(255,255,255,0.12)', borderRadius: 11, overflow: 'hidden'}}>
                  <div style={{width: `${100 * cycleBar}%`, height: '100%', background: '#64748b', borderRadius: 11}} />
                </div>

                <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 28, fontWeight: 900, color: C.amber, marginTop: 22, marginBottom: 8}}>
                  <span>TỪ NĂM 2028</span><span>3 NĂM</span>
                </div>
                <div style={{height: 26, background: 'rgba(255,255,255,0.12)', borderRadius: 13, overflow: 'hidden'}}>
                  <div style={{width: `${60 * cycleBar}%`, height: '100%', background: C.amber, borderRadius: 13}} />
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 3: HoREA đề xuất ân hạn 3–5 năm cho người có 1 nền nhà */}
      {s3Op > 0.01 && (
        <AbsoluteFill style={{opacity: s3Op}}>
          <div style={{position: 'absolute', top: 270, left: 60, right: 60}}>
            <div style={{
              display: 'inline-block', background: C.teal, color: '#070a10',
              fontFamily: mono, fontWeight: 900, fontSize: 24, padding: '8px 20px', borderRadius: 6,
            }}>KIẾN NGHỊ CỦA HoREA · 16/12/2026</div>

            <div style={{
              fontFamily: font, fontWeight: 900, fontSize: 52, color: C.white,
              marginTop: 26, lineHeight: 1.18, textShadow: '0 10px 28px rgba(0,0,0,0.85)',
            }}>
              Tách bạch ĐẦU CƠ với NGƯỜI MUA Ở THỰC
            </div>

            <div style={{
              marginTop: 42, display: 'flex', flexDirection: 'column', gap: 24,
              transform: `scale(${0.92 + 0.08 * horeaPop})`, opacity: 0.35 + 0.65 * horeaPop,
            }}>
              <div style={{
                background: 'rgba(15,23,42,0.88)', border: `2px solid ${C.teal}`,
                borderRadius: 18, padding: '28px 32px',
              }}>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 26, color: C.teal}}>ĐỀ XUẤT ÂN HẠN</div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 82, color: C.white, lineHeight: 1.05, marginTop: 8}}>3 – 5 NĂM</div>
                <div style={{fontFamily: font, fontSize: 28, color: 'rgba(248,250,252,0.88)', marginTop: 10}}>
                  Cho người dân chỉ sở hữu <b>duy nhất 1 nền nhà</b> chưa đủ tài chính xây dựng hoặc vướng thủ tục.
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 4: Phân hóa chính sách thuế 2026–2027 */}
      {s4Op > 0.01 && (
        <AbsoluteFill style={{opacity: s4Op}}>
          <div style={{position: 'absolute', top: 250, left: 60, right: 60}}>
            <div style={{
              display: 'inline-block', background: C.amber, color: '#070a10',
              fontFamily: mono, fontWeight: 900, fontSize: 24, padding: '8px 20px', borderRadius: 6,
            }}>BỨC TRANH CHÍNH SÁCH 2026–2027</div>

            <div style={{
              fontFamily: font, fontWeight: 900, fontSize: 48, color: C.white,
              marginTop: 24, lineHeight: 1.2, textShadow: '0 10px 28px rgba(0,0,0,0.85)',
            }}>
              Dòng tiền hướng về sản xuất kinh doanh
            </div>

            <div style={{display: 'flex', gap: 22, marginTop: 42}}>
              <div style={{
                flex: 1, background: 'rgba(15,23,42,0.88)', border: `2px solid ${C.red}`,
                borderRadius: 18, padding: '26px 24px',
              }}>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 22, color: C.red}}>SIẾT CHẶT</div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 64, color: C.white, marginTop: 12}}>0,2%</div>
                <div style={{fontFamily: font, fontSize: 24, color: 'rgba(248,250,252,0.85)', marginTop: 10}}>
                  Đất bỏ hoang không khai thác (từ 1/7/2027)
                </div>
              </div>

              <div style={{
                flex: 1, background: 'rgba(15,23,42,0.88)', border: `2px solid ${C.teal}`,
                borderRadius: 18, padding: '26px 24px',
                transform: `scale(${0.92 + 0.08 * hkdPop})`, opacity: 0.35 + 0.65 * hkdPop,
              }}>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 22, color: C.teal}}>HỖ TRỢ · NĐ 398</div>
                <div style={{fontFamily: mono, fontWeight: 900, fontSize: 64, color: C.teal, marginTop: 12}}>-30%</div>
                <div style={{fontFamily: font, fontSize: 24, color: 'rgba(248,250,252,0.85)', marginTop: 10}}>
                  Giảm thuế cho hộ KD doanh thu ≤ 10 tỷ/năm
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCENE 5: VOICED CTA OUTRO (Synced with s12.wav) */}
      {ctaOp > 0.01 && (
        <AbsoluteFill style={{
          opacity: ctaOp,
          background: 'radial-gradient(circle at 50% 35%, #162033 0%, #070a10 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '0 72px', textAlign: 'center',
        }}>
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 44, letterSpacing: 4, color: C.white}}>
            GÓC NHÌN ĐA CHIỀU
          </div>
          <div style={{width: 120, height: 4, background: C.amber, margin: '24px 0 36px'}} />
          <div style={{fontFamily: font, fontWeight: 800, fontSize: 42, color: C.white, lineHeight: 1.35}}>
            Đề xuất ân hạn 3–5 năm cho người có 1 nền nhà có hợp lý không?
          </div>
          <div style={{fontFamily: font, fontSize: 30, color: 'rgba(248,250,252,0.78)', marginTop: 22}}>
            Để lại bình luận bên dưới nhé!
          </div>
          <div style={{
            marginTop: 48, background: C.amber, color: '#070a10',
            fontFamily: mono, fontWeight: 900, fontSize: 28, padding: '18px 40px',
            borderRadius: 50, boxShadow: '0 14px 40px rgba(245,176,65,0.4)',
          }}>
            THEO DÕI KÊNH · 08:00 &amp; 19:00 MỖI NGÀY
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
          <div style={{fontFamily: mono, fontSize: 22, color: C.amber}}>CHÍNH SÁCH · 16/12/2026</div>
        </div>
      )}

      {/* Footer Disclaimer */}
      <div style={{
        position: 'absolute', bottom: 252, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between',
        fontFamily: font, fontSize: 19, color: 'rgba(248,250,252,0.45)',
      }}>
        <span>Nguồn: Dân Trí, VnExpress, CafeF, Chinhphu.vn</span>
        <span>Thông tin tham khảo, không phải khuyến nghị đầu tư</span>
      </div>

      {/* Multi-Layer Sound Design */}
      <Audio src={staticFile('board-music.m4a')} volume={musicVol} />
      {[
        {at: S.s02, sfx: 'thud', v: 0.42},
        {at: S.s03, sfx: 'whoosh', v: 0.34},
        {at: S.s04, sfx: 'click', v: 0.28},
        {at: S.s06, sfx: 'whip', v: 0.36},
        {at: S.s07, sfx: 'marker', v: 0.38},
        {at: S.s09, sfx: 'whoosh', v: 0.34},
        {at: S.s10, sfx: 'click', v: 0.30},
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
