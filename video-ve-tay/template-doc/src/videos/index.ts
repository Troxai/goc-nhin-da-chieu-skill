import { DocVideo } from '../doc/types';
import { V01 } from './v01';
import { V02 } from './v02';
import { V03 } from './v03';
import { V04 } from './v04';
import { V12 } from './v12';
import { V13 } from './v13';
import { V14 } from './v14';
import { V99 } from './v99';

/** Every vertical video of the series, by id (public/<id>/mix.wav holds its sound). */
export const VIDEOS: Record<string, DocVideo> = {
  v01: V01,
  v02: V02,
  v03: V03,
  v04: V04,
  v12: V12,
  v13: V13,
  v14: V14,
  v99: V99,
};
