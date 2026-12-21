import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

/* =========================================================================
   GÓC NHÌN ĐA CHIỀU — "GNDC EDITORIAL MIX" 30-SECOND DEMO (900 frames @ 30fps)
   Unifies 6 journalism/editorial visual languages under ONE brand system:
   1. Swiss Kinetic Typography      (0.0s –  4.7s | Hook)
   2. Editorial Quote Highlighter   (4.7s –  9.4s | Press Clipping)
   3. Vox Halftone & Relief Focus   (9.4s – 14.1s | Context / Zoom Loupe)
   4. PolyMatter Vector Economics   (14.1s – 18.8s | Data Comparison)
   5. Receipt Expose Scroll         (18.8s – 23.5s | Itemized Breakdown)
   6. Magnates Evidence Corkboard   (23.5s – 28.2s | Counterpoint / Mặt Khác)
   +  Official GNDC Outro           (28.2s – 30.0s)
   Zero Three.js, zero feTurbulence -> razor-sharp 1080x1920 & ultra-fast render.
   ========================================================================= */

export const FPS = 30;
const SEG = 141; // 4.7s per style showcase
const OUTRO_LEN = 54; // 1.8s
export const TOTAL = SEG * 6 + OUTRO_LEN; // 900 frames = 30.0s

const C = {
  paper: '#F4F1EA',
  paperDark: '#E6E0D2',
  ink: '#11100E',
  charcoal: '#141311',
  cork: '#1D1713',
  olive: '#191F18',
  cream: '#EFE2C4',
  red: '#D6362B',
  orange: '#F28A1E',
  yellow: '#F5C43D',
  green: '#3CC98C',
  cobalt: '#2563EB',
  mute: '#7B7468',
  muteLight: '#A89F8F',
};

const sans = 'Inter, "DejaVu Sans", sans-serif';
const mono = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {
  const c = 1.5;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const ramp = (f: number, a: number, d: number, e = out3) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});

/* ---------- Shared Style Pill Badge (top-right, shows which of the 6 styles is active) ---------- */
const StyleBadge: React.FC<{num: string; label: string; darkBg?: boolean}> = ({num, label, darkBg = true}) => {
  const f = useCurrentFrame();
  const p = ramp(f, 2, 10);
  return (
    <div
      style={{
        position: 'absolute',
        top: 56,
        right: 48,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 20px',
        borderRadius: 999,
        background: darkBg ? 'rgba(20,19,17,.82)' : 'rgba(244,241,234,.92)',
        border: `2px solid ${darkBg ? 'rgba(242,138,30,.75)' : 'rgba(17,16,14,.25)'}`,
        opacity: p,
        transform: `translateY(${(1 - p) * -18}px)`,
      }}
    >
      <span style={{fontFamily: mono, fontSize: 22, fontWeight: 800, color: C.orange}}>{num}</span>
      <span style={{fontFamily: sans, fontSize: 21, fontWeight: 800, letterSpacing: 1.5, color: darkBg ? C.cream : C.ink}}>
        {label}
      </span>
    </div>
  );
};

