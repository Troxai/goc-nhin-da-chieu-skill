import { Audio } from '@remotion/media';
import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Plan } from '../plan';
import { VIDEOS } from '../videos';
import { Board } from '../wb/Board';
import { cameraAt, handAt } from '../wb/engine';
import './fonts';
import { planOf } from './planOf';
import { Chunk, Word, chunkSentence, parseWords } from './subs';
import { C, CARD, FRAME, HAND_DOC, HAND_SCALE, KENH, NHOM, SANS } from './theme';
import { DocVideo, Heading } from './types';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const FULL_BOX: Box = { x: 0, y: 0, w: FRAME.w, h: FRAME.h, r: 0 };
/** Shift camera center upward so main drawing sits cleanly above dynamic subtitles & TikTok/Reels bottom UI. */
const SAFE_Y_OFFSET = 115;

/** High-contrast Frame-0 Hook Flash Card (frames 0..44 = 1.47s) so Shorts/Reels never open on blank cream paper. */
const HookIntro: React.FC<{ v: DocVideo; frame: number }> = ({ v, frame }) => {
  if (frame > 46) return null;
  const out = interpolate(frame, [30, 44], [0, 1], { ...clamp, easing: ease });
  const pop = interpolate(frame, [0, 6], [0.95, 1], { ...clamp, easing: ease });
  const lines = v.script.bia.map((l) => l.toUpperCase());
  const size = Math.min(132, coverSize(lines));
  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(170deg, #1E4D8C 0%, #0F2850 55%, #091834 100%)',
        opacity: 1 - out,
        transform: `translateY(${-out * 90}px)`,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 48px',
        gap: 34,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar size={64} />
        <span style={{ color: C.cream, fontWeight: 800, fontSize: 32, letterSpacing: '0.06em' }}>
          {KENH.ten.toUpperCase()}
        </span>
        <span
          style={{
            background: NHOM[v.script.nhom] ?? C.gold,
            color: C.navy,
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: '0.05em',
            padding: '6px 16px',
            borderRadius: 22,
          }}
        >
          {v.script.nhom}
        </span>
      </div>
      <div
        style={{
          textAlign: 'center',
          color: C.cream,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.18,
          letterSpacing: '-0.01em',
          textShadow: '0 8px 28px rgba(0,0,0,0.45)',
          transform: `scale(${pop})`,
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>
            <Runs words={parseWords(l)} hi="#FFCB52" />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Full-screen 9:16 whiteboard optimized for Shorts/Reels: Frame-0 Hook Flash Card, clean hand drawing, and dynamic keyword subtitles. */
export const VideoDoc: React.FC<{ id: string }> = ({ id }) => {
  const v = VIDEOS[id];
  const plan = planOf(v);
  const frame = useCurrentFrame();
  const chunks = useMemo(() => allChunks(v), [v]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#EFE8DB', overflow: 'hidden', fontFamily: SANS }}>
      <Audio src={staticFile(`${id}/mix.wav`)} />
      <BoardCard v={v} plan={plan} frame={frame} box={FULL_BOX} fullScreen yOffset={SAFE_Y_OFFSET} />
      <PenHand plan={plan} frame={frame} box={FULL_BOX} yOffset={SAFE_Y_OFFSET} />
      <Subtitle chunks={chunks} frame={frame} />
      <HookIntro v={v} frame={frame} />
    </AbsoluteFill>
  );
};

/** Cover image (1080×1920): channel line on top, the cover title (≤ 5 words) in 22–48 % of the height,
 * then the finished board in a wide card. anChu renders it without the title ink (to measure contrast). */
export const CoverDoc: React.FC<{ id: string; anChu?: boolean }> = ({ id, anChu }) => {
  const v = VIDEOS[id];
  const plan = planOf(v);
  const frame = plan.duration - 1;
  const box: Box = { x: 40, y: 1000, w: 1000, h: 660, r: 30 };
  const [x0, y0, x1, y1] = plan.box;
  const z = Math.min((0.94 * box.w) / (x1 - x0), (0.9 * box.h) / (y1 - y0));
  const look = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z };
  const lines = v.script.bia.map((l) => l.toUpperCase());
  const size = coverSize(lines);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F2850', overflow: 'hidden', fontFamily: SANS }}>
      <AbsoluteFill style={{ background: 'linear-gradient(175deg, #2C62AA 0%, #1D4A88 45%, #163C70 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 30% at 50% 72%, rgba(255,236,190,0.30), rgba(255,236,190,0) 70%)' }} />
      <AbsoluteFill
        style={{
          opacity: 0.08,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.9) 1px, transparent 1px)',
          backgroundSize: '54px 54px',
        }}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <Avatar size={74} />
        <span style={{ color: C.cream, fontWeight: 800, fontSize: 36, letterSpacing: '0.05em' }}>{KENH.ten.toUpperCase()}</span>
        <span style={{ background: NHOM[v.script.nhom] ?? C.gold, color: C.navy, fontWeight: 900, fontSize: 26, letterSpacing: '0.05em', padding: '7px 16px', borderRadius: 24 }}>
          {v.script.nhom}
        </span>
      </div>
      <div style={{ position: 'absolute', left: 36, right: 36, top: 430, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            textAlign: 'center',
            color: anChu ? 'transparent' : C.cream,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            textShadow: anChu ? 'none' : '0 6px 22px rgba(0,0,0,0.40)',
          }}
        >
          {lines.map((l, i) => (
            <div key={i}>
              <Runs words={parseWords(l)} hi={anChu ? 'transparent' : '#FFCB52'} />
            </div>
          ))}
        </div>
      </div>
      <BoardCard v={v} plan={plan} frame={frame} look={look} box={box} />
    </AbsoluteFill>
  );
};

