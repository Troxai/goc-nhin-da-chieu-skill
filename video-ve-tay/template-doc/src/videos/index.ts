import { DocVideo } from '../doc/types';
import { V01 } from './v01';
import { V02 } from './v02';
import { V03 } from './v03';
import { V04 } from './v04';
import { V24 } from './v24';
import { V25 } from './v25';
import { V99 } from './v99';

/** Every vertical video of the series, by id (public/<id>/mix.wav holds its sound). */
export const VIDEOS: Record<string, DocVideo> = {
  v01: V01,
  v02: V02,
  v03: V03,
  v04: V04,
  v24: V24,
  v25: V25,
  v99: V99,
};
