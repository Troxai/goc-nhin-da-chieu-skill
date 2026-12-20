/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Windows: in a deep folder the headless browser Remotion downloads into node_modules has a path longer
// than 260 characters and does not start (spawn ENOENT). tools/browser_short.py copies it to a short path;
// renders use that copy when it exists, or the browser in VVT_BROWSER when that is set.
const shortBrowser =
  process.env.VVT_BROWSER ||
  path.join(os.homedir(), ".video-ve-tay", "chrome-headless-shell", "chrome-headless-shell.exe");
if (fs.existsSync(shortBrowser)) {
  Config.setBrowserExecutable(shortBrowser);
}

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// VVT_GL=swiftshader renders with software GL instead of Chrome's default: the same pixels (diff 0). Once, while renders
// here ran 3–5 times slower than usual with the CPU mostly idle, it took 63 s instead of 157 s for 150 frames, but it
// did not end that slowdown every time. Unset leaves Chrome's default.
if (process.env.VVT_GL) {
  Config.setChromiumOpenGlRenderer(process.env.VVT_GL as Parameters<typeof Config.setChromiumOpenGlRenderer>[0]);
}
