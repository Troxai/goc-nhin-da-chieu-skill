"""Production line: picks up videos the writers finished in their own copies and runs the whole chain on each.

  python -I -X utf8 tools/day_chuyen.py [--ra ../20-video] [--het 19] [--cho 60] [--song-song 2]

Every --cho seconds, for each ../lam-*/src/videos/vNN/XONG that is new (or was rewritten since it was handled):
  1. copy the writer's video folder into src/videos/vNN
  2. npx tsc --noEmit (it checks every file under src, registered or not): on error log it and skip the video
  3. register the video in src/videos/index.ts
  4. tools/lam.py vNN --ra <ra>: real voice, speech check, timing, mix, render, cover (log in <SP>/log-vNN.txt);
     when it fails the video is unregistered again so it cannot break the other renders
  5. tools/dang_bai.py vNN --ra <ra>: captions, hashtags, tags; the writer's nguon.md is copied next to the video

--song-song videos (default 2) are worked on at once: the voice and speech check of one (network and CPU, about
4 minutes) run while another renders. Every render bundles all of src/, so steps 1–3, lam.py's writes to src/
and every render take turns through the file lock <SP>/render.lock (the same lock lam.py uses).

A video whose MP4 in --ra is newer than its XONG marker counts as done, so the line can be stopped and started
again without redoing work. Progress lines go to stdout and <SP>/day-chuyen.txt. Stops after --het videos or
when the file <SP>/dung exists (the videos already started are finished first).
Run from the project folder (video-doc), with SP_DIR set like for lam.py.
"""
import glob
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.getcwd()
SP = os.environ.get("SP_DIR") or os.path.join(ROOT, ".tam")
os.makedirs(SP, exist_ok=True)
NPX = "npx.cmd" if os.name == "nt" else "npx"

args = sys.argv[1:]


def opt(name, default):
    if name in args:
        k = args.index(name)
        v = args[k + 1]
        del args[k : k + 2]
        return v
    return default


out_root = os.path.abspath(opt("--ra", os.path.join(ROOT, "..", "20-video")))
target = int(opt("--het", "19"))
wait = int(opt("--cho", "60"))
workers = int(opt("--song-song", "2"))
status = os.path.join(SP, "day-chuyen.txt")
INDEX = os.path.join(ROOT, "src", "videos", "index.ts")
said = threading.Lock()  # one line at a time in the status file
kit = threading.Lock()  # dang_bai.py rewrites the shared dang-bai.csv and DANH-SACH.md


def say(msg):
    line = time.strftime("%H:%M:%S ") + msg
    with said:
        print(line, flush=True)
        open(status, "a", encoding="utf-8").write(line + "\n")