/** Prop catalogue: the finished board, one cell per frame, camera fixed on it (for laying out drawings). */
export const CatalogDoc: React.FC<{ id: string }> = ({ id }) => {
  const v = VIDEOS[id];
  const plan = planOf(v);
  const f = useCurrentFrame();
  const c = v.board.order[Math.min(f, v.board.order.length - 1)];
  const p = v.board.cell[c];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg0, fontFamily: SANS }}>
      <BoardCard v={v} plan={plan} frame={plan.duration - 1} look={{ x: p[0], y: p[1], z: 1 }} />
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', color: C.cream, fontSize: 60, fontWeight: 900 }}>{c}</div>
    </AbsoluteFill>
  );
};

// cover title size by its longest line (Montserrat Black caps: 1 character ≈ 0.86 em wide)
const coverSize = (lines: string[]) => {
  const n = Math.max(...lines.map((l) => l.replace(/\*/g, '').length));
  return Math.max(96, Math.min(150, Math.floor(1000 / (0.86 * n))));
};

// ------------------------------------------------------------------ pieces

const Backdrop: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.bg1} 0%, ${C.bg0} 58%, #060E1E 100%)` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 88% 8%, rgba(242,181,68,0.22), rgba(242,181,68,0) 38%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 6% 74%, rgba(72,140,230,0.20), rgba(72,140,230,0) 42%)' }} />
    {/* faint blueprint grid */}
    <AbsoluteFill
      style={{
        opacity: 0.07,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.9) 1px, transparent 1px)',
        backgroundSize: '54px 54px',
      }}
    />
  </AbsoluteFill>
);

const TopBadge: React.FC<{ v: DocVideo; top?: number }> = ({ v, top = 112 }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '9px 10px 9px 22px',
        borderRadius: 40,
        background: 'rgba(6,16,34,0.78)',
        border: '2px solid rgba(255,255,255,0.16)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      }}
    >
      <span style={{ color: C.cream, fontWeight: 800, fontSize: 27, letterSpacing: '0.07em' }}>{KENH.ten.toUpperCase()}</span>
      <span
        style={{
          background: NHOM[v.script.nhom] ?? C.gold,
          color: C.navy,
          fontWeight: 800,
          fontSize: 23,
          letterSpacing: '0.06em',
          padding: '6px 14px',
          borderRadius: 22,
        }}
      >
        {v.script.nhom}
      </span>
      <span style={{ background: C.gold, color: C.navy, fontWeight: 900, fontSize: 23, padding: '6px 14px', borderRadius: 22 }}>
        SỐ {String(v.script.so).padStart(2, '0')}
      </span>
    </div>
  </div>
);

const Runs: React.FC<{ words: Word[]; hi: string; hiWeight?: number }> = ({ words, hi, hiWeight }) => (
  <>
    {words.map((w, i) => (
      <React.Fragment key={i}>
        {i ? ' ' : ''}
        {w.map((r, j) =>
          r.hi ? (
            <span key={j} style={{ color: hi, fontWeight: hiWeight }}>
              {r.t}
            </span>
          ) : (
            <React.Fragment key={j}>{r.t}</React.Fragment>
          ),
        )}
      </React.Fragment>
    ))}
  </>
);

