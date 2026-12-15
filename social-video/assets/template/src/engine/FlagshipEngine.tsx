import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const C = {
  bg: '#070a10',
  surface: 'rgba(13, 18, 28, 0.88)',
  white: '#f8fafc',
  cream: '#f4f0e6',
  mute: '#94a3b8',
  amber: '#f5b041',
  red: '#ef4444',
  teal: '#14b8a6',
};

export const font = '"Noto Sans Display", "DejaVu Sans", sans-serif';
export const mono = '"DejaVu Sans Mono", monospace';
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const ramp = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: easeOut});

/**
 * 3-Layer 2.5D Parallax World:
 * - Layer 0 (0.35x): Real Esri Satellite Imagery (wide -> mid -> close) with cinematic grade
 * - Layer 1 (0.70x): Architectural coordinate grid & subtle telemetry hairlines
 * - Layer 2 (1.00x): 2.5D Perspective Hero Stage for foreground motion graphics
 */
export const ParallaxWorld: React.FC<{
  dir: string;
  total: number;
  midAt: number;
  closeAt: number;
  camX: number;
  camY: number;
  dim: number;
  children: React.ReactNode;
}> = ({dir, total, midAt, closeAt, camX, camY, dim, children}) => {
  const f = useCurrentFrame();
  const midOp = interpolate(f, [midAt - 14, midAt + 14], [0, 1], cl);
  const closeOp = interpolate(f, [closeAt - 14, closeAt + 14], [0, 1], cl);
  const wideScale = interpolate(f, [0, midAt + 14], [1.06, 1.48], cl);
  const midScale = interpolate(f, [midAt - 14, closeAt + 14], [1.04, 1.4], cl);
  const closeScale = interpolate(f, [closeAt - 14, total], [1.04, 1.24], cl);

  // Subtle organic 2.5D camera breathing
  const driftX = Math.sin(f / 55) * 10;
  const driftY = Math.cos(f / 68) * 8;
  const rotY = Math.sin(f / 80) * 1.8;
  const rotX = Math.cos(f / 95) * 1.2;

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* LAYER 0: Real Esri Satellite (0.35x parallax) */}
      <AbsoluteFill style={{transform: `translate(${-(camX * 0.35) + driftX * 0.35}px, ${-(camY * 0.35) + driftY * 0.35}px)`}}>
        <AbsoluteFill style={{transform: `scale(${wideScale})`, filter: 'saturate(0.65) contrast(1.12) brightness(0.92)'}}>
          <Img src={staticFile(`${dir}/map/wide.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{opacity: midOp, transform: `scale(${midScale})`, filter: 'saturate(0.65) contrast(1.12) brightness(0.92)'}}>
          <Img src={staticFile(`${dir}/map/mid.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{opacity: closeOp, transform: `scale(${closeScale})`, filter: 'saturate(0.62) contrast(1.12) brightness(0.92)'}}>
          <Img src={staticFile(`${dir}/map/close.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Cinematic Color Grade & Vignette */}
      <AbsoluteFill style={{background: `rgba(7, 10, 16, ${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, transparent 28%, rgba(4,6,11,0.82) 100%)'}} />

      {/* LAYER 1: Midground Architectural Grid (0.7x parallax) */}
      <AbsoluteFill style={{
        opacity: 0.14,
        transform: `translate(${-(camX * 0.7) + driftX * 0.7}px, ${-(camY * 0.7) + driftY * 0.7}px)`,
        backgroundImage: `
          linear-gradient(to right, rgba(248,250,252,0.22) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(248,250,252,0.22) 1px, transparent 1px)
        `,
        backgroundSize: '120px 120px',
      }} />

      {/* LAYER 2: 2.5D Perspective Hero Stage (1.0x) */}
      <AbsoluteFill style={{perspective: 1400}}>
        <AbsoluteFill style={{
          transform: `translate(${driftX}px, ${driftY}px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          transformStyle: 'preserve-3d',
        }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Animated Line-Art SVG Icons (Self-Drawing, Zero AI Look) ---------- */
const ICON_PATHS: Record<string, string[]> = {
  bank: [
    'M12 22 L108 22 L60 6 Z',
    'M24 22 L24 86', 'M48 22 L48 86', 'M72 22 L72 86', 'M96 22 L96 86',
    'M10 86 L110 86', 'M6 98 L114 98',
  ],
  building: [
    'M22 104 L22 18 L74 18 L74 104',
    'M74 44 L102 44 L102 104',
    'M12 104 L112 104',
    'M36 36 L46 36', 'M56 36 L64 36',
    'M36 56 L46 56', 'M56 56 L64 56',
    'M36 76 L46 76', 'M56 76 L64 76',
  ],
  wallet: [
    'M14 28 L98 28 Q108 28 108 38 L108 90 Q108 100 98 100 L14 100 Q8 100 8 92 L8 36 Q8 28 14 28 Z',
    'M76 54 L108 54 L108 76 L76 76 Q66 76 66 65 Q66 54 76 54 Z',
    'M20 28 L88 14 L92 28',
  ],
  key: [
    'M36 60 A22 22 0 1 0 36 59.9 Z',
    'M58 60 L110 60',
    'M90 60 L90 76', 'M104 60 L104 72',
  ],
  chartUp: [
    'M14 98 L106 98', 'M14 98 L14 18',
    'M22 82 L48 58 L68 68 L102 26',
    'M84 26 L102 26 L102 44',
  ],
  shield: [
    'M60 10 L102 26 L102 58 C102 84 82 102 60 110 C38 102 18 84 18 58 L18 26 Z',
    'M42 60 L54 72 L80 44',
  ],
};

export const LineIcon: React.FC<{
  name: keyof typeof ICON_PATHS;
  at: number;
  size?: number;
  color?: string;
  dur?: number;
}> = ({name, at, size = 120, color = C.amber, dur = 24}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ramp(f, at, dur);
  const paths = ICON_PATHS[name] || ICON_PATHS.chartUp;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{overflow: 'visible', filter: `drop-shadow(0 0 12px ${color}55)`}}>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={360}
          strokeDashoffset={360 * (1 - k)}
        />
      ))}
    </svg>
  );
};

/* ---------- Editorial Real Photo Collage Frame (Documentary Style) ---------- */
export const EditorialPhoto: React.FC<{
  src: string;
  caption?: string;
  at: number;
  until: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rot?: number;
}> = ({src, caption, at, until, x = 540, y = 620, w = 780, h = 460, rot = -1.5}) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const kIn = ramp(f, at, 14);
  const kOut = interpolate(f, [until - 10, until], [1, 0], cl);
  const zoom = interpolate(f, [at, until], [1.0, 1.08], cl);
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y - h / 2, width: w,
      opacity: kIn * kOut, transform: `translateY(${(1 - kIn) * 32}px) rotate(${rot}deg)`,
      background: C.cream, padding: '14px 14px 18px', borderRadius: 4,
      boxShadow: '0 28px 65px rgba(0,0,0,0.78)',
    }}>
      <div style={{width: '100%', height: h, overflow: 'hidden', background: '#111'}}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${zoom})`,
            filter: 'grayscale(35%) contrast(1.12) brightness(0.95)',
          }}
        />
      </div>
      {caption && (
        <div style={{fontFamily: mono, fontSize: 20, fontWeight: 700, color: '#1e293b', marginTop: 10, letterSpacing: 0.5}}>
          {caption}
        </div>
      )}
    </div>
  );
};
