import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {GndcEditorialMixDemo, TOTAL as DEMO_TOTAL} from './episodes/gndc-editorial-mix-demo';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="GndcEditorialMixDemo" component={GndcEditorialMixDemo} durationInFrames={DEMO_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
