import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {LaiSuatTietKiemBoard, TOTAL as TOTAL_LS} from './episodes/2026-12-19-lai-suat-tiet-kiem';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="LaiSuatTietKiemBoard" component={LaiSuatTietKiemBoard} durationInFrames={TOTAL_LS} fps={30} width={1080} height={1920} />
  </>
);
