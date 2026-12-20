import { Composition } from 'remotion';
import { VideoVeTay } from './VideoVeTay';
import { PLAN } from './plan';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="VideoVeTay" component={VideoVeTay} durationInFrames={PLAN.duration} fps={30} width={1920} height={1080} />
    </>
  );
};