/* ---------- Scene 1: SWISS KINETIC TYPOGRAPHY (Hook) ---------- */
const SceneSwissKinetic: React.FC = () => {
  const f = useCurrentFrame();
  const p1 = ramp(f, 4, 12);
  const p2 = ramp(f, 16, 14);
  const p3 = ramp(f, 34, 14, back);
  const p4 = ramp(f, 56, 16);
  const barW = ramp(f, 28, 18) * 960;

  return (
    <AbsoluteFill style={{background: C.paper, color: C.ink, overflow: 'hidden'}}>
      {/* 4-column Swiss grid lines */}
      {[180, 420, 660, 900].map((x) => (
        <div key={x} style={{position: 'absolute', left: x, top: 0, width: 1, height: 1920, background: 'rgba(17,16,14,.09)'}} />
      ))}
      {[320, 680, 1140, 1520].map((y) => (
        <div key={y} style={{position: 'absolute', left: 0, top: y, width: 1080, height: 1, background: 'rgba(17,16,14,.09)'}} />
      ))}

      <StyleBadge num="01/06" label="SWISS KINETIC · HOOK" darkBg={false} />

      {/* Top meta strip */}
      <div style={{position: 'absolute', left: 60, top: 245, fontFamily: mono, fontSize: 26, fontWeight: 700, letterSpacing: 4, color: C.mute, opacity: p1}}>
        SỐ ĐẶC BIỆT · CHỨNG KHOÁN · 21/12/2026
      </div>

      {/* Constructivist vermilion slab */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 320,
          width: barW,
          height: 18,
          background: C.red,
        }}
      />

      {/* Monumental brutalist headline */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 380,
          fontFamily: sans,
          fontSize: 162,
          fontWeight: 900,
          letterSpacing: -7,
          lineHeight: 0.94,
          color: C.ink,
          opacity: p1,
          transform: `translateY(${(1 - p1) * 70}px)`,
        }}
      >
        VN-INDEX
      </div>
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 545,
          fontFamily: sans,
          fontSize: 132,
          fontWeight: 900,
          letterSpacing: -5,
          lineHeight: 0.98,
          color: C.red,
          opacity: p2,
          transform: `translateX(${(1 - p2) * -80}px)`,
        }}
      >
        ĐÁY 9 THÁNG
      </div>

      {/* Constructivist data block */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 760,
          width: 960,
          display: 'flex',
          gap: 24,
          opacity: p3,
          transform: `scale(${0.9 + 0.1 * p3})`,
        }}
      >
        <div style={{flex: 1.3, background: C.ink, color: C.paper, padding: '38px 36px'}}>
          <div style={{fontFamily: mono, fontSize: 24, color: C.orange, letterSpacing: 3}}>ĐÓNG CỬA HOSE</div>
          <div style={{fontFamily: sans, fontSize: 122, fontWeight: 900, fontStyle: 'italic', letterSpacing: -4, marginTop: 8}}>
            1.618,66
          </div>
          <div style={{fontFamily: sans, fontSize: 32, fontWeight: 700, color: C.muteLight, marginTop: 6}}>
            Thấp nhất từ cuối tháng 3/2026
          </div>
        </div>
        <div style={{flex: 0.85, background: C.red, color: '#fff', padding: '38px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: mono, fontSize: 24, opacity: 0.85}}>TRONG PHIÊN</div>
          <div style={{fontFamily: sans, fontSize: 90, fontWeight: 900, fontStyle: 'italic', letterSpacing: -3, marginTop: 8}}>
            -24,67
          </div>
          <div style={{fontFamily: mono, fontSize: 32, fontWeight: 800, marginTop: 6}}>-1,50%</div>
        </div>
      </div>

      {/* Lower Swiss editorial thesis */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 1185,
          width: 960,
          borderLeft: `12px solid ${C.cobalt}`,
          paddingLeft: 32,
          opacity: p4,
          transform: `translateY(${(1 - p4) * 40}px)`,
        }}
      >
        <div style={{fontFamily: sans, fontSize: 48, fontWeight: 900, lineHeight: 1.22, color: C.ink}}>
          NHƯNG CON SỐ THẬT SỰ ĐÁNG LO KHÔNG NẰM Ở CÚ GIẢM HÔM NAY.
        </div>
        <div style={{fontFamily: mono, fontSize: 26, color: C.mute, marginTop: 18}}>
          → BÓC TÁCH DÒNG TIỀN TRONG 2 PHÚT
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scene 2: EDITORIAL QUOTE HIGHLIGHTER (Press Clipping) ---------- */
const SceneQuoteHighlighter: React.FC = () => {
  const f = useCurrentFrame();
  const cardIn = ramp(f, 0, 16);
  const hl1 = ramp(f, 24, 28); // amber marker sweep 1
  const hl2 = ramp(f, 62, 32); // emerald/orange marker sweep 2
  const stamp = ramp(f, 98, 12, back);
  const zoom = interpolate(f, [0, SEG], [0.97, 1.03], cl);

  return (
    <AbsoluteFill style={{background: '#221E1A', overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}}>
      <StyleBadge num="02/06" label="QUOTE HIGHLIGHTER · TRÍCH DẪN" darkBg />

      <div
        style={{
          width: 920,
          background: C.paper,
          color: C.ink,
          padding: '64px 58px 72px',
          boxShadow: '0 40px 90px rgba(0,0,0,.65)',
          transform: `scale(${zoom}) rotate(${-1.4 + cardIn * 0.6}deg) translateY(${(1 - cardIn) * 90}px)`,
          opacity: cardIn,
          position: 'relative',
        }}
      >
        {/* Newspaper masthead */}
        <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: `4px solid ${C.ink}`, paddingBottom: 18, marginBottom: 38}}>
          <div style={{fontFamily: sans, fontSize: 28, fontWeight: 900, letterSpacing: 4}}>BẢN TIN TÀI CHÍNH</div>
          <div style={{fontFamily: mono, fontSize: 24, fontWeight: 700, color: C.mute}}>21/12/2026</div>
        </div>

        {/* Highlighted quote paragraph */}
        <div style={{fontFamily: sans, fontSize: 52, fontWeight: 800, lineHeight: 1.48, color: '#1F1D1A'}}>
          <span>“Thống kê sàn HOSE cho thấy </span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, ${C.yellow} ${hl1 * 100}%, transparent ${hl1 * 100}%)`,
              padding: '2px 8px',
            }}
          >
            khối ngoại bán ròng 765 tỷ đồng
          </span>
          <span>, nhưng thực chất </span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(242,138,30,.55) ${hl2 * 100}%, transparent ${hl2 * 100}%)`,
              padding: '2px 8px',
            }}
          >
            riêng một mã VJC đã chiếm tới 68,6% qua giao dịch thỏa thuận
          </span>
          <span> — và cổ phiếu này vẫn đóng cửa tăng 3,6%.”</span>
        </div>

        {/* Bottom editorial margin note */}
        <div
          style={{
            marginTop: 52,
            paddingTop: 24,
            borderTop: '2px solid rgba(17,16,14,.18)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{fontFamily: mono, fontSize: 24, color: C.mute}}>NGUỒN: TỔNG HỢP HOSE · VIETNAMPLUS · SGGP</div>
          <div
            style={{
              background: C.red,
              color: '#fff',
              padding: '10px 22px',
              fontFamily: sans,
              fontSize: 28,
              fontWeight: 900,
              transform: `scale(${stamp}) rotate(-3deg)`,
            }}
          >
            ĐỌC KỸ SỐ LIỆU!
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scene 3: VOX HALFTONE & RELIEF FOCUS (Context / Zoom Loupe) ---------- */
const SceneVoxHalftone: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = ramp(f, 16, 26);
  const loupe = ramp(f, 44, 18, back);
  const tagIn = ramp(f, 68, 14);
  const panY = interpolate(f, [0, SEG], [25, -25], cl);

  return (
    <AbsoluteFill style={{background: C.charcoal, overflow: 'hidden'}}>
      {/* CSS Halftone dot pattern (zero SVG feTurbulence) */}
      <AbsoluteFill
        style={{
          opacity: 0.24,
          backgroundImage: 'radial-gradient(rgba(239,226,196,.65) 1.5px, transparent 1.5px)',
          backgroundSize: '18px 18px',
          transform: `translateY(${panY}px)`,
        }}
      />

      <StyleBadge num="03/06" label="VOX HALFTONE · PHÓNG TO" darkBg />

      {/* White-bordered editorial documentary frame */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 230,
          width: 940,
          height: 1120,
          background: '#1C1B18',
          border: '10px solid #F4F1EA',
          boxShadow: '0 30px 80px rgba(0,0,0,.6)',
          overflow: 'hidden',
        }}
      >
        {/* Stylized topographic contour lines */}
        <svg width="940" height="1120" viewBox="0 0 940 1120" style={{position: 'absolute', inset: 0, opacity: 0.35}}>
          {[140, 260, 390, 520, 660, 810, 960].map((y, i) => (
            <path
              key={y}
              d={`M0 ${y} Q 240 ${y - 60 + i * 12}, 480 ${y + 20} T 940 ${y - 30}`}
              fill="none"
              stroke="#EFE2C4"
              strokeWidth="2"
            />
          ))}
        </svg>

        {/* Yellow Vox editorial highlight sweep */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 430,
            width: `${sweep * 100}%`,
            height: 220,
            background: 'rgba(245,196,61,.22)',
            borderTop: `4px solid ${C.yellow}`,
            borderBottom: `4px solid ${C.yellow}`,
          }}
        />

        {/* Stylized skyline bars representing market liquidity zones */}
        <div style={{position: 'absolute', bottom: 0, left: 60, right: 60, height: 640, display: 'flex', alignItems: 'flex-end', gap: 18}}>
          {[0.95, 0.88, 0.8, 0.72, 0.65, 0.58, 0.49, 0.43, 0.38, 0.35].map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${h * 100}%`,
                background: i >= 7 ? C.yellow : 'rgba(239,226,196,.25)',
                borderTop: `4px solid ${i >= 7 ? '#fff' : C.muteLight}`,
              }}
            />
          ))}
        </div>

        {/* Circular Vox magnifier loupe */}
        <div
          style={{
            position: 'absolute',
            right: 70,
            top: 150,
            width: 390,
            height: 390,
            borderRadius: '50%',
            border: `8px solid ${C.yellow}`,
            background: '#141311',
            boxShadow: '0 20px 60px rgba(0,0,0,.75)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${loupe})`,
          }}
        >
          <div style={{fontFamily: mono, fontSize: 24, color: C.muteLight, letterSpacing: 2}}>THANH KHOẢN T12</div>
          <div style={{fontFamily: sans, fontSize: 108, fontWeight: 900, fontStyle: 'italic', color: C.yellow, lineHeight: 1}}>
            -61%
          </div>
          <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: C.cream, marginTop: 8}}>SO VỚI ĐỈNH T1</div>
        </div>

        {/* White leader line + black place tag */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 90,
            background: '#11100E',
            borderLeft: `8px solid ${C.yellow}`,
            padding: '18px 26px',
            opacity: tagIn,
            transform: `translateX(${(1 - tagIn) * -40}px)`,
          }}
        >
          <div style={{fontFamily: sans, fontSize: 38, fontWeight: 900, color: '#fff', fontStyle: 'italic'}}>
            7 THÁNG CẠN DÒNG TIỀN
          </div>
          <div style={{fontFamily: mono, fontSize: 24, color: C.yellow, marginTop: 6}}>
            TỪ 38.643 TỶ → ~15.000 TỶ / PHIÊN
          </div>
        </div>
      </div>

      {/* Bottom caption strip */}
      <div style={{position: 'absolute', bottom: 180, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{background: C.yellow, color: C.ink, padding: '12px 28px', fontFamily: sans, fontSize: 36, fontWeight: 900}}>
          BỐI CẢNH ĐA TẦNG
        </div>
        <div style={{fontFamily: mono, fontSize: 24, color: C.muteLight}}>HALFTONE · RELIEF · LOUPE</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scene 4: POLYMATTER VECTOR ECONOMICS (2-Side Comparison) ---------- */
const ScenePolyMatterEcon: React.FC = () => {
  const f = useCurrentFrame();
  const b1 = ramp(f, 12, 22);
  const b2 = ramp(f, 36, 22);
  const badge = ramp(f, 68, 14, back);

  return (
    <AbsoluteFill style={{background: C.olive, color: '#F0F7EF', overflow: 'hidden'}}>
      <StyleBadge num="04/06" label="POLYMATTER · KINH TẾ PHẲNG" darkBg />

      {/* Header */}
      <div style={{position: 'absolute', left: 70, top: 215, right: 70}}>
        <div style={{fontFamily: mono, fontSize: 26, color: '#64C66A', letterSpacing: 4}}>SO SÁNH ĐỐI LẬP · DÒNG TIỀN</div>
        <div style={{fontFamily: sans, fontSize: 74, fontWeight: 900, lineHeight: 1.08, marginTop: 14, color: '#F9F4E8'}}>
          HAI BỨC TRANH<br />TRONG CÙNG MỘT NĂM
        </div>
      </div>

      {/* Clean pastel vector comparison cards */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 530, display: 'flex', flexDirection: 'column', gap: 36}}>
        {/* Card A */}
        <div style={{background: '#F9F4E8', color: '#192D49', padding: '42px 44px', borderRadius: 16}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div style={{fontFamily: mono, fontSize: 28, fontWeight: 800, color: '#64AEA5'}}>THÁNG 1 / 2026</div>
            <div style={{fontFamily: mono, fontSize: 64, fontWeight: 900}}>38.643 TỶ</div>
          </div>
          <div style={{height: 44, background: 'rgba(25,45,73,.12)', borderRadius: 8, marginTop: 22, overflow: 'hidden'}}>
            <div style={{width: `${b1 * 100}%`, height: '100%', background: '#64AEA5'}} />
          </div>
          <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: '#55606E', marginTop: 14}}>
            Thanh khoản bình quân đỉnh năm
          </div>
        </div>

        {/* Card B */}
        <div style={{background: '#F9F4E8', color: '#192D49', padding: '42px 44px', borderRadius: 16}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div style={{fontFamily: mono, fontSize: 28, fontWeight: 800, color: '#D56242'}}>THÁNG 12 / 2026</div>
            <div style={{fontFamily: mono, fontSize: 64, fontWeight: 900, color: '#D56242'}}>~15.000 TỶ</div>
          </div>
          <div style={{height: 44, background: 'rgba(25,45,73,.12)', borderRadius: 8, marginTop: 22, overflow: 'hidden'}}>
            <div style={{width: `${b2 * 38.8}%`, height: '100%', background: '#D56242'}} />
          </div>
          <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: '#55606E', marginTop: 14}}>
            Thấp nhất năm · Giảm 7 tháng liên tiếp
          </div>
        </div>
      </div>

      {/* Luminous seam delta pill */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          bottom: 240,
          background: '#192D49',
          border: '4px solid #64C66A',
          borderRadius: 18,
          padding: '32px 40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transform: `scale(${badge})`,
        }}
      >
        <div>
          <div style={{fontFamily: mono, fontSize: 24, color: '#64C66A'}}>CHÊNH LỆCH DÒNG TIỀN</div>
          <div style={{fontFamily: sans, fontSize: 40, fontWeight: 800, color: '#F9F4E8', marginTop: 4}}>
            Hơn 60% dòng tiền đứng ngoài
          </div>
        </div>
        <div style={{fontFamily: mono, fontSize: 72, fontWeight: 900, color: '#D56242'}}>-61%</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scene 5: RECEIPT EXPOSE SCROLL (Itemized Breakdown + Red Marker) ---------- */
