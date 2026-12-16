import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {ThuHoiDatBoard, TOTAL as THU_HOI_DAT_TOTAL} from './episodes/2026-12-16-thu-hoi-dat';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ThuHoiDatBoard" component={ThuHoiDatBoard} durationInFrames={THU_HOI_DAT_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
