"""Sound for the whiteboard video, synthesised here (no samples are downloaded).

Music bed (soft mallet arpeggio, pad, bass, light percussion; Am-F-C-G at 84 bpm), whooshes on
camera moves, stamp thuds, ticks and a "wrong" blip for crossed-out things. The pen itself is
silent. Mixed under the voice: the music dips while the voice speaks, the whole mix is set to
-15 LUFS integrated with true peaks at most -1 dBTP.

usage: python -I make_audio.py PLAN_JSON VOICE_JSON VOICE_WAV OUT_WAV [STEM_DIR] [--nghi C]
  PLAN_JSON  from tools/export-plan.ts (camera keys, sound marks)
  VOICE_JSON src/data/voice.json (scene starts, for the music's sections)
  --nghi C   the scene where the music takes its quieter break (default: the scene about 60 % of
             the way through, with 5 scenes or more); --nghi - for no break

Music sections follow the scenes: intro over the first scene, then the main groove, the break, the
main groove again, and a sparse outro over the last scene.

A silent voice track (the draft timing from voice_draft.py) is allowed: the music and the effects are
then levelled against the real voice as measured on the Thanh Bình track, and the music ducks where
the sentences will be, so the draft sounds like the final mix without the words. Mix again once the
real voice is in.
"""
import json
import os
import sys
import wave

import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfilt

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
SR = 48000
rng = np.random.default_rng(1216)

argv = sys.argv[1:]
NGHI = None
if "--nghi" in argv:
    k = argv.index("--nghi")
    NGHI = argv[k + 1]
    del argv[k : k + 2]
plan_path, vjson_path, voice_path, out_path = argv[:4]
stem_dir = argv[4] if len(argv) > 4 else None
P = json.load(open(plan_path, encoding="utf-8"))
V = json.load(open(vjson_path, encoding="utf-8"))
FPS = P["fps"]
N = int(round(P["duration"] / FPS * SR))
T_END = N / SR


def sos(kind, f):
    return butter(2, f, kind, fs=SR, output="sos")


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(buf, x, t0, gain=1.0, pan=0.0):
    """Mix mono x into the stereo buffer at t0 seconds; constant-power pan (-1 left .. 1 right)."""
    i = int(round(t0 * SR))
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    a = (pan + 1) * np.pi / 4
    buf[i : i + n, 0] += x[:n] * gain * np.cos(a)
    buf[i : i + n, 1] += x[:n] * gain * np.sin(a)


def read_mono(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, path
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return x


# ------------------------------------------------------------------ loudness (ITU-R BS.1770)
K1 = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585])
K2 = ([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])


def lufs(x):
    """Integrated loudness of a mono (N,) or stereo (N, 2) signal at 48 kHz."""
    x = x.reshape(len(x), -1).astype(np.float64)
    y = lfilter(*K2, lfilter(*K1, x, axis=0), axis=0)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    p = np.square(y).sum(1)
    c = np.concatenate([[0], np.cumsum(p)])
    starts = np.arange(0, len(p) - blk, hop)
    z = (c[starts + blk] - c[starts]) / blk
    L = -0.691 + 10 * np.log10(z + 1e-12)
    z = z[L > -70]
    if not len(z):
        return -70.0
    rel = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[-0.691 + 10 * np.log10(z) > rel]
    return -0.691 + 10 * np.log10(z.mean())


def true_peak(x):
    x = x.reshape(len(x), -1)
    return 20 * np.log10(max(np.abs(resample_poly(x[:, c], 4, 1)).max() for c in range(x.shape[1])) + 1e-12)


# ------------------------------------------------------------------ voice
voice = np.zeros(N, np.float32)
v = read_mono(voice_path)[:N]
voice[: len(v)] = v
voice = sosfilt(sos("highpass", 70), voice).astype(np.float32)
# the Thanh Bình voice track of the sample video, measured: loudness, peak, and how much the music and
# effects move the loudness of the whole mix before it is normalised
REF_VOICE_LUFS, REF_VOICE_PEAK, REF_MIX_OVER_VOICE = -20.0, 0.78, -0.11
SILENT = float(np.abs(voice).max()) < 1e-4

