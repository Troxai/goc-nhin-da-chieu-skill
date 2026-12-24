import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import timing from './timingFrames.json';

type CueMap = Record<string, { start: number; end: number; scene: number }>;
const CUES = timing.cues as CueMap;
const SCENES = timing.scenes as Array<{ scene: number; start: number; end: number }>;

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap');`;

const Reveal: React.FC<{
  at: number;
  activeEnd?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, activeEnd, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 140, mass: 0.8 } });
  const opacity = interpolate(p, [0, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(p, [0, 1], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isActive = activeEnd !== undefined && frame >= at && frame <= activeEnd;
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px) scale(${isActive ? 1.015 : 1})`,
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        boxShadow: isActive ? '0 10px 28px rgba(217, 155, 38, 0.28)' : '0 4px 12px rgba(27, 42, 59, 0.06)',
        borderRadius: 24,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Pill: React.FC<{ num: string; label: string; bg: string }> = ({ num, label, bg }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      background: bg,
      color: '#fff',
      fontSize: 22,
      fontWeight: 800,
      padding: '8px 20px 8px 10px',
      borderRadius: 999,
      marginBottom: 14,
    }}
  >
    <span
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: '#FBF8F1',
        color: '#1B2A3B',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 900,
        fontSize: 20,
      }}
    >
      {num}
    </span>
    {label}
  </div>
);

const Header: React.FC<{ badge: string; tag: string; title: React.ReactNode; sub: string }> = ({
  badge,
  tag,
  title,
  sub,
}) => (
  <div style={{ marginBottom: 22 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
      <span
        style={{
          background: '#1B2A3B',
          color: '#FBF8F1',
          fontWeight: 800,
          fontSize: 22,
          padding: '8px 22px',
          borderRadius: '10px 20px 10px 16px',
        }}
      >
        {badge}
      </span>
      <span
        style={{
          fontSize: 19,
          fontWeight: 700,
          color: '#8C5E2A',
          background: '#F7E8C4',
          padding: '7px 18px',
          borderRadius: 999,
          border: '1.5px solid #DFC17B',
        }}
      >
        {tag}
      </span>
    </div>
    <div
      style={{
        textAlign: 'center',
        fontSize: 48,
        fontWeight: 900,
        lineHeight: 1.18,
        color: '#132232',
        marginBottom: 10,
      }}
    >
      {title}
    </div>
    <div style={{ textAlign: 'center', fontSize: 22, fontWeight: 600, color: '#46586B' }}>{sub}</div>
  </div>
);

const HL: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      background: 'linear-gradient(180deg, transparent 55%, #FCE596 55%, #FCE596 92%, transparent 92%)',
      padding: '0 6px',
    }}
  >
    {children}
  </span>
);

const cardBase = (bg: string, border: string): React.CSSProperties => ({
  background: bg,
  border: `2.5px solid ${border}`,
  borderRadius: 24,
  padding: '24px 26px',
});

export const NoxhSketchnoteVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const activeSceneObj = SCENES.find((s) => frame >= s.start && frame <= s.end + 8) || SCENES[SCENES.length - 1];
  const sc = frame < SCENES[0].start ? 1 : activeSceneObj.scene;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FBF8F1',
        backgroundImage: 'radial-gradient(rgba(160, 140, 110, 0.14) 1.2px, transparent 1.2px)',
        backgroundSize: '26px 26px',
        fontFamily: "'Be Vietnam Pro', sans-serif",
        color: '#1B2A3B',
        padding: '105px 46px 125px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <style>{FONT_CSS}</style>
      <Audio src={staticFile('noxh01/mix.wav')} />

      {/* SCENE 1: TỔNG QUAN */}
      {sc === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
          <Header
            badge="PHẦN 1 / 5 · TỔNG QUAN"
            tag="VBHN 24/VBHN-BXD · 07/04/2026"
            title={
              <>
                QUY TRÌNH MUA <HL>NHÀ Ở XÃ HỘI</HL>
                <br />
                TỪ CON SỐ 0
              </>
            }
            sub="Đúng Điều kiện × Đủ Hồ sơ đúng hạn × Chuẩn Tài chính"
          />

          <Reveal at={CUES.s01.start} activeEnd={CUES.s01.end}>
            <div style={cardBase('#EDF5FA', '#7FA9C9')}>
              <Pill num="1" label="2 Vòng lọc bắt buộc" bg="#1F5B8C" />
              <div style={{ fontSize: 23, lineHeight: 1.5, fontWeight: 500 }}>
                • <strong>Nhà ở:</strong> Chưa đứng tên sổ đỏ tại tỉnh có dự án, hoặc có nhà chật{' '}
                <strong style={{ color: '#1B5288' }}>&lt; 15 m²/người</strong>.
                <br />• <strong>Thu nhập mới 2026:</strong> Độc thân <strong style={{ color: '#B8432E' }}>≤ 25tr</strong> · Nuôi con{' '}
                <strong style={{ color: '#B8432E' }}>≤ 35tr</strong> · Vợ chồng <strong style={{ color: '#B8432E' }}>≤ 50tr/tháng</strong>.
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s02.start} activeEnd={CUES.s02.end}>
            <div style={cardBase('#FFFFFF', '#2C3E50')}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>🗺️ Lộ trình 5 bước từ lúc tìm hiểu đến khi nhận nhà</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  ['Bước 1', 'Soi điều kiện nhà ở & thu nhập 12 tháng', '#EDF5FA', '#7FA9C9'],
                  ['Bước 2', 'Canh lịch nhận hồ sơ chính thức từ Sở Xây dựng', '#FEF6E4', '#DDB462'],
                  ['Bước 3', 'Xin giấy xác nhận tại UBND xã / Cơ quan / Công an xã', '#F7F2E7', '#C9B99B'],
                  ['Bước 4', 'Nộp trực tiếp cho CĐT (1 dự án/lần) & bốc thăm', '#FDEEEB', '#D98C7A'],
                  ['Bước 5', 'Ký HĐMB & vay ưu đãi NHCSXH (80% · 5,4%/năm · 25 năm)', '#EDF7F0', '#7AB88F'],
                ].map(([b, desc, bg, bd]) => (
                  <div
                    key={b}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      background: bg,
                      border: `2px solid ${bd}`,
                      borderRadius: 16,
                      padding: '14px 18px',
                    }}
                  >
                    <span style={{ fontWeight: 900, fontSize: 21, minWidth: 92, color: '#132232' }}>{b}</span>
                    <span style={{ fontSize: 21, fontWeight: 600, color: '#243647' }}>{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s03.start} activeEnd={CUES.s03.end}>
            <div style={{ background: '#F6EBD4', border: '2px solid #D5BE90', borderRadius: 20, padding: '18px 24px', fontSize: 22, lineHeight: 1.45 }}>
              <strong style={{ color: '#784F14' }}>💡 Khung tư duy trong 1 câu:</strong> Tự đối chiếu 2 cửa <strong>Nhà ở</strong> và{' '}
              <strong>Thu nhập</strong> trước — rồi canh đúng thông báo chính thức của CĐT để làm hồ sơ!
            </div>
          </Reveal>
        </div>
      )}

      {/* SCENE 2: ĐIỀU KIỆN NHÀ Ở */}
      {sc === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
          <Header
            badge="PHẦN 2 / 5 · BƯỚC 1"
            tag="Điều kiện bắt buộc 1/2"
            title={
              <>
                ĐIỀU KIỆN VỀ <HL>NHÀ Ở</HL>
              </>
            }
            sub="Chỉ cần thuộc 1 trong 2 trường hợp dưới đây là đủ điều kiện"
          />

          <Reveal at={CUES.s05.start} activeEnd={CUES.s05.end}>
            <div style={cardBase('#EDF5FA', '#7FA9C9')}>
              <Pill num="A" label="Chưa có nhà ở (0 Sổ đỏ)" bg="#1F5B8C" />
              <div style={{ fontSize: 22, lineHeight: 1.48 }}>
                Người đứng đơn <strong>và vợ/chồng</strong> chưa có tên trên Giấy chứng nhận nhà ở tại <strong>tỉnh/thành có dự án</strong>.
                <br />
                <span style={{ color: '#1B5288', fontWeight: 700 }}>→ Có nhà ở quê (tỉnh khác) vẫn được xét bình thường!</span>
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s06.start} activeEnd={CUES.s06.end}>
            <div style={cardBase('#FEF6E4', '#DDB462')}>
              <Pill num="B" label="Đã có nhà nhưng chật (< 15 m²/người)" bg="#B87B14" />
              <div style={{ fontSize: 22, lineHeight: 1.48 }}>
                Diện tích bình quân đầu người <strong>thấp hơn 15 m² sàn/người</strong> — tính trên người đứng đơn, vợ/chồng, cha mẹ và con{' '}
                <strong>cùng đăng ký thường trú</strong>.
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s07.start} activeEnd={CUES.s07.end}>
            <div style={cardBase('#F7F2E7', '#C9B99B')}>
              <div style={{ fontSize: 23, fontWeight: 800, marginBottom: 14 }}>🧮 Ví dụ thực tế: Căn nhà rộng 50 m² sàn</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ background: '#EDF7F0', border: '2px solid #7AB88F', borderRadius: 16, padding: '16px 18px' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#1F6E43', marginBottom: 6 }}>✅ Đủ điều kiện</div>
                  <div style={{ fontSize: 20, lineHeight: 1.4 }}>
                    Có <strong>4 người</strong> thường trú:
                    <br />
                    50 ÷ 4 = <strong>12,5 m²/người</strong> (&lt; 15 m²)
                  </div>
                </div>
                <div style={{ background: '#FDEEEB', border: '2px solid #D98C7A', borderRadius: 16, padding: '16px 18px' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#B8432E', marginBottom: 6 }}>❌ Không đủ</div>
                  <div style={{ fontSize: 20, lineHeight: 1.4 }}>
                    Có <strong>3 người</strong> thường trú:
                    <br />
                    50 ÷ 3 = <strong>16,6 m²/người</strong> (≥ 15 m²)
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s08.start} activeEnd={CUES.s08.end}>
            <div style={{ background: '#1B2A3B', color: '#FBF8F1', borderRadius: 20, padding: '20px 26px', fontSize: 23, fontWeight: 700, textAlign: 'center' }}>
              🏛️ UBND cấp xã xác nhận điều kiện nhà ở trong vòng <span style={{ color: '#FCE596' }}>07 ngày</span>
            </div>
          </Reveal>
        </div>
      )}

      {/* SCENE 3: ĐIỀU KIỆN THU NHẬP */}
      {sc === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
          <Header
            badge="PHẦN 3 / 5 · BƯỚC 2"
            tag="Mức trần mới từ 07/04/2026"
            title={
              <>
                ĐIỀU KIỆN VỀ <HL>THU NHẬP</HL>
              </>
            }
            sub="Thu nhập thấp đô thị · Công nhân · Cán bộ, công chức, viên chức"
          />

          <Reveal at={CUES.s10.start} activeEnd={CUES.s10.end}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div style={{ ...cardBase('#EDF5FA', '#7FA9C9'), textAlign: 'center', padding: '24px 14px' }}>
                <div style={{ fontSize: 44, marginBottom: 6 }}>👤</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1B5288' }}>Độc thân</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#1B5288', margin: '10px 0' }}>≤ 25tr</div>
                <div style={{ fontSize: 18, color: '#45586B', fontWeight: 600 }}>đồng / tháng</div>
              </div>
              <div style={{ ...cardBase('#FEF6E4', '#DDB462'), textAlign: 'center', padding: '24px 14px' }}>
                <div style={{ fontSize: 44, marginBottom: 6 }}>👩‍👧</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#9E680D' }}>Nuôi con &lt;18t</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#B87B14', margin: '10px 0' }}>≤ 35tr</div>
                <div style={{ fontSize: 18, color: '#45586B', fontWeight: 600 }}>độc thân / tháng</div>
              </div>
              <div style={{ ...cardBase('#EDF7F0', '#7AB88F'), textAlign: 'center', padding: '24px 14px' }}>
                <div style={{ fontSize: 44, marginBottom: 6 }}>💑</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1F6E43' }}>Đã kết hôn</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#1F6E43', margin: '10px 0' }}>≤ 50tr</div>
                <div style={{ fontSize: 18, color: '#45586B', fontWeight: 600 }}>tổng 2 vợ chồng</div>
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s11.start} activeEnd={CUES.s11.end}>
            <div style={cardBase('#F7F2E7', '#C9B99B')}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>📌 Cách tính &amp; Cơ quan xác nhận thu nhập</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: '#fff', border: '2px solid #7FA9C9', borderRadius: 18, padding: '18px 22px' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#1B5288', marginBottom: 6 }}>🏢 Người có hợp đồng lao động</div>
                  <div style={{ fontSize: 21, lineHeight: 1.45 }}>
                    Tính <strong>thu nhập bình quân thực nhận 12 tháng liền kề</strong> → do <strong>cơ quan / doanh nghiệp nơi làm việc</strong> ký đóng dấu xác nhận.
                  </div>
                </div>
                <div style={{ background: '#fff', border: '2px solid #DDB462', borderRadius: 18, padding: '18px 22px' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#9E680D', marginBottom: 6 }}>🛵 Lao động tự do (không có HĐLĐ)</div>
                  <div style={{ fontSize: 21, lineHeight: 1.45 }}>
                    Người mua <strong>tự kê khai</strong> → mang ra <strong>Công an cấp xã</strong> nơi thường trú hoặc tạm trú xác nhận trong vòng{' '}
                    <strong>07 ngày</strong>.
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s11.start + 60} activeEnd={CUES.s11.end}>
            <div style={{ background: '#B85237', color: '#FFFBF4', borderRadius: 20, padding: '20px 24px', fontSize: 21, lineHeight: 1.45 }}>
              <strong>💡 Mẹo nhớ nhanh:</strong> Với cặp vợ chồng, xét <strong>tổng thu nhập cả 2 người ≤ 50 triệu/tháng</strong> (1 người trên 25tr nhưng tổng 2 người ≤ 50tr vẫn hợp lệ!).
            </div>
          </Reveal>
        </div>
      )}

      {/* SCENE 4: HỒ SƠ & BỐC THĂM */}
      {sc === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
          <Header
            badge="PHẦN 4 / 5 · BƯỚC 3 & 4"
            tag="3 nguyên tắc bắt buộc"
            title={
              <>
                NỘP <HL>HỒ SƠ</HL> &amp; BỐC THĂM
              </>
            }
            sub="Chuẩn bị đúng thời điểm để hồ sơ hợp lệ ngay từ vòng đầu"
          />

          <Reveal at={CUES.s13.start} activeEnd={CUES.s13.end}>
            <div style={cardBase('#FEF6E4', '#DDB462')}>
              <Pill num="1" label="Hạn giấy tờ: Đúng 12 tháng" bg="#B87B14" />
              <div style={{ fontSize: 22, lineHeight: 1.48 }}>
                Giấy xác nhận nhà ở &amp; thu nhập chỉ có giá trị <strong>12 tháng kể từ ngày ký</strong>.
                <br />→ <strong>Không làm quá sớm</strong>, hãy chuẩn bị gần thời điểm dự án thông báo nhận hồ sơ.
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s14.start} activeEnd={CUES.s14.end}>
            <div style={cardBase('#EDF5FA', '#7FA9C9')}>
              <Pill num="2" label="Giới hạn: 1 người / 1 dự án tại 1 thời điểm" bg="#1F5B8C" />
              <div style={{ fontSize: 22, lineHeight: 1.48 }}>
                Mỗi người chỉ được đăng ký <strong>01 dự án duy nhất</strong> tại cùng một thời điểm (Sở Xây dựng kiểm tra chéo danh sách).
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s14.start + 90} activeEnd={CUES.s14.end}>
            <div style={cardBase('#EDF7F0', '#7AB88F')}>
              <Pill num="3" label="Bốc thăm công khai & 4 Nhóm Ưu tiên" bg="#227345" />
              <div style={{ fontSize: 21, lineHeight: 1.45, marginBottom: 16 }}>
                Nếu hồ sơ hợp lệ nhiều hơn số căn hộ → <strong>bốc thăm công khai</strong>, có nhóm ưu tiên:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  ['🎖️ Người có công', 'với cách mạng, thân nhân liệt sĩ'],
                  ['♿ Người khuyết tật', 'có giấy xác nhận theo quy định'],
                  ['🏘️ Diện tái định cư', 'thuộc diện di dời, giải tỏa'],
                  ['👩 Nữ đơn thân', 'và các đối tượng ưu tiên khác'],
                ].map(([t, d]) => (
                  <div key={t} style={{ background: '#fff', border: '1.5px solid #9EC8AB', borderRadius: 14, padding: '14px 16px' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{t}</div>
                    <div style={{ fontSize: 17, color: '#45586B' }}>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {/* SCENE 5: GÓI VAY & CHECKLIST */}
      {sc === 5 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          <Header
            badge="PHẦN 5 / 5 · BƯỚC 5 & TỔNG KẾT"
            tag="Tài chính & Checklist"
            title={
              <>
                VAY <HL>NHCSXH 5,4%</HL> &amp; CHECKLIST
              </>
            }
            sub="Đòn bẩy tài chính nhẹ gánh nhất dành cho người mua NOXH"
          />

          <Reveal at={CUES.s15.start} activeEnd={CUES.s15.end}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <div style={{ ...cardBase('#EDF7F0', '#7AB88F'), textAlign: 'center', padding: '18px 10px' }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>Vay tối đa</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#1F6E43' }}>80%</div>
                <div style={{ fontSize: 17, color: '#45586B' }}>giá trị HĐMB</div>
              </div>
              <div style={{ ...cardBase('#EDF5FA', '#7FA9C9'), textAlign: 'center', padding: '18px 10px' }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>Lãi suất</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#1B5288' }}>5,4%</div>
                <div style={{ fontSize: 17, color: '#45586B' }}>một năm</div>
              </div>
              <div style={{ ...cardBase('#FEF6E4', '#DDB462'), textAlign: 'center', padding: '18px 10px' }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>Thời hạn</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#B87B14' }}>25 năm</div>
                <div style={{ fontSize: 17, color: '#45586B' }}>dư nợ giảm dần</div>
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s16.start} activeEnd={CUES.s16.end}>
            <div style={cardBase('#F7F2E7', '#C9B99B')}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>📊 Bảng minh họa trả góp (vay 80% · 5,4%/năm · 25 năm)</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 19 }}>
                <thead>
                  <tr style={{ background: '#1B2A3B', color: '#fff' }}>
                    <th style={{ padding: '12px 14px', textAlign: 'left', borderRadius: '10px 0 0 0' }}>Giá căn hộ</th>
                    <th style={{ padding: '12px 14px', textAlign: 'left' }}>Vốn 20%</th>
                    <th style={{ padding: '12px 14px', textAlign: 'left' }}>Vay 80%</th>
                    <th style={{ padding: '12px 14px', textAlign: 'left', borderRadius: '0 10px 0 0' }}>Tháng đầu</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['1,0 tỷ', '200 tr', '800 tr', '~6,27 tr/th'],
                    ['1,2 tỷ', '240 tr', '960 tr', '~7,52 tr/th'],
                    ['1,5 tỷ', '300 tr', '1,2 tỷ', '~9,40 tr/th'],
                  ].map(([g, v, vay, th], idx) => (
                    <tr key={g} style={{ background: idx === 1 ? '#EDF7F0' : '#fff', borderBottom: '1px solid #E0D7C5' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 800 }}>{g}</td>
                      <td style={{ padding: '12px 14px' }}>{v}</td>
                      <td style={{ padding: '12px 14px' }}>{vay}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 800, color: '#1F6E43' }}>{th}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal at={CUES.s17.start} activeEnd={CUES.s17.end}>
            <div style={cardBase('#FFFFFF', '#2C3E50')}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>✅ Checklist 4 việc trước khi dự án mở bán</div>
              <div style={{ fontSize: 20, lineHeight: 1.55 }}>
                1. Tự kiểm tra nhà ở (0 sổ đỏ tại tỉnh hoặc &lt; 15 m²/người).
                <br />
                2. Tính thu nhập thực nhận 12 tháng (≤ 25tr / 35tr / 50tr).
                <br />
                3. Chuẩn bị sẵn tối thiểu <strong>20% vốn tự có</strong>.
                <br />
                4. Canh thông báo chính thức trên Cổng thông tin <strong>Sở Xây dựng</strong>.
              </div>
            </div>
          </Reveal>

          <Reveal at={CUES.s18.start} activeEnd={CUES.s18.end + 60}>
            <div style={{ background: '#B85237', color: '#FFFBF4', borderRadius: 20, padding: '18px 24px', fontSize: 22, fontWeight: 700, textAlign: 'center' }}>
              📌 Lưu ngay video này để tự đối chiếu &amp; Follow kênh cập nhật lịch mở bán NOXH!
            </div>
          </Reveal>
        </div>
      )}

      <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 600, color: '#6B7785', paddingTop: 10 }}>
        ♡ Thông tin tham khảo theo VBHN 24/VBHN-BXD (hiệu lực 07/04/2026) ♡
      </div>
    </AbsoluteFill>
  );
};
