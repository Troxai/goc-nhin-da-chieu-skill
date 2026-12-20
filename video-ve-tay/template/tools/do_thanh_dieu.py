"""Đo cao độ (F0) từng chữ trong clip giọng đọc, để biết một chữ được đọc thanh gì.

Dùng khi asr_check báo một câu sai MỘT DẤU ở từ ít gặp ("vi bằng" nghe ra "vì bằng", "ví bằng").
Whisper hay đoán dấu theo từ thường gặp, nên giọng đọc có thể vẫn đúng. Đo trước khi đổi chữ.

  python -I -X utf8 tools/do_thanh_dieu.py tts/v11/s02.wav [tts/v11/s07.wav ...]
      in mỗi chữ: chữ[độ cao trung bình, độ dốc], tính bằng nửa cung so với trung vị cả câu
  python -I -X utf8 tools/do_thanh_dieu.py tts/v11/s02.wav --chu vi,vì,ví
      in cao độ từng khung 10 ms quanh chữ đó (kèm chữ trước và sau), dấu | là ranh giới chữ

Đọc kết quả (giọng Thanh Bình, đo 12/2026):
  ngang  cao (+3 đến +6) và phẳng          huyền  thấp (dưới 0), phẳng hoặc đi xuống
  sắc    đi lên tới cuối âm                 nặng   thấp, ngắn, tắt đột ngột
So với chính các chữ cùng thanh trong câu. Ranh giới chữ của whisper lệch được 50–100 ms:
phần đầu khung có thể là đuôi chữ trước, nên xem cả dãy khung chứ đừng chỉ nhìn độ dốc.
Đo được cao độ chứ không đo được nguyên âm: "cược" đọc thành "cực" (cùng thanh nặng) thì không thấy.
"""
import argparse
import os

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

SR = 16000


def load(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    x /= (np.abs(x).max() or 1.0)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g)
    return x


def yin(x, fmin=70, fmax=400, frame=0.04, hop=0.01, thresh=0.15):
    """F0 theo YIN; khung lặng hoặc không rõ cao độ trả NaN."""
    n, h = int(frame * SR), int(hop * SR)
    tmin, tmax = int(SR / fmax), int(SR / fmin)
    floor = 0.1 * np.sqrt(np.mean(x ** 2) + 1e-12)
    times, f0 = [], []
    for s in range(0, len(x) - n - tmax, h):
        seg = x[s:s + n + tmax]
        base = seg[:n]
        d = np.array([0.0] + [np.dot(base - seg[t:t + n], base - seg[t:t + n]) for t in range(1, tmax + 1)])
        cm = np.ones_like(d)
        cm[1:] = d[1:] * np.arange(1, tmax + 1) / np.maximum(np.cumsum(d[1:]), 1e-12)
        tau = None
        for t in range(tmin, tmax):
            if cm[t] < thresh:
                while t + 1 < tmax and cm[t + 1] < cm[t]:
                    t += 1
                tau = t
                break
        times.append((s + n / 2) / SR)
        f0.append(SR / tau if (tau and np.sqrt(np.mean(base ** 2)) > floor) else np.nan)
    return np.array(times), np.array(f0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clips", nargs="+")
    ap.add_argument("--chu", default="", help="các chữ cần xem từng khung, cách nhau dấu phẩy")
    ap.add_argument("--model", default="mobiuslabsgmbh/faster-whisper-large-v3-turbo")
    args = ap.parse_args()
    from faster_whisper import WhisperModel
    model = WhisperModel(args.model, device="cpu", compute_type="int8", local_files_only=True)
    want = {w.strip().lower() for w in args.chu.split(",") if w.strip()}
    for path in args.clips:
        x = load(path)
        t, f = yin(x)
        med = np.nanmedian(f)
        # pass samples, not the path: some PyAV versions break faster-whisper's own decoder
        segs, _ = model.transcribe(x.astype(np.float32), language="vi", word_timestamps=True, beam_size=5)
        words = [w for sg in segs for w in sg.words]
        print(f"\n== {os.path.basename(path)} · trung vị {med:.0f} Hz")
        if not want:
            row = []
            for w in words:
                m = (t >= w.start) & (t <= w.end) & ~np.isnan(f)
                v = 12 * np.log2(f[m] / med) if m.sum() else np.array([])
                if len(v) >= 4:
                    k = max(2, len(v) // 4)
                    row.append(f"{w.word.strip()}[{v.mean():+.1f} {v[-k:].mean() - v[:k].mean():+.1f}]")
                else:
                    row.append(f"{w.word.strip()}[?]")
            print("  " + "  ".join(row))
            continue
        for i, w in enumerate(words):
            if w.word.strip(" ,.?!:").lower() not in want:
                continue
            a, b = words[max(0, i - 1)], words[min(len(words) - 1, i + 1)]
            m = (t >= a.start) & (t <= b.end)
            cells = []
            for tt, ff in zip(t[m], f[m]):
                mark = "|" if min(abs(tt - w.start), abs(tt - w.end)) < 0.006 else ""
                cells.append(mark + ("  ." if np.isnan(ff) else f"{12 * np.log2(ff / med):+3.0f}"))
            print(f"  {a.word.strip()} [{w.word.strip()} {w.start:.2f}-{w.end:.2f}] {b.word.strip()}:")
            print("   " + " ".join(cells))


if __name__ == "__main__":
    main()
