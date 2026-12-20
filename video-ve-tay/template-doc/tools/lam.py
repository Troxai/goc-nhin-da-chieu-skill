"""Runs the whole chain for vertical videos, one after another:

  python -I tools/lam.py v01 v02 ... [--buoc chu,giong,ghep,tron,xuat,bia] [--ra ../20-video]

  chu    text outlines (make_text) when textSpec.json changed
  giong  speech for every sentence (tts_gen of ../ban-nhap-ve-tay, which holds the TTS settings), shared
         closing clips copied from tts/_chung, ASR check, sentences heard wrong read again (2 rounds)
  ghep   voice track + timing (voice.json), camera plan; adds "nhip.cuoi" when the closing shot is short
  tron   music + whoosh mix (public/<id>/mix.wav)
  xuat   render <ID> to <ra>/<NN-slug>/<NN-slug>.mp4
  bia    cover still BIA-<ID> to <ra>/<NN-slug>/<NN-slug>-bia.jpg

Default: all steps. Run from the project folder (video-doc). Prints one block per video and a summary.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import time

ROOT = os.getcwd()
# the TTS tool reads .env.tts next to its own tools/ folder: this project's when it has one, else TTS_GEN or the
# horizontal draft project beside it (the key is never copied around)
TTS = os.environ.get("TTS_GEN") or (
    os.path.join(ROOT, "tools", "tts_gen.py")
    if os.path.exists(os.path.join(ROOT, ".env.tts"))
    else os.path.normpath(os.path.join(ROOT, "..", "ban-nhap-ve-tay", "tools", "tts_gen.py"))
)
SP = os.environ.get("SP_DIR") or os.path.join(ROOT, ".tam")
os.makedirs(SP, exist_ok=True)
NPX = "npx.cmd" if os.name == "nt" else "npx"
ESB = os.path.join(ROOT, "node_modules", ".bin", "esbuild.cmd" if os.name == "nt" else "esbuild")

args = sys.argv[1:]
steps = "chu,giong,ghep,tron,xuat,bia"
out_root = os.path.normpath(os.path.join(ROOT, "..", "20-video"))
if "--buoc" in args:
    k = args.index("--buoc")
    steps = args[k + 1]
    del args[k : k + 2]
if "--ra" in args:
    k = args.index("--ra")
    out_root = os.path.abspath(args[k + 1])
    del args[k : k + 2]
steps = set(steps.split(","))
vids = args


def run(cmd, log=True, **kw):
    t0 = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    out = (r.stdout or "") + (r.stderr or "")
    if log:
        print(f"  $ {' '.join(os.path.basename(c) if i == 0 else c for i, c in enumerate(cmd))[:150]}  ({time.time() - t0:.0f} s)", flush=True)
    if r.returncode != 0:
        print(out[-3000:], flush=True)
        raise SystemExit(f"lỗi ở bước: {cmd[:3]}")
    return out


class RenderLock:
    """One Remotion render, and one write to the shared sources (src/, the export-plan bundle), at a time on
    this machine: every render bundles all of src/, and the production line works on two videos at once.
    A lock left by a crashed run is taken over after 30 minutes."""

    def __enter__(self):
        self.path = os.path.join(SP, "render.lock")
        waited = False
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
                if not waited:
                    print("  chờ lượt dựng hình…", flush=True)
                    waited = True
                time.sleep(5)

    def __exit__(self, *exc):
        try:
            os.remove(self.path)
        except FileNotFoundError:
            pass


def newer(a, b):
    return not os.path.exists(b) or os.path.getmtime(a) > os.path.getmtime(b)


def bundle(name):
    out = os.path.join(SP, name + ".cjs")
    run([ESB, f"tools/{name}.ts", "--bundle", "--platform=node", "--format=cjs", f"--outfile={out}", "--log-level=warning"], log=False)
    return out


summary = []
for vid in vids:
    t_vid = time.time()
    d = os.path.join("src", "videos", vid)
    sc_path = os.path.join(d, "script.json")
    sc = json.load(open(sc_path, encoding="utf-8"))
    name = f"{sc['so']:02d}-{sc['slug']}"
    print(f"\n=== {vid} · {name} ===", flush=True)
    clip_dir = os.path.join("tts", vid)
    os.makedirs(clip_dir, exist_ok=True)
    os.makedirs(os.path.join("public", vid), exist_ok=True)
    notes = []

    if "chu" in steps and newer(os.path.join(d, "textSpec.json"), os.path.join(d, "text.json")):
        with RenderLock():  # src/ is read by every render's bundle: write it only when no render bundles
            print(run([sys.executable, "-I", "tools/make_text.py", os.path.join(d, "textSpec.json"), os.path.join(d, "text.json")]).strip().splitlines()[-1])

    if "giong" in steps:
        for s in sc["sentences"]:
            src = os.path.join("tts", "_chung", s["id"] + ".wav")
            dst = os.path.join(clip_dir, s["id"] + ".wav")
            if s["id"].startswith("k") and os.path.exists(src) and not os.path.exists(dst):
                shutil.copy(src, dst)
        # every sentence is read after a lead-in word that is cut off again (--moi): the voice tends to
        # swallow a sentence's first consonant otherwise (3 of 12 sentences in v03)
        out = run([sys.executable, "-I", TTS, sc_path, clip_dir, "--song-song", "3", "--moi", "--moi-tu", "Vâng."])
        print("  " + out.strip().splitlines()[-1])
        # every flagged take is kept with its score, so the best one can be put back at the end
        takes = {}
        keep_dir = os.path.join(SP, "lan-doc", vid)
        os.makedirs(keep_dir, exist_ok=True)
        for rnd in range(3):
            again = ["--chi", ",".join(bad)] if rnd else []
            out = run([sys.executable, "-I", "-X", "utf8", "tools/asr_check.py", sc_path, clip_dir] + again)
            m = re.search(r"cần nghe lại: (.*)", out)
            bad = [x.strip() for x in m.group(1).split(",")] if m and m.group(1).strip() != "không có" else []
            bad = [b for b in bad if not b.startswith("k")]
            ms = re.search(r"điểm: (.*)", out)
            score = {k: float(v) for k, v in (x.strip().split("=") for x in ms.group(1).split(",") if "=" in x)} if ms else {}
            for b in bad:
                kept = os.path.join(keep_dir, f"{b}.lan{rnd}.wav")
                shutil.copy(os.path.join(clip_dir, b + ".wav"), kept)
                takes.setdefault(b, []).append((score.get(b, 0.0), rnd, kept))
            if not bad:
                break
            lines = out.splitlines()
            for i, line in enumerate(lines):
                if "KIỂM" in line:
                    print("   ", line.strip(), "\n      ", lines[i + 1].strip() if i + 1 < len(lines) else "")
            if rnd == 2:
                picked = []
                for b in bad:
                    best = max(takes[b])
                    shutil.copy(best[2], os.path.join(clip_dir, b + ".wav"))
                    picked.append(f"{b} (giữ lần {best[1]}, điểm {best[0]:.2f})")
                notes.append("ASR còn lệch: " + ", ".join(picked))
                break
            print(f"  đọc lại {', '.join(bad)} (vòng {rnd + 1})", flush=True)
            # the voice tends to swallow a sentence's first consonant: read it after a lead-in word that is
            # cut off again (--moi); the changed request also gets a fresh reading instead of a cached one
            # (each round another lead-in word, and a fresh reading)
            try:
                run([sys.executable, "-I", TTS, sc_path, clip_dir, "--song-song", "3", "--chi", ",".join(bad), "--lam-lai", "--moi", "--moi-tu", ["Được.", "Rồi."][rnd]])
            except SystemExit as e:
                notes.append(f"đọc lại lỗi ({e}), giữ bản cũ")
                break

    if "ghep" in steps:
        with RenderLock():  # writes src/ (voice.json, script.json) and the shared export-plan bundle
            for attempt in range(2):
                out = run([sys.executable, "-I", "tools/voice_track.py", sc_path, clip_dir, os.path.join("public", vid, "voice.wav"), os.path.join(d, "voice.json")])
                print("  " + out.strip().splitlines()[0])
                cjs = bundle("export-plan")
                rep = run(["node", cjs, vid, os.path.join(SP, f"plan-{vid}.json")], log=False)
                late = [l for l in rep.splitlines() if "TRỄ" in l]
                for l in late:
                    print("   ", l.strip())
                if late:
                    notes.append(f"{len(late)} dòng TRỄ")
                m = re.search(r'"nhip": \{"cuoi": ([\d.]+)\}', rep)
                if m and attempt == 0:
                    sc.setdefault("nhip", {})["cuoi"] = float(m.group(1))
                    json.dump(sc, open(sc_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
                    print(f"  đặt nhip.cuoi = {m.group(1)} rồi ghép lại", flush=True)
                    continue
                break

    if "tron" in steps:
        out = run([sys.executable, "-I", "tools/make_audio.py", os.path.join(SP, f"plan-{vid}.json"), os.path.join(d, "voice.json"), os.path.join("public", vid, "voice.wav"), os.path.join("public", vid, "mix.wav")])
        print("  " + out.strip().splitlines()[-1])

    dest = os.path.join(out_root, name)
    os.makedirs(dest, exist_ok=True)
    if "xuat" in steps:
        mp4 = os.path.join(dest, name + ".mp4")
        with RenderLock():
            run([NPX, "remotion", "render", vid.upper(), mp4, "--log=error", "--crf=20"], shell=False)
        print(f"  video: {os.path.getsize(mp4) / 1e6:.1f} MB", flush=True)
    if "bia" in steps:
        jpg = os.path.join(dest, name + "-bia.jpg")
        # measure it with the cover checker of editpro-ai-thumbnail (size, contrast, light, safe areas, words)
        png, nen = os.path.join(SP, f"bia-{vid}.png"), os.path.join(SP, f"bia-{vid}-nen.png")
        with RenderLock():
            run([NPX, "remotion", "still", f"BIA-{vid.upper()}", jpg, "--log=error", "--jpeg-quality=92"])
            run([NPX, "remotion", "still", f"BIA-{vid.upper()}", png, "--log=error"], log=False)
            run([NPX, "remotion", "still", f"BIA-{vid.upper()}", nen, "--log=error", "--props=" + json.dumps({"id": vid, "anChu": True})], log=False)
        r = subprocess.run([sys.executable, "-I", "-X", "utf8", "tools/do_bia_doc.py", vid, png, nen], capture_output=True, text=True, encoding="utf-8", errors="replace")
        open(os.path.join(SP, f"do-bia-{vid}.txt"), "w", encoding="utf-8").write(r.stdout + r.stderr)
        verdict = [l for l in r.stdout.splitlines() if l.startswith("KẾT QUẢ")]
        print("  bìa:", verdict[-1] if verdict else f"mã {r.returncode}", flush=True)
        if r.returncode == 2:
            notes.append(f"bìa còn mục CHẶN (xem {SP}/do-bia-{vid}.txt)")
    took = time.time() - t_vid
    summary.append(f"{vid} {name}: {took / 60:.1f} phút" + (" · " + "; ".join(notes) if notes else ""))

print("\n--- xong ---")
print("\n".join(summary))
