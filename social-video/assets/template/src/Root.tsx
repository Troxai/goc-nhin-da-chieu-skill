import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {Bitcoin9Tuan, TOTAL as BTC_TOTAL} from './episodes/2026-12-14-bitcoin-9-tuan';
import {VangSjcGeo, TOTAL as GOLD_GEO_TOTAL} from './episodes/2026-12-14-vang-sjc-geo';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Bitcoin9Tuan" component={Bitcoin9Tuan} durationInFrames={BTC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VangSjcGeo" component={VangSjcGeo} durationInFrames={GOLD_GEO_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
