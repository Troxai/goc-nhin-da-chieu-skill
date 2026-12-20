import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {LongThanhLuiBoard, TOTAL as LT_TOTAL, FPS as LT_FPS} from './episodes/2026-12-20-long-thanh-lui-2027';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="LongThanhLuiBoard" component={LongThanhLuiBoard} durationInFrames={LT_TOTAL} fps={LT_FPS} width={1080} height={1920} />
  </>
);
