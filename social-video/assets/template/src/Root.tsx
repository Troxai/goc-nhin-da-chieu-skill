import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {DauGiaThuThiemBoard, TOTAL as DAU_GIA_TOTAL} from './episodes/2026-12-19-dau-gia-thu-thiem';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="DauGiaThuThiemBoard" component={DauGiaThuThiemBoard} durationInFrames={DAU_GIA_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
