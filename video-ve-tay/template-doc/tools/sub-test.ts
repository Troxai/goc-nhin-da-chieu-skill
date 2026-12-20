// Prints how each sentence of one video is cut into subtitle chunks: node sub-test.cjs VIDEO_ID
import { chunkSentence, plain } from '../src/doc/subs';
import { VIDEOS } from '../src/videos';

const v = VIDEOS[process.argv[2]];
const t = new Map(v.board.voice.sentences.map((s) => [s.id, s]));
for (const s of v.script.sentences) {
  const x = t.get(s.id)!;
  console.log(s.id, chunkSentence(s.text, x.start, x.end).map((c) => c.words.map(plain).join(' ')).join('  |  '));
}
