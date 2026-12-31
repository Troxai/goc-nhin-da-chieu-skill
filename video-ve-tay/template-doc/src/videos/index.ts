import { DocVideo } from '../doc/types';
import { V01 } from './v01';
import { V02 } from './v02';
import { V03 } from './v03';
import { V04 } from './v04';
import { V20 } from './v20';
import { V21 } from './v21';
import { V22 } from './v22';
import { V99 } from './v99';

/** Every vertical video of the series, by id (public/<id>/mix.wav holds its sound). */
export const VIDEOS: Record<string, DocVideo> = {
  v01: V01,
  v02: V02,
  v03: V03,
  v04: V04,
  v20: V20,
  v21: V21,
  v22: V22,
  v99: V99,
};
