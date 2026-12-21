import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {QuyNhaO2027Board, TOTAL as QNO_TOTAL, FPS as QNO_FPS} from './episodes/2026-12-21-quy-nha-o-2027';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="QuyNhaO2027Board" component={QuyNhaO2027Board} durationInFrames={QNO_TOTAL} fps={QNO_FPS} width={1080} height={1920} />
  </>
);
