import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {ChungCuHaNoiBoard, TOTAL as HN_TOTAL} from './episodes/2026-12-18-chung-cu-ha-noi';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ChungCuHaNoiBoard" component={ChungCuHaNoiBoard} durationInFrames={HN_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