# when the voice speaks (10 ms steps), smoothed: quick to dip, slow to come back, 80 ms early
hop = SR // 100
rms = np.sqrt(np.mean(np.square(voice[: len(voice) // hop * hop].reshape(-1, hop)), 1))
db = 20 * np.log10(rms + 1e-9)
active = db > db.max() - 32
if SILENT:  # where the words will be, from the timing file
    tt = (np.arange(len(active)) + 0.5) / 100
    active = np.zeros(len(active), bool)
    for s in V["sentences"]:
        active |= (tt >= s["start"] / FPS) & (tt < s["end"] / FPS)
duck = np.zeros(len(active))
g = 0.0
for i, a in enumerate(active):
    target = 1.0 if a else 0.0
    g += (target - g) * (1 - np.exp(-0.01 / (0.06 if target > g else 0.45)))
    duck[i] = g
duck = np.concatenate([duck[8:], np.zeros(8)])
duck_s = np.interp(np.arange(N) / SR, (np.arange(len(duck)) + 0.5) / 100, duck)

# ------------------------------------------------------------------ music
BPM = 84.0
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = [[57, 60, 64], [53, 57, 60], [52, 55, 60], [55, 59, 62]]  # Am, F, C/E, G
ROOT = [45, 41, 36, 43]  # A2, F2, C2, G2
ORDER = [s["canh"] for s in V["scenes"]]
scene = {s["canh"]: s["start"] / FPS for s in V["scenes"]}


def bar_at(t):
    return int(round(t / BAR))


n_sc = len(ORDER)
end_bar = int(np.ceil(T_END / BAR))
B_MAIN = bar_at(scene[ORDER[1]]) if n_sc > 1 else min(4, end_bar)
B_OUT = bar_at(scene[ORDER[-1]]) if n_sc >= 3 else max(B_MAIN, end_bar - 4)
brk = NGHI if NGHI else (ORDER[round(0.6 * (n_sc - 1))] if n_sc >= 5 else None)
if brk and brk != "-":
    i_brk = ORDER.index(brk)
    B_BREAK = bar_at(scene[brk])
    B_MAIN2 = bar_at(scene[ORDER[i_brk + 1]]) if i_brk + 1 < n_sc else B_OUT
else:
    B_BREAK = B_MAIN2 = B_OUT


def section(b):
    if b < B_MAIN:
        return "intro"
    if b < B_BREAK:
        return "main"
    if b < B_MAIN2:
        return "break"
    if b < B_OUT:
        return "main"
    return "outro"


_mallet = {}


def mallet(m):
    if m not in _mallet:
        f = mtof(m)
        t = np.arange(int(1.4 * SR)) / SR
        env = np.exp(-t / 0.45) * np.minimum(1, t / 0.004)
        x = (
            np.sin(2 * np.pi * f * t)
            + 0.22 * np.sin(2 * np.pi * 3.99 * f * t) * np.exp(-t / 0.07)
            + 0.06 * np.sin(2 * np.pi * 9.8 * f * t) * np.exp(-t / 0.018)
        )
        _mallet[m] = (x * env).astype(np.float32)
    return _mallet[m]


def pad(notes, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2), np.float32)
    for m in notes:
        f = mtof(m)
        for ch, det in ((0, -7), (1, 7)):
            fd = f * 2 ** (det / 1200)
            ph = rng.uniform(0, 2 * np.pi)
            s = np.zeros(n)
            for k in range(1, 10):
                if fd * k > 2200:
                    break
                s += np.sin(2 * np.pi * fd * k * t + ph * k) / k * 0.88**k
            out[:, ch] += s
    env = np.minimum(1, t / 0.5) * np.clip((dur - t) / 0.9, 0, 1)
    return out * env[:, None]


def bass(m, dur):
    f = mtof(m)
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t / 0.8) * np.minimum(1, t / 0.006)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.3) + 0.1 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.15)
    return (x * env).astype(np.float32)


def kick():
    t = np.arange(int(0.35 * SR)) / SR
    f = 48 + 70 * np.exp(-t / 0.035)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(1, t / 0.002)).astype(np.float32)


def shaker():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    x = sosfilt(sos("bandpass", [5500, 11000]), rng.standard_normal(n))
    return (x * np.minimum(1, t / 0.012) * np.exp(-t / 0.03)).astype(np.float32)


KICK = kick()
SHAKERS = [shaker() for _ in range(6)]
PADS = [pad(c + [c[0] + 12], BAR + 0.9) for c in CHORDS]

