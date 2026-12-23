import { DocVideo } from '../doc/types';
import { V01 } from './v01';
import { V02 } from './v02';
import { V05 } from './v05';
import { V99 } from './v99';

/** Every vertical video of the series, by id (public/<id>/mix.wav holds its sound). */
export const VIDEOS: Record<string, DocVideo> = {
  v01: V01,
  v02: V02,
  v05: V05,
  v99: V99,
};
