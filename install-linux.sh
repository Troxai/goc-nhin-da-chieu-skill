#!/usr/bin/env bash
# CÃ i Ä‘áº·t mÃ´i trÆ°á»ng goc-nhin-da-chieu-skill trÃªn Linux / Antigravity Cloud / GitHub Actions.
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"

echo "== 1/4 Kiá»ƒm tra cÃ´ng cá»¥ há»‡ thá»‘ng =="
if command -v apt-get >/dev/null 2>&1 && [[ "$(id -u)" == "0" || -x "$(command -v sudo)" ]]; then
  SUDO=""
  [[ "$(id -u)" == "0" ]] || SUDO="sudo"
  $SUDO apt-get update -qq || true
  $SUDO apt-get install -y -qq ffmpeg jq rsync python3-pip >/dev/null || true
fi
echo "node: $(node -v 2>/dev/null || echo missing), python3: $(python3 --version 2>/dev/null || echo missing), ffmpeg: $(ffmpeg -version 2>/dev/null | head -1 || echo missing)"

echo "== 2/4 CÃ i thÆ° viá»‡n Python (edge-tts, pillow, numpy, pyyaml, google-api) =="
python3 -m pip install --user --break-system-packages -q \
  pillow numpy requests pyyaml edge-tts \
  google-api-python-client google-auth-oauthlib google-auth-httplib2 2>/dev/null || \
python3 -m pip install --user -q \
  pillow numpy requests pyyaml edge-tts \
  google-api-python-client google-auth-oauthlib google-auth-httplib2

echo "== 3/4 CÃ i Ä‘áº·t Node packages cho Remotion =="
(cd "$REPO/social-video/assets/template" && npm install --silent)

echo "== 4/4 Kiá»ƒm tra render thá»­ 1 khung hÃ¬nh =="
(cd "$REPO/social-video/assets/template" && npx remotion still src/index.ts FptBoard out/test.png --frame=600 --scale=0.25 --gl=swangle)
echo "XONG! áº¢nh kiá»ƒm tra táº¡i: $REPO/social-video/assets/template/out/test.png"