music = np.zeros((N + 3 * SR, 2), np.float32)
nbars = int(np.ceil(T_END / BAR))
for b in range(nbars):
    t0 = b * BAR
    ch = b % 4
    sec = section(b)
    tones = CHORDS[ch] + [CHORDS[ch][0] + 12, CHORDS[ch][1] + 12]
    i0 = int(round((t0 - 0.25) * SR))
    seg = PADS[ch]
    if 0 <= i0 < len(music):
        n = min(len(seg), len(music) - i0)
        music[i0 : i0 + n] += seg[:n] * (0.05 if sec != "break" else 0.06)
    if sec == "main":
        for i, idx in enumerate([0, 2, 4, 2, 1, 3, 4, 3]):
            add(music, mallet(tones[idx] + 12), t0 + i * BEAT / 2, 0.11 if i % 2 == 0 else 0.08, -0.3 if i % 2 else 0.3)
    else:
        for i, idx in enumerate([0, 2, 4, 3]):
            add(music, mallet(tones[idx] + 12), t0 + i * BEAT, 0.1, -0.25 if i % 2 else 0.25)
    if sec in ("main", "break") or (sec == "intro" and b >= 2):
        add(music, bass(ROOT[ch] + 12, 2 * BEAT), t0, 0.17)
        add(music, bass(ROOT[ch] + 12, 2 * BEAT), t0 + 2 * BEAT, 0.12)
    if sec == "main":
        for k in (0, 2):
            add(music, KICK, t0 + k * BEAT, 0.16)
        for k in range(8):
            add(music, SHAKERS[(b * 8 + k) % 6], t0 + k * BEAT / 2, 0.035 if k % 2 else 0.02, 0.35)
music = music[:N]
fade_in = np.minimum(1, np.arange(N) / (1.2 * SR))
fade_out = np.clip((T_END - np.arange(N) / SR) / 3.5, 0, 1)
music *= (fade_in * fade_out)[:, None]

# ------------------------------------------------------------------ effects
sfx = np.zeros((N, 2), np.float32)


def svf_band(x, fc, q):
    f = 2 * np.sin(np.pi * fc / SR)
    low = band = 0.0
    out = np.empty_like(x)
    for i in range(len(x)):
        high = x[i] - low - q * band
        band += f[i] * high
        low += f[i] * band
        out[i] = band
    return out


def whoosh(dur, f0, f1, f2, q=0.9):
    n = int(dur * SR)
    u = np.arange(n) / n
    fc = np.where(u < 0.5, f0 + (f1 - f0) * (u / 0.5) ** 1.3, f1 + (f2 - f1) * ((u - 0.5) / 0.5))
    y = svf_band(rng.standard_normal(n), fc, q)
    y += 0.5 * sosfilt(sos("lowpass", 260), rng.standard_normal(n))
    return (y * np.sin(np.pi * u) ** 2).astype(np.float32)


def stamp():
    t = np.arange(int(0.45 * SR)) / SR
    f = 55 + 70 * np.exp(-t / 0.02)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.1)
    body = sosfilt(sos("bandpass", [250, 900]), rng.standard_normal(len(t))) * np.exp(-t / 0.035) * 0.5
    click = sosfilt(sos("highpass", 2500), rng.standard_normal(len(t))) * np.exp(-t / 0.004) * 0.35
    return (thud + body + click).astype(np.float32)


def tick():
    t = np.arange(int(0.2 * SR)) / SR
    f = 1250 * (1 - 0.22 * np.minimum(1, t / 0.04))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return ((np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-t / 0.05) * np.minimum(1, t / 0.002)).astype(np.float32)


def wrong():
    def tone(f, d):
        t = np.arange(int(d * SR)) / SR
        x = np.sin(2 * np.pi * f * t) + 0.4 * np.sign(np.sin(2 * np.pi * f * t))
        return sosfilt(sos("lowpass", 1400), x) * np.minimum(1, t / 0.005) * np.exp(-t / 0.12)

    a1, a2 = tone(233, 0.15), tone(185, 0.26)
    out = np.zeros(int(0.12 * SR) + len(a2))
    out[: len(a1)] += a1
    out[int(0.12 * SR) :] += a2
    return out.astype(np.float32)


def peak_norm(x):
    return x / (np.abs(x).max() + 1e-9)


