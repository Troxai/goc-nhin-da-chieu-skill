"""Subtitles (.srt) and YouTube chapters from the script and the voice timing.

usage: python -I tools/make_srt.py SCRIPT_JSON VOICE_JSON OUT_SRT [OUT_CHAPTERS_TXT]

- One cue per sentence, split at a comma (or a space) near the middle when it is longer than
  two lines of MAX_LINE characters; the time is shared by word count, which suits Vietnamese
  (one syllable per word).
- Chapters: one per scene, at the second before the camera reaches it; titles come from
  script.json "muc_luc" ({scene: title}), else from the scene's first sentence. A chapter shorter
  than 10 s is dropped, and with fewer than 3 left no chapter file is written (YouTube shows none).
"""
import json
import os
import sys

MAX_LINE = 50
HOLD = 0.35  # seconds a cue stays after the words end, if the next sentence leaves room
# a line may well start with one of these (Vietnamese has no word boundaries to go by, so these help)
JOIN = {"và", "mà", "thì", "để", "của", "trước", "khi", "nhưng", "hay", "hoặc", "với", "cho", "từ", "đến",
        "trong", "bằng", "theo", "là", "vì", "nên", "nếu", "rồi", "chỉ", "còn", "đã", "sẽ", "phải", "cần",
        "có", "đang", "vẫn", "thường", "những"}

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")


def stamp(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def best_break(text, limit):
    """Index of the space to break at: near the middle, after punctuation or before a joining word,
    with both sides within `limit` characters when that is possible."""
    mid = len(text) / 2
    best, score = None, None
    for i, ch in enumerate(text):
        if ch != " ":
            continue
        left, right = text[:i], text[i + 1:]
        sc = abs(i - mid) / len(text)
        if left[-1] in ",:;":
            sc -= 0.25
        elif right.split()[0].lower() in JOIN:
            sc -= 0.12
        if max(len(left), len(right)) > limit:
            sc += 1
        if score is None or sc < score:
            best, score = i, sc
    return best


def wrap(text):
    """At most two lines."""
    if len(text) <= MAX_LINE:
        return text
    i = best_break(text, MAX_LINE)
    return text[:i] + "\n" + text[i + 1:]


def split(text):
    """Pieces of at most two lines each."""
    if len(text) <= 1.8 * MAX_LINE:  # a full two-line cue reads badly, and needs an odd break
        return [text]
    i = best_break(text, 2 * MAX_LINE)
    return split(text[:i].strip()) + split(text[i + 1:].strip())


def main():
    script = json.load(open(sys.argv[1], encoding="utf-8"))
    voice = json.load(open(sys.argv[2], encoding="utf-8"))
    fps = voice["fps"]
    timing = {s["id"]: s for s in voice["sentences"]}
    sents = [s for s in script["sentences"] if s["id"] in timing]
    cues = []
    for k, s in enumerate(sents):
        t0 = timing[s["id"]]["start"] / fps
        t1 = timing[s["id"]]["end"] / fps
        nxt = timing[sents[k + 1]["id"]]["start"] / fps if k + 1 < len(sents) else t1 + 2
        pieces = split(s["text"].strip())
        words = [len(p.split()) for p in pieces]
        at = t0
        for p, w in zip(pieces, words):
            span = (t1 - t0) * w / sum(words)
            cues.append([at, at + span, wrap(p)])
            at += span
        cues[-1][1] = min(t1 + HOLD, nxt - 0.05)
    with open(sys.argv[3], "w", encoding="utf-8", newline="\n") as f:
        for i, (a, b, text) in enumerate(cues, 1):
            f.write(f"{i}\n{stamp(a)} --> {stamp(b)}\n{text}\n\n")
    print(f"{len(cues)} dòng phụ đề cho {len(sents)} câu -> {sys.argv[3]}")

    if len(sys.argv) > 4:
        titles = script.get("muc_luc", {})
        first = {}
        for s in sents:
            first.setdefault(s["canh"], s["text"])
        lines = []
        for i, sc in enumerate(voice["scenes"]):
            t = 0 if i == 0 else max(0, int(sc["start"] / fps - 1.0))
            title = titles.get(sc["canh"]) or first.get(sc["canh"], sc["canh"]).rstrip(".?!")
            if lines and t - lines[-1][0] < 10:  # YouTube wants every chapter to last 10 s or more
                continue
            lines.append((t, title))
        if len(lines) > 1 and voice["frames"] / fps - lines[-1][0] < 10:
            lines.pop()
        if len(lines) < 3:  # YouTube shows chapters only from 3 of them, the first at 0:00
            if os.path.exists(sys.argv[4]):
                os.remove(sys.argv[4])
            print(f"chỉ có {len(lines)} chương dài từ 10 giây: YouTube cần ít nhất 3, nên không ghi tệp chương")
            return
        with open(sys.argv[4], "w", encoding="utf-8", newline="\n") as f:
            for t, title in lines:
                f.write(f"{t // 60}:{t % 60:02d} {title}\n")
        print(f"{len(lines)} chương -> {sys.argv[4]}")


if __name__ == "__main__":
    main()