const SceneReceiptExpose: React.FC = () => {
  const f = useCurrentFrame();
  const scrollY = interpolate(f, [0, 95], [220, -40], {...cl, easing: out3});
  const circleP = ramp(f, 52, 28);

  const items = [
    {k: 'TỔNG GIAO DỊCH HOSE', v: '14.722 TỶ'},
    {k: 'KHỚP LỆNH THỰC', v: '9.570 TỶ'},
    {k: 'GIAO DỊCH THỎA THUẬN', v: '5.154 TỶ', highlight: true},
    {k: 'KHỐI NGOẠI BÁN RÒNG', v: '-765 TỶ'},
    {k: 'RIÊNG MÃ VJC (68,6%)', v: '-525 TỶ'},
    {k: 'NGOẠI GOM FPT + VNM', v: '+214 TỶ'},
  ];

  return (
    <AbsoluteFill style={{background: '#161513', overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}}>
      <StyleBadge num="05/06" label="RECEIPT EXPOSE · BẢNG KÊ" darkBg />

      {/* Thermal paper receipt */}
      <div
        style={{
          width: 820,
          background: '#FAF6EC',
          color: '#1A1815',
          padding: '62px 54px 74px',
          boxShadow: '0 36px 90px rgba(0,0,0,.7)',
          transform: `translateY(${scrollY}px)`,
          position: 'relative',
          borderTop: '14px dashed #161513',
          borderBottom: '14px dashed #161513',
        }}
      >
        <div style={{textAlign: 'center', borderBottom: '3px dashed #9E9585', paddingBottom: 26, marginBottom: 34}}>
          <div style={{fontFamily: mono, fontSize: 38, fontWeight: 900, letterSpacing: 4}}>PHIẾU BÓC TÁCH HOSE</div>
          <div style={{fontFamily: mono, fontSize: 24, color: '#6E6659', marginTop: 8}}>PHIÊN 21/12/2026 · 15:00 GMT+7</div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 28, position: 'relative'}}>
          {items.map((it) => (
            <div
              key={it.k}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: mono,
                fontSize: 32,
                fontWeight: it.highlight ? 900 : 700,
                color: it.highlight ? C.red : '#23201C',
                padding: '10px 14px',
                background: it.highlight ? 'rgba(214,54,43,.09)' : 'transparent',
                position: 'relative',
              }}
            >
              <span>{it.k}</span>
              <span>{it.v}</span>
            </div>
          ))}

          {/* Animated hand-drawn red felt-tip oval around THỎA THUẬN */}
          <svg
            width="760"
            height="130"
            viewBox="0 0 760 130"
            style={{position: 'absolute', left: -24, top: 146, pointerEvents: 'none', overflow: 'visible'}}
          >
            <path
              d="M 40 68 C 40 12, 720 8, 728 65 C 734 118, 52 122, 28 70 C 16 40, 120 18, 220 16"
              fill="none"
              stroke={C.red}
              strokeWidth="8"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - circleP}
            />
          </svg>
        </div>

        <div style={{marginTop: 44, paddingTop: 26, borderTop: '3px dashed #9E9585', display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 34, fontWeight: 900}}>
          <span>TỶ TRỌNG THỎA THUẬN</span>
          <span style={{color: C.red}}>35,0% (&gt;1/3)</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scene 6: MAGNATES EVIDENCE CORKBOARD (Mặt Khác / Risk) ---------- */
