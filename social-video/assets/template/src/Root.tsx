import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {TyGiaUsd25725Board, TOTAL as TG_TOTAL, FPS as TG_FPS} from './episodes/2026-12-20-ty-gia-usd-25725';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="TyGiaUsd25725Board" component={TyGiaUsd25725Board} durationInFrames={TG_TOTAL} fps={TG_FPS} width={1080} height={1920} />
  </>
);