vpk = REF_VOICE_PEAK if SILENT else np.abs(voice).max()
GAIN_DB = {"whoosh": -18, "whoosh-long": -15, "stamp": -9, "tick": -17, "cross": -17}
STAMP, TICK, WRONG = peak_norm(stamp()), peak_norm(tick()), peak_norm(wrong())
cams = P["cam"]
last = {}
counts = {}
MIN_GAP = {"tick": 5, "cross": 10, "stamp": 10, "whoosh": 10, "whoosh-long": 10}  # frames; one cross = 2 strokes
for e in P["sfx"]:
    k, f = e["kind"], e["f"]
    if f - last.get(k, -99) < MIN_GAP[k]:
        continue
    last[k] = f
    counts[k] = counts.get(k, 0) + 1
    g = vpk * 10 ** (GAIN_DB[k] / 20)
    t0 = f / FPS
    if k in ("whoosh", "whoosh-long"):
        nxt = next((c for c in cams if c["f"] > f), cams[-1])
        cur = next((c for c in reversed(cams) if c["f"] <= f), cams[0])
        dx = nxt["x"] - cur["x"]
        side = 0.0 if abs(dx) < 50 else float(np.sign(dx)) * 0.35
        dur = max(0.5, (nxt["f"] - f) / FPS + 0.25) if k == "whoosh" else 2.6
        w = peak_norm(whoosh(dur, 320, 1500, 450) if k == "whoosh" else whoosh(dur, 180, 900, 260, 0.7))
        half = len(w) // 2
        add(sfx, w[:half], t0 - 0.05, g, -side)
        add(sfx, w[half:], t0 - 0.05 + half / SR, g, side)
    elif k == "stamp":
        add(sfx, STAMP, t0 + 0.03, g)
    elif k == "tick":
        add(sfx, TICK, t0 + 0.05, g, 0.1)
    elif k == "cross":
        add(sfx, WRONG, t0, g)

# ------------------------------------------------------------------ mix
L_voice = REF_VOICE_LUFS if SILENT else lufs(voice)
# music sits 10 LU under the voice when nobody speaks and dips 6 dB more under the words
music *= 10 ** ((L_voice - 10 - lufs(music)) / 20)
music *= (10 ** (-6 * duck_s / 20))[:, None]
mix = np.stack([voice, voice], 1) * np.cos(np.pi / 4) + music + sfx

TARGET, CEIL = -15.0, -1.0
G = 10 ** ((TARGET - (REF_VOICE_LUFS + REF_MIX_OVER_VOICE if SILENT else lufs(mix))) / 20)
mix *= G


def limit(x, ceil_db):
    """Zero-phase look-around limiter: gain dips around each over (offline, so it can see ahead)."""
    ceil = 10 ** (ceil_db / 20)
    over = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[: len(x)]
    need = np.minimum(1.0, ceil / np.maximum(over, 1e-9))
    red = maximum_filter1d(1 - need, size=int(0.012 * SR))
    w = np.hanning(int(0.006 * SR))
    red = np.convolve(red, w / w.sum(), mode="same")
    red = np.maximum(red, 1 - need)
    return x * (1 - red)[:, None]


for _ in range(3):
    if true_peak(mix) <= CEIL - 0.05:
        break
    mix = limit(mix, CEIL - 0.2)

print(f"giọng {L_voice:.1f} LUFS · nhạc (lúc không đọc) {L_voice - 10:.1f}")
print(f"tiếng động: {counts}")
print(f"bản trộn: {lufs(mix):.2f} LUFS, đỉnh thật {true_peak(mix):.2f} dBTP, dài {N / SR:.2f} s")
if SILENT:
    print("giọng im lặng (giọng tạm): nhạc và tiếng động đặt theo mức giọng thật đo sẵn, nên bản trộn nhỏ hơn"
          " -15 LUFS vì chưa có lời. Trộn lại khi đã có giọng thật.")

# 16-bit with triangular dither
y = mix * 32767 + (rng.random(mix.shape) - rng.random(mix.shape))
y = np.clip(np.round(y), -32768, 32767).astype(np.int16)
os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(y.tobytes())

if stem_dir:
    os.makedirs(stem_dir, exist_ok=True)
    for name, s in (("nhac", music), ("tiengdong", sfx)):  # at the level they have in the mix
        z = np.clip(np.round(s * G * 32767), -32768, 32767).astype(np.int16)
        with wave.open(os.path.join(stem_dir, name + ".wav"), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(z.tobytes())