const SceneMagnatesCorkboard: React.FC = () => {
  const f = useCurrentFrame();
  const c1 = ramp(f, 8, 14, back);
  const c2 = ramp(f, 28, 14, back);
  const c3 = ramp(f, 48, 14, back);
  const yarn1 = ramp(f, 22, 20);
  const yarn2 = ramp(f, 42, 20);
  const stamp = ramp(f, 70, 12, back);

  return (
    <AbsoluteFill style={{background: C.cork, overflow: 'hidden'}}>
      {/* Subtle cork texture grid */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: 'radial-gradient(rgba(239,226,196,.45) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      <StyleBadge num="06/06" label="MAGNATES · MẶT KHÁC" darkBg />

      {/* Red stamp MẶT KHÁC */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 210,
          border: `6px solid ${C.red}`,
          color: C.red,
          padding: '10px 28px',
          fontFamily: sans,
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: 4,
          transform: `rotate(-4deg) scale(${stamp})`,
          background: 'rgba(214,54,43,.12)',
        }}
      >
        MẶT KHÁC · 3 RỦI RO
      </div>

      {/* Red investigation yarn connecting 3 evidence pins */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12}}>
        <path
          d="M 330 560 L 730 920"
          stroke={C.red}
          strokeWidth="6"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - yarn1}
        />
        <path
          d="M 730 920 L 360 1320"
          stroke={C.red}
          strokeWidth="6"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - yarn2}
        />
      </svg>

      {/* Evidence Card 1 */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 430,
          width: 560,
          background: C.paper,
          color: C.ink,
          padding: '34px 36px',
          boxShadow: '0 24px 55px rgba(0,0,0,.6)',
          transform: `rotate(-2.5deg) scale(${c1})`,
          zIndex: 10,
        }}
      >
        <div style={{width: 24, height: 24, borderRadius: 12, background: C.red, position: 'absolute', left: 238, top: -12, boxShadow: '0 4px 10px rgba(0,0,0,.5)'}} />
        <div style={{fontFamily: mono, fontSize: 22, color: C.red, fontWeight: 800}}>CHỨNG CỨ #01</div>
        <div style={{fontFamily: sans, fontSize: 54, fontWeight: 900, fontStyle: 'italic', marginTop: 6}}>DƯỚI MA50</div>
        <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: C.mute, marginTop: 8}}>
          Mốc hỗ trợ cứng 1.580 – 1.600 điểm đang bị thử thách
        </div>
      </div>

      {/* Evidence Card 2 */}
      <div
        style={{
          position: 'absolute',
          right: 76,
          top: 790,
          width: 580,
          background: C.paper,
          color: C.ink,
          padding: '34px 36px',
          boxShadow: '0 24px 55px rgba(0,0,0,.6)',
          transform: `rotate(2.2deg) scale(${c2})`,
          zIndex: 10,
        }}
      >
        <div style={{width: 24, height: 24, borderRadius: 12, background: C.red, position: 'absolute', left: 268, top: -12, boxShadow: '0 4px 10px rgba(0,0,0,.5)'}} />
        <div style={{fontFamily: mono, fontSize: 22, color: C.orange, fontWeight: 800}}>CHỨNG CỨ #02</div>
        <div style={{fontFamily: sans, fontSize: 54, fontWeight: 900, fontStyle: 'italic', marginTop: 6}}>ETF RÚT 7.233 TỶ</div>
        <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: C.mute, marginTop: 8}}>
          Ngược chiều làn sóng ETF toàn cầu hút 348,2 tỷ USD
        </div>
      </div>

      {/* Evidence Card 3 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 1190,
          width: 600,
          background: C.paper,
          color: C.ink,
          padding: '34px 36px',
          boxShadow: '0 24px 55px rgba(0,0,0,.6)',
          transform: `rotate(-1.8deg) scale(${c3})`,
          zIndex: 10,
        }}
      >
        <div style={{width: 24, height: 24, borderRadius: 12, background: C.red, position: 'absolute', left: 238, top: -12, boxShadow: '0 4px 10px rgba(0,0,0,.5)'}} />
        <div style={{fontFamily: mono, fontSize: 22, color: C.cobalt, fontWeight: 800}}>CHỨNG CỨ #03</div>
        <div style={{fontFamily: sans, fontSize: 54, fontWeight: 900, fontStyle: 'italic', marginTop: 6}}>P/E 10,4× · MỸ ~5%</div>
        <div style={{fontFamily: sans, fontSize: 28, fontWeight: 700, color: C.mute, marginTop: 8}}>
          Định giá rẻ chưa tự đảm bảo tạo đáy ngay
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Official GNDC Outro ---------- */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const k = ramp(f, 0, 8);
  const p = ramp(f, 2, 18);
  const shine = interpolate(f, [10, 34], [-40, 140], cl);
  return (
    <AbsoluteFill
      style={{
        background: '#F7F6F4',
        clipPath: `circle(${k * 120}% at 50% 50%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <div style={{position: 'relative', width: 780, opacity: p, transform: `scale(${0.92 + 0.08 * p})`}}>
        <Img src={staticFile('brand/logo-full.png')} style={{width: '100%', display: 'block'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(100deg, transparent ${shine - 12}%, rgba(255,255,255,.72) ${shine}%, transparent ${shine + 12}%)`,
            WebkitMaskImage: `url(${staticFile('brand/logo-full.png')})`,
            WebkitMaskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </div>
      <div
        style={{
          marginTop: 58,
          opacity: ramp(f, 18, 10),
          fontFamily: mono,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 4,
          color: '#55504A',
        }}
      >
        GNDC EDITORIAL MIX · DEMO 6 TRONG 1
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Main Composition ---------- */
export const GndcEditorialMixDemo: React.FC = () => {
  const f = useCurrentFrame();
  const showHeader = f < SEG * 6 - 4;
  return (
    <AbsoluteFill style={{background: C.charcoal, overflow: 'hidden'}}>
      <Sequence from={0} durationInFrames={SEG}><SceneSwissKinetic /></Sequence>
      <Sequence from={SEG} durationInFrames={SEG}><SceneQuoteHighlighter /></Sequence>
      <Sequence from={SEG * 2} durationInFrames={SEG}><SceneVoxHalftone /></Sequence>
      <Sequence from={SEG * 3} durationInFrames={SEG}><ScenePolyMatterEcon /></Sequence>
      <Sequence from={SEG * 4} durationInFrames={SEG}><SceneReceiptExpose /></Sequence>
      <Sequence from={SEG * 5} durationInFrames={SEG}><SceneMagnatesCorkboard /></Sequence>
      <Sequence from={SEG * 6} durationInFrames={OUTRO_LEN}><Outro /></Sequence>

      {/* Persistent GNDC brand pill top-left (readable on both light & dark scenes) */}
      {showHeader && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 48,
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: 'rgba(18,17,16,.84)',
            padding: '10px 22px 10px 14px',
            borderRadius: 999,
            border: '1.5px solid rgba(239,226,196,.25)',
          }}
        >
          <Img src={staticFile('brand/logo-icon-dark.png')} style={{height: 54}} />
          <Img src={staticFile('brand/logo-wordline-dark.png')} style={{height: 18}} />
        </div>
      )}

      {/* Subtle progress bar at bottom */}
      {showHeader && (
        <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 8, background: 'rgba(255,255,255,.12)', zIndex: 60}}>
          <div style={{width: `${(f / (SEG * 6)) * 100}%`, height: '100%', background: C.orange}} />
        </div>
      )}

      <Audio src={staticFile('board-music.m4a')} volume={0.45} loop />
    </AbsoluteFill>
  );
};
