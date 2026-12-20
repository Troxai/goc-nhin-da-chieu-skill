"""Windows: copies the headless browser Remotion downloaded for this project to a short path.

In a deep project folder the browser's path passes 260 characters and it does not start: the render
stops with "spawn ... chrome-headless-shell.exe ENOENT". remotion.config.ts then uses the copy in
~/.video-ve-tay/chrome-headless-shell (or the path in the VVT_BROWSER environment variable).

Run it once after `npm install` and the first render attempt (that attempt downloads the browser),
or after `npx remotion browser ensure`. After a Remotion upgrade, run it with --moi to replace the copy.

usage: python -I tools/browser_short.py [--moi]
"""
import os
import shutil
import sys

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dest = os.path.join(os.path.expanduser("~"), ".video-ve-tay", "chrome-headless-shell")


def long(p):
    """Windows path that may pass 260 characters."""
    p = os.path.abspath(p)
    return p if os.name != "nt" or p.startswith("\\\\?\\") else "\\\\?\\" + p


base = os.path.join(root, "node_modules", ".remotion", "chrome-headless-shell")
found = None
for d, _, files in os.walk(long(base)):
    if "chrome-headless-shell.exe" in files or "chrome-headless-shell" in files:
        found = d
        break
if not found:
    sys.exit("chưa có trình duyệt trong node_modules/.remotion: chạy `npx remotion browser ensure` rồi chạy lại")
if os.path.exists(dest):
    if "--moi" not in sys.argv:
        print("đã có bản sao:", dest)
        sys.exit(0)
    shutil.rmtree(dest)
shutil.copytree(found, dest)
print("đã chép trình duyệt sang", dest)
