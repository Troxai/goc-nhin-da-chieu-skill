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