/** Headings above the card: the hook while the first cell is drawn, then one per cell, then the closing one. */
const Headings: React.FC<{ v: DocVideo; plan: Plan; frame: number }> = ({ v, plan, frame }) => {
  const order = v.board.order;
  const items: { f: number; h: Heading }[] = order.map((c, i) => {
    const sc = v.scenes.find((s) => s.canh === c);
    return { f: i === 0 ? -100 : Math.round((sc ? sc.start : 0) - 14), h: v.script.chuong[c] };
  });
  items.push({ f: plan.outAt + 6, h: v.script.ket });
  let k = 0;
  for (let i = 0; i < items.length; i++) if (items[i].f <= frame) k = i;
  const t = interpolate(frame, [items[k].f, items[k].f + 12], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 186, height: 214 }}>
      {k > 0 && t < 1 ? <HeadingView h={items[k - 1].h} op={1 - t} dy={-26 * t} /> : null}
      <HeadingView h={items[k].h} op={t} dy={30 * (1 - t)} />
    </div>
  );
};

const HeadingView: React.FC<{ h: Heading; op: number; dy: number }> = ({ h, op, dy }) => {
  const n = h.tua.replace(/\*/g, '').length;
  const size = n <= 18 ? 74 : n <= 28 ? 66 : n <= 40 ? 58 : 50;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: op,
        translate: `0px ${dy}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 10,
        textAlign: 'center',
      }}
    >
      {h.nhan ? <div style={{ color: C.gold, fontWeight: 800, fontSize: 30, letterSpacing: '0.14em' }}>{h.nhan.toUpperCase()}</div> : null}
      <div style={{ color: C.cream, fontWeight: 900, fontSize: size, lineHeight: 1.1, textWrap: 'balance', textShadow: '0 4px 18px rgba(0,0,0,0.45)' }}>
        <Runs words={parseWords(h.tua)} hi={C.gold} />
      </div>
    </div>
  );
};

/** The whiteboard seen through the card (or full-screen when fullScreen=true). */
type Box = { x: number; y: number; w: number; h: number; r: number };
const BoardCard: React.FC<{
  v: DocVideo;
  plan: Plan;
  frame: number;
  look?: { x: number; y: number; z: number };
  box?: Box;
  fullScreen?: boolean;
  yOffset?: number;
}> = ({ v, plan, frame, look, box = CARD, fullScreen = false, yOffset = 0 }) => {
  const cam = look ?? cameraAt(plan.cam, frame);
  const P = v.board.paper;
  const world = { w: P.x + P.w, h: P.y + P.h };
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        borderRadius: fullScreen ? 0 : box.r,
        overflow: 'hidden',
        background: '#EFE8DB',
        boxShadow: fullScreen ? 'none' : '0 34px 70px rgba(0,0,0,0.5), 0 0 0 3px rgba(255,246,229,0.55)',
        isolation: 'isolate',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: world.w,
          height: world.h,
          transformOrigin: '0 0',
          translate: `${box.w / 2 - cam.x * cam.z}px ${box.h / 2 - yOffset - cam.y * cam.z}px`,
          scale: String(cam.z),
        }}
      >
        <Img src={staticFile(P.src)} style={{ position: 'absolute', left: P.x, top: P.y, width: P.w, height: P.h }} />
        <div style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply' }}>
          <Board order={plan.order} fx={plan.fx} frame={frame} width={world.w} height={world.h} />
        </div>
      </div>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 80% at 50% 48%, rgba(0,0,0,0) 62%, rgba(70,48,25,0.12) 100%)' }} />
      {fullScreen ? null : (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 9, background: `linear-gradient(90deg, #E9852B, ${C.gold}, ${C.gold2})` }} />
      )}
    </div>
  );
};

