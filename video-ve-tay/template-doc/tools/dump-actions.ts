// Dumps every action of one video's plan (id, start, duration, paint order, pen) and the idle loops' start
// frames, to compare two versions of the plan: node dump-actions.cjs VIDEO_ID OUT.json
import { writeFileSync } from 'fs';
import { planOf } from '../src/doc/planOf';
import { VIDEOS } from '../src/videos';

const [id, out] = process.argv.slice(2);
const P = planOf(VIDEOS[id]);
writeFileSync(
  out,
  JSON.stringify({
    order: P.order.map((a) => [a.id, a.start, a.dur, a.z, a.pen]),
    fx: [...P.fx.entries()].map(([k, l]) => [k, l.map((x) => x.t0)]),
    cam: P.cam,
    sfx: P.sfx,
    duration: P.duration,
  }),
);
