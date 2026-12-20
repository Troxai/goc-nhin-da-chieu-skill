import { Composition, Still } from 'remotion';
import { CatalogDoc, CoverDoc, VideoDoc } from './doc/VideoDoc';
import { FRAME } from './doc/theme';
import { VIDEOS } from './videos';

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
    {Object.values(VIDEOS).map((v) => (
      <Still key={`b${v.id}`} id={`BIA-${v.id.toUpperCase()}`} component={CoverDoc} defaultProps={{ id: v.id }} width={FRAME.w} height={FRAME.h} />
    ))}
    <Composition id="CATALOG" component={CatalogDoc} defaultProps={{ id: 'v99' }} durationInFrames={9} fps={30} width={FRAME.w} height={FRAME.h} />
  </>
);
