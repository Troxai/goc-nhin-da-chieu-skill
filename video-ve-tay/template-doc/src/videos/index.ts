import { DocVideo } from '../doc/types';
import { V01 } from './v01';
import { V99 } from './v99';

/** Every vertical video of the series, by id (public/<id>/mix.wav holds its sound). */
export const VIDEOS: Record<string, DocVideo> = {
  v01: V01,
  v99: V99,
};
