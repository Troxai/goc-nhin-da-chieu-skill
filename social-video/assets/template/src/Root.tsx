import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {VnIndexDay9ThangBoard, TOTAL as VNINDEX_TOTAL} from './episodes/2026-12-21-vn-index-day-9-thang';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VnIndexDay9ThangBoard" component={VnIndexDay9ThangBoard} durationInFrames={VNINDEX_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
