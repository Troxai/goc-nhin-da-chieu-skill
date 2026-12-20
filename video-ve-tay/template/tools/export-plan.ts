// Writes the plan's timing (report, camera, sound marks) as JSON for tools/make_audio.py.
// Bundle with esbuild for node, then: node export-plan.cjs OUT.json
import { writeFileSync } from 'fs';
import { PLAN } from '../src/plan';

const out = process.argv[2];
writeFileSync(
  out,
  JSON.stringify({
    duration: PLAN.duration,
    fps: 30,
    report: PLAN.report,
    cam: PLAN.cam,
    sfx: PLAN.sfx,
  }),
);
console.log(PLAN.report.join('\n'));
