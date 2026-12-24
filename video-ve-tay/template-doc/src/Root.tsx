import { Composition, Still } from 'remotion';
import { CatalogDoc, CoverDoc, VideoDoc } from './doc/VideoDoc';
import { FRAME } from './doc/theme';
import { VIDEOS } from './videos';
import { NoxhSketchnoteVideo } from './videos/noxh01/NoxhSketchnoteVideo';
import noxh01Timing from './videos/noxh01/timingFrames.json';

export const RemotionRoot: React.FC = () => (
  <>
    {Object.values(VIDEOS).map((v) => (
      <Composition
        key={v.id}
        id={v.id.toUpperCase()}
        component={VideoDoc}
        defaultProps={{ id: v.id }}
        durationInFrames={v.board.voice.frames}
        fps={30}
        width={FRAME.w}
        height={FRAME.h}
      />
    ))}
    <Composition
      id="NOXH01"
      component={NoxhSketchnoteVideo}
      durationInFrames={noxh01Timing.frames}
      fps={30}
      width={FRAME.w}
      height={FRAME.h}
    />
    {Object.values(VIDEOS).map((v) => (
      <Still key={`b${v.id}`} id={`BIA-${v.id.toUpperCase()}`} component={CoverDoc} defaultProps={{ id: v.id }} width={FRAME.w} height={FRAME.h} />
    ))}
    <Composition id="CATALOG" component={CatalogDoc} defaultProps={{ id: 'v99' }} durationInFrames={9} fps={30} width={FRAME.w} height={FRAME.h} />
  </>
);