class RenderLock:
    """The lock lam.py takes around renders and its writes to src/ (same file, same rules)."""

    def __enter__(self):
        self.path = os.path.join(SP, "render.lock")
        while True:
            try:
                fd = os.open(self.path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                os.write(fd, str(os.getpid()).encode())
                os.close(fd)
                return self
            except FileExistsError:
                try:
                    if time.time() - os.path.getmtime(self.path) > 1800:
                        os.remove(self.path)
                        continue
                except FileNotFoundError:
                    continue
                time.sleep(3)

    def __exit__(self, *exc):
        try:
            os.remove(self.path)
        except FileNotFoundError:
            pass


def tsc():
    r = subprocess.run([NPX, "tsc", "--noEmit", "-p", "."], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return r.returncode == 0, (r.stdout + r.stderr).strip()


def export_name(vid):
    src = open(os.path.join(ROOT, "src", "videos", vid, "index.ts"), encoding="utf-8").read()
    m = re.search(r"export const (\w+)\s*:", src)
    return m.group(1) if m else vid.upper()


def write_index(s):
    # whole-file replace, so a reader never sees half a file
    tmp = INDEX + ".tmp"
    open(tmp, "w", encoding="utf-8").write(s)
    os.replace(tmp, INDEX)


def register(vid):
    s = open(INDEX, encoding="utf-8").read()
    if re.search(rf"^\s*{vid}:", s, re.M):
        return
    name = export_name(vid)
    imports = list(re.finditer(r"^import .*;\n", s, re.M))
    at = imports[-1].end()
    s = s[:at] + f"import {{ {name} }} from './{vid}';\n" + s[at:]
    s = re.sub(r"\n};\s*$", f"\n  {vid}: {name},\n}};\n", s)
    write_index(s)


def unregister(vid):
    s = open(INDEX, encoding="utf-8").read()
    s = re.sub(rf"^import \{{ \w+ \}} from './{vid}';\n", "", s, flags=re.M)
    s = re.sub(rf"^\s*{vid}: \w+,\n", "", s, flags=re.M)
    write_index(s)


def output_mp4(vid):
    found = glob.glob(os.path.join(out_root, f"{int(vid[1:]):02d}-*", "*.mp4"))
    return max(found, key=os.path.getmtime) if found else None


def markers():
    for marker in sorted(glob.glob(os.path.join(ROOT, "..", "lam-*", "src", "videos", "v[0-9][0-9]", "XONG"))):
        yield os.path.basename(os.path.dirname(marker)), marker, os.path.getmtime(marker)


handled = {}  # vid -> mtime of the XONG marker when it was handled
done = []
state = threading.Lock()
for vid, marker, mt in markers():
    mp4 = output_mp4(vid)
    if mp4 and os.path.getmtime(mp4) > mt:
        handled[vid] = mt
        done.append(vid)


def work(vid, marker):
    src_dir = os.path.dirname(marker)
    writer = os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(src_dir))))
    note = open(marker, encoding="utf-8", errors="replace").read().strip().splitlines()
    say(f"{vid} từ {writer}: {note[0] if note else ''}")
    dest = os.path.join(ROOT, "src", "videos", vid)
    with RenderLock():
        unregister(vid)
        if os.path.exists(dest):
            shutil.rmtree(dest)
        shutil.copytree(src_dir, dest)
        ok, out = tsc()
        if not ok:
            ok, out = tsc()  # once more: a stray file of another run can fail it once
        if not ok:
            say(f"{vid} LỖI tsc, bỏ qua:\n{out[:1500]}")
            shutil.rmtree(dest)
            return
        register(vid)
    t0 = time.time()
    log = os.path.join(SP, f"log-{vid}.txt")
    with open(log, "w", encoding="utf-8") as f:
        r = subprocess.run([sys.executable, "-I", "-X", "utf8", "tools/lam.py", vid, "--ra", out_root], stdout=f, stderr=subprocess.STDOUT)
    tail = open(log, encoding="utf-8", errors="replace").read().splitlines()
    summary = [l for l in tail if l.startswith(vid + " ") or "ghi chú" in l or "LƯU Ý" in l or "bìa:" in l or "KIỂM" in l]
    if r.returncode != 0:
        with RenderLock():
            unregister(vid)
        say(f"{vid} LỖI dây chuyền (mã {r.returncode}), đã gỡ đăng ký. Cuối log:\n" + "\n".join(tail[-25:]))
        return
    with kit:
        d = subprocess.run([sys.executable, "-I", "-X", "utf8", "tools/dang_bai.py", vid, "--ra", out_root], capture_output=True, text=True, encoding="utf-8", errors="replace")
        folder = next((p for p in glob.glob(os.path.join(out_root, f"{int(vid[1:]):02d}-*")) if os.path.isdir(p)), None)
        if folder and os.path.exists(os.path.join(dest, "nguon.md")):
            shutil.copy(os.path.join(dest, "nguon.md"), os.path.join(folder, "nguon.md"))
    with state:
        if vid not in done:
            done.append(vid)
        n = len(done)
    say(f"{vid} XONG sau {(time.time() - t0) / 60:.1f} phút · {n}/{target}\n  " + "\n  ".join(summary[-8:]) + ("\n  " + d.stdout.strip().splitlines()[0] if d.stdout.strip() else ""))


def safe_work(vid, marker):
    try:
        work(vid, marker)
    except Exception as e:  # one broken video must not stop the line
        say(f"{vid} LỖI không lường trước: {e!r}")


say(f"bắt đầu · ra {out_root} · đích {target} video · {workers} video cùng lúc · đã có {len(done)}: {', '.join(sorted(done))}")
pool = ThreadPoolExecutor(workers)
running = {}
while not os.path.exists(os.path.join(SP, "dung")):
    with state:
        if len(done) >= target:
            break
    for vid, marker, mt in markers():
        busy = vid in running and not running[vid].done()
        if handled.get(vid) != mt and not busy:
            handled[vid] = mt
            running[vid] = pool.submit(safe_work, vid, marker)
    time.sleep(wait)
pool.shutdown(wait=True)
say(f"dừng · {len(done)} video: {', '.join(sorted(done))}")
