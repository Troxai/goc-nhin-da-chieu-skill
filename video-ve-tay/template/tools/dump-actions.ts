// Dumps every action of the plan (id, start, duration, paint order, pen) and the idle loops' start frames,
// to compare two versions of the plan: node dump-actions.cjs OUT.json
import { writeFileSync } from 'fs';
import { PLAN } from '../src/plan';

writeFileSync(
  process.argv[2],
  JSON.stringify({
    order: PLAN.order.map((a) => [a.id, a.start, a.dur, a.z, a.pen]),
    fx: [...PLAN.fx.entries()].map(([id, l]) => [id, l.map((x) => x.t0)]),
    cam: PLAN.cam,
    sfx: PLAN.sfx,
    duration: PLAN.duration,
  }),
);