const Progress: React.FC<{ v: DocVideo; plan: Plan; frame: number }> = ({ v, plan, frame }) => {
  const order = v.board.order;
  const starts = order.map((c, i) => (i === 0 ? 0 : (v.scenes.find((s) => s.canh === c)?.start ?? 0) - 14));
  const ends = starts.map((s, i) => (i + 1 < starts.length ? starts[i + 1] : plan.outAt + 30));
  const gap = 12;
  const w = (CARD.w - gap * (order.length - 1)) / order.length;
  return (
    <div style={{ position: 'absolute', left: CARD.x, top: CARD.y + CARD.h + 26, width: CARD.w, height: 10, display: 'flex', gap }}>
      {order.map((c, i) => {
        const p = interpolate(frame, [starts[i], ends[i]], [0, 1], clamp);
        return (
          <div key={c} style={{ width: w, height: 10, borderRadius: 5, background: C.line, overflow: 'hidden' }}>
            <div style={{ width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, #E9852B, ${C.gold})` }} />
          </div>
        );
      })}
    </div>
  );
};

const allChunks = (v: DocVideo): Chunk[] => {
  const timing = new Map(v.board.voice.sentences.map((s) => [s.id, s]));
  return v.script.sentences.flatMap((s) => {
    const t = timing.get(s.id);
    return t ? chunkSentence(s.text, t.start, t.end) : [];
  });
};

const Subtitle: React.FC<{ chunks: Chunk[]; frame: number }> = ({ chunks, frame }) => {
  let k = -1;
  for (let i = 0; i < chunks.length; i++) {
    const until = i + 1 < chunks.length ? Math.min(chunks[i + 1].from, chunks[i].to + 16) : chunks[i].to + 16;
    if (frame >= chunks[i].from && frame < until) k = i;
  }
  if (k < 0) return null;
  const c = chunks[k];
  const pop = interpolate(frame, [c.from, c.from + 5], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: 'absolute', left: 36, right: 36, top: 1455, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          background: 'rgba(13, 30, 62, 0.92)',
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 44,
          lineHeight: 1.2,
          padding: '14px 30px 16px',
          borderRadius: 20,
          border: '2px solid rgba(255, 203, 82, 0.45)',
          boxShadow: '0 12px 28px rgba(0,0,0,0.32)',
          textAlign: 'center',
          maxWidth: 960,
          transform: `scale(${0.94 + 0.06 * pop})`,
          opacity: 0.5 + 0.5 * pop,
        }}
      >
        <Runs words={c.words} hi="#FFCB52" hiWeight={900} />
      </div>
    </div>
  );
};

const Avatar: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: `linear-gradient(135deg, ${C.gold2}, ${C.gold} 55%, #D9892B)`,
      boxShadow: '0 0 0 4px rgba(255,246,229,0.9), 0 8px 20px rgba(0,0,0,0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: C.navy,
      fontWeight: 900,
      fontSize: size * 0.4,
      letterSpacing: '-0.02em',
    }}
  >
    {KENH.tat}
  </div>
);

/** Channel strip under the subtitles; at the end the follow button pulses. */
const ChannelStrip: React.FC<{ frame: number; endAt: number }> = ({ frame, endAt }) => {
  const on = interpolate(frame, [endAt, endAt + 12], [0, 1], clamp);
  const beat = on * (0.5 + 0.5 * Math.sin(((frame - endAt) / 30) * Math.PI * 2.2));
  return (
    <div style={{ position: 'absolute', left: CARD.x + 6, top: 1592, display: 'flex', alignItems: 'center', gap: 20 }}>
      <Avatar size={88} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: C.cream, fontWeight: 800, fontSize: 38 }}>{KENH.ten}</span>
          <span
            style={{
              background: C.gold,
              color: C.navy,
              fontWeight: 900,
              fontSize: 24,
              padding: '6px 16px',
              borderRadius: 20,
              scale: String(1 + 0.08 * beat),
              boxShadow: `0 0 ${8 + 18 * beat}px rgba(242,181,68,${0.3 + 0.5 * beat})`,
            }}
          >
            + FOLLOW
          </span>
        </div>
        <span style={{ color: C.muted, fontWeight: 600, fontSize: 25 }}>{KENH.khauHieu}</span>
      </div>
    </div>
  );
};

const Sources: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      right: 70,
      top: 1742,
      textAlign: 'center',
      color: 'rgba(214,226,244,0.62)',
      fontWeight: 500,
      fontSize: 21,
      lineHeight: 1.35,
    }}
  >
    <div>{text}</div>
    <div style={{ marginTop: 6, color: 'rgba(214,226,244,0.48)' }}>Giọng đọc AI · Thông tin tham khảo, không thay tư vấn pháp lý</div>
  </div>
);

/** The pen hand (see HAND_DOC): a pen low in the card shows the hand cut by the card's edge, a pen high in the card a
 * hand and short forearm that fades out. The fade and the shadow are baked into the image, so no CSS filter or mask. */
const PenHand: React.FC<{ plan: Plan; frame: number; box?: Box; yOffset?: number }> = ({ plan, frame, box = CARD, yOffset = 0 }) => {
  const pen = handAt(plan.pens, plan.cam, frame, box.w, box.h);
  if (!pen) return null;
  const s = HAND_SCALE / HAND_DOC.k;
  const fadeMask = 'linear-gradient(to bottom, #000 0%, #000 38%, rgba(0,0,0,0) 58%)';
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, overflow: 'hidden', pointerEvents: 'none' }}>
      <Img
        src={staticFile(HAND_DOC.src)}
        style={{
          position: 'absolute',
          left: pen[0] - HAND_DOC.tipX * s,
          top: pen[1] - yOffset - HAND_DOC.tipY * s,
          width: HAND_DOC.w * s,
          height: HAND_DOC.h * s,
          maskImage: fadeMask,
          WebkitMaskImage: fadeMask,
        }}
      />
    </div>
  );
};
