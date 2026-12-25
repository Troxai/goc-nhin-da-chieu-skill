import { DocScript, DocVideo, Scene } from '../../doc/types';
import { Voice } from '../../plan';
import { board } from './noi-dung';
import script from './script.json';
import voice from './voice.json';

export const V09: DocVideo = {
  id: 'v09',
  script: script as DocScript,
  board: { ...board, voice: voice as Voice },
  scenes: (voice as { scenes: Scene[] }).scenes,
};
