import { Audio } from '@remotion/media';
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LOI_KET } from './noi-dung';
import { DISCLAIMER_AT, PAPER, PLAN, WORLD } from './plan';
import { Board } from './wb/Board';
import { Hand } from './wb/Hand';
import { cameraAt, handAt } from './wb/engine';

/** Whiteboard draft: one big sheet of paper, a camera that travels between scenes, a hand that draws. */
export const VideoVeTay: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = cameraAt(PLAN.cam, frame);
  const pen = handAt(PLAN.pens, PLAN.cam, frame, width, height);
  return (
    <AbsoluteFill style={{ backgroundColor: '#efe8db', overflow: 'hidden' }}>
      {/* voice, music and effects, mixed by tools/make_audio.py */}
      <Audio src={staticFile('mix.wav')} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: WORLD.w,
          height: WORLD.h,
          transformOrigin: '0 0',
          translate: `${width / 2 - cam.x * cam.z}px ${height / 2 - cam.y * cam.z}px`,
          scale: String(cam.z),
        }}
      >
        <Img src={staticFile(PAPER.src)} style={{ position: 'absolute', left: PAPER.x, top: PAPER.y, width: PAPER.w, height: PAPER.h }} />
        {/* marker ink soaks into the paper: the drawing multiplies with the paper grain */}
        <div style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply' }}>
          <Board order={PLAN.order} fx={PLAN.fx} frame={frame} width={WORLD.w} height={WORLD.h} />
        </div>
      </div>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 80% 75% at 48% 45%, rgba(0,0,0,0) 58%, rgba(70,48,25,0.16) 100%)',
        }}
      />
      {pen ? <Hand x={pen[0]} y={pen[1]} /> : null}
      <Disclaimer frame={frame} />
    </AbsoluteFill>
  );
};

/** The spoken disclaimer, also on screen until the end. */
const Disclaimer: React.FC<{ frame: number }> = ({ frame }) => {
  const op = interpolate(frame, [DISCLAIMER_AT, DISCLAIMER_AT + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (op <= 0 || !LOI_KET.chu) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 30, opacity: op }}>
      <div
        style={{
          background: 'rgba(24, 36, 60, 0.86)',
          color: '#FFF8EC',
          fontFamily: "'Segoe UI', Arial, sans-serif",
          fontSize: 30,
          fontWeight: 600,
          padding: '12px 34px',
          borderRadius: 40,
          boxShadow: '0 6px 18px rgba(30, 20, 10, 0.25)',
        }}
      >
        {LOI_KET.chu}
      </div>
    </AbsoluteFill>
  );
};
