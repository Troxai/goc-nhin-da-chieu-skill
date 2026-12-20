// Layout check without rendering the video: one still at the end of every cell (all drawn, before the
// camera leaves), the closing overview and the cover, then one contact sheet.
//   node tools/xem.mjs v01 [out_dir]      → out_dir/v01-xem.jpg (default .tam/xem)
// Needs src/videos/<id>/voice.json (a draft from voice_draft.py is enough) and public/<id>/mix.wav.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const vid = process.argv[2];
const out = path.resolve(process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '.tam/xem');
fs.mkdirSync(out, { recursive: true });
const ID = vid.toUpperCase();
const voice = JSON.parse(fs.readFileSync(`src/videos/${vid}/voice.json`, 'utf8'));
const browser = path.join(os.homedir(), '.video-ve-tay', 'chrome-headless-shell', 'chrome-headless-shell.exe');
const browserExecutable = fs.existsSync(browser) ? browser : null;

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), rspack: true, webpackOverride: (c) => c });
const comp = await selectComposition({ serveUrl, id: ID, inputProps: { id: vid }, browserExecutable });
// each cell once its last sentence has been read (drawing done, camera not yet moving on)
const cells = [...new Set(voice.sentences.map((s) => s.canh))];
const frames = cells.map((c) => {
  const last = voice.sentences.filter((s) => s.canh === c).pop();
  return Math.min(comp.durationInFrames - 1, Math.round(last.end) + 4);
});
frames.push(comp.durationInFrames - 1);
// --khung 120,480,…: these frames instead
const k = process.argv.indexOf('--khung');
if (k > 0) frames.splice(0, frames.length, ...process.argv[k + 1].split(',').map(Number));
const files = [];
for (const f of frames) {
  const file = path.join(out, `${vid}-f${f}.jpg`);
  await renderStill({ serveUrl, composition: comp, frame: f, output: file, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable, inputProps: { id: vid } });
  files.push(file);
}
const cov = await selectComposition({ serveUrl, id: `BIA-${ID}`, inputProps: { id: vid }, browserExecutable });
const cf = path.join(out, `${vid}-bia.jpg`);
await renderStill({ serveUrl, composition: cov, output: cf, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable, inputProps: { id: vid } });
files.push(cf);
const sheet = path.join(out, `${vid}-xem.jpg`);
execFileSync('python', ['-I', path.resolve('tools/sheet.py'), sheet, ...files], { stdio: 'inherit' });
console.log(`khung: ${frames.join(', ')} · bảng: ${sheet}`);
