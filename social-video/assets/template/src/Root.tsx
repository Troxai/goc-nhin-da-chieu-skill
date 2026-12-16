import React from 'react';
import {Composition} from 'remotion';
import {FptBoard, TOTAL} from './examples/FptBoard';
import {Bitcoin9Tuan, TOTAL as BTC_TOTAL} from './episodes/2026-12-14-bitcoin-9-tuan';
import {VangSjcGeo, TOTAL as GOLD_GEO_TOTAL} from './episodes/2026-12-14-vang-sjc-geo';
import {BdsLaiVayDoc, TOTAL as BDS_DOC_TOTAL} from './episodes/2026-12-14-bds-lai-vay';
import {BdsLaiVayMotion, TOTAL as BDS_MOTION_TOTAL} from './episodes/2026-12-14-bds-lai-vay-motion';
import {BdsLaiVayFlagship, TOTAL as BDS_FLAGSHIP_TOTAL} from './episodes/2026-12-14-bds-lai-vay-flagship';
import {LaiVayTienPhong, TOTAL as TP_TOTAL} from './episodes/2026-12-14-lai-vay-tien-phong';
import {LaiVayPro, TOTAL as PRO_TOTAL} from './episodes/2026-12-14-lai-vay-pro';
import {ThueDat2027, TOTAL as THUE_DAT_TOTAL} from './episodes/2026-12-16-thue-dat';
// Each episode: add <Composition id="<date>-<slug>" component={...} durationInFrames={TOTAL} .../>
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FptBoard" component={FptBoard} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Bitcoin9Tuan" component={Bitcoin9Tuan} durationInFrames={BTC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VangSjcGeo" component={VangSjcGeo} durationInFrames={GOLD_GEO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="BdsLaiVayDoc" component={BdsLaiVayDoc} durationInFrames={BDS_DOC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="BdsLaiVayMotion" component={BdsLaiVayMotion} durationInFrames={BDS_MOTION_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="BdsLaiVayFlagship" component={BdsLaiVayFlagship} durationInFrames={BDS_FLAGSHIP_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="LaiVayTienPhong" component={LaiVayTienPhong} durationInFrames={TP_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="LaiVayPro" component={LaiVayPro} durationInFrames={PRO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ThueDat2027" component={ThueDat2027} durationInFrames={THUE_DAT_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
