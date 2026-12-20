// Writes one video's plan timing (report, camera, sound marks) as JSON for tools/make_audio.py.
// Bundle with esbuild for node, then: node export-plan.cjs VIDEO_ID OUT.json   (VIDEO_ID e.g. v01)
import { writeFileSync } from 'fs';
import { planOf } from '../src/doc/planOf';
import { VIDEOS } from '../src/videos';

const [id, out] = process.argv.slice(2);
const v = VIDEOS[id];
if (!v) throw new Error(`không có video ${id}; có: ${Object.keys(VIDEOS).join(' ')}`);
const P = planOf(v);
writeFileSync(out, JSON.stringify({ duration: P.duration, fps: 30, report: P.report, cam: P.cam, sfx: P.sfx, outAt: P.outAt }));
console.log(P.report.join('\n'));
