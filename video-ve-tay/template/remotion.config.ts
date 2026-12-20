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
