import React from 'react';
import { Img, staticFile } from 'remotion';
import { HAND } from './handConfig';

/** Rigid photo hand (like video 1): only moves, keeps the same size on screen whatever the camera zoom. */
export const Hand: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  if (!HAND.src) return <PlaceholderPen x={x} y={y} />;
  const s = HAND.scale;
  return (
    <Img
      src={staticFile(HAND.src)}
      style={{
        position: 'absolute',
        left: x - HAND.tipX * s,
        top: y - HAND.tipY * s,
        width: HAND.w * s,
        height: HAND.h * s,
        filter: 'drop-shadow(14px 18px 14px rgba(0,0,0,0.20))',
      }}
    />
  );
};

/** Stand-in until the hand photo is cut out: a marker whose nib sits on the pen point. */
const PlaceholderPen: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg
    width={600}
    height={600}
    viewBox="0 0 600 600"
    style={{ position: 'absolute', left: x, top: y, overflow: 'visible', filter: 'drop-shadow(12px 16px 10px rgba(0,0,0,0.22))' }}
  >
    <g transform="rotate(52)">
      <path d="M 0 0 L 34 -9 L 34 9 Z" fill="#3a3a3a" />
      <rect x={34} y={-17} width={60} height={34} rx={4} fill="#d9d9d9" />
      <rect x={94} y={-22} width={380} height={44} rx={10} fill="#202020" />
      <rect x={150} y={-22} width={110} height={44} fill="#f2f2f2" />
    </g>
  </svg>
);
