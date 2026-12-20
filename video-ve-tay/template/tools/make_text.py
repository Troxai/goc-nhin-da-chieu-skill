"""Pen strokes for hand-written text.

For every text item it writes the glyph outlines (one SVG path in item
coordinates: origin at the left end of the baseline, y down, px at the
requested size) and the pen strokes that trace each glyph's centre line in
writing order. In the video the outlines are revealed by a mask that grows
along those strokes while the pen tip follows them.

Vietnamese marks the font lacks (hook above, dot below, horn) are added as
ink strokes in the same pen width.

usage: python -I make_text.py SPEC.json OUT.json [DEBUG_DIR]
"""
import json
import math
import os
import sys
import unicodedata
from collections import defaultdict
from itertools import combinations

import cv2
import numpy as np
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

EM = 640  # raster px per em for the skeletons
HOOK, DOT, HORN = '̉', '̣', '̛'
GRAVE, ACUTE, TILDE = '̀', '́', '̃'
HAS_ABOVE = set('âêôăÂÊÔĂ')


def num(v):
    s = f'{v:.1f}'
    return s[:-2] if s.endswith('.0') else s


def build_kern(tt):
    """Pair kerning from the GPOS 'kern' feature (formats 1 and 2)."""
    if 'GPOS' not in tt:
        return lambda a, b: 0
    gpos = tt['GPOS'].table
    idx = set()
    for fr in gpos.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'kern':
            idx.update(fr.Feature.LookupListIndex)
    pairs, classed = {}, []
    for li in sorted(idx):
        lk = gpos.LookupList.Lookup[li]
        for st in lk.SubTable:
            if lk.LookupType == 9:
                st = st.ExtSubTable
            if type(st).__name__ != 'PairPos':
                continue
            if st.Format == 1:
                for g1, ps in zip(st.Coverage.glyphs, st.PairSet):
                    for r in ps.PairValueRecord:
                        v = getattr(r.Value1, 'XAdvance', 0) if r.Value1 is not None else 0
                        pairs.setdefault((g1, r.SecondGlyph), v or 0)
            elif st.Format == 2:
                classed.append((set(st.Coverage.glyphs), st))

    def kern(a, b):
        if (a, b) in pairs:
            return pairs[(a, b)]
        for cov, st in classed:
            if a in cov:
                c1 = st.ClassDef1.classDefs.get(a, 0) if st.ClassDef1 else 0
                c2 = st.ClassDef2.classDefs.get(b, 0) if st.ClassDef2 else 0
                r = st.Class1Record[c1].Class2Record[c2]
                return (getattr(r.Value1, 'XAdvance', 0) or 0) if r.Value1 is not None else 0
        return 0

    return kern


# ---------------------------------------------------------------- skeleton graph

def neighbours(S):
    """8-neighbourhood without the staircase diagonals (keeps the graph thin)."""
    N = {}
    for p in S:
        x, y = p
        nb = [q for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if q in S]
        for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            q = (x + dx, y + dy)
            if q in S and (x + dx, y) not in S and (x, y + dy) not in S:
                nb.append(q)
        N[p] = nb
    return N


def path_len(pts):
    return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


class Graph:
    def __init__(self, S, N):
        self.nodes = {}  # id -> (x, y)
        self.edges = []  # dict(a, b, pts) ; None when removed
        self.cycles = []  # closed pixel loops with no node
        node_of = {}
        deg = {p: len(N[p]) for p in S}
        # junction clusters
        nid = 0
        for p in S:
            if deg[p] >= 3 and p not in node_of:
                stack, members = [p], []
                node_of[p] = nid
                while stack:
                    c = stack.pop()
                    members.append(c)
                    for q in N[c]:
                        if deg[q] >= 3 and q not in node_of:
                            node_of[q] = nid
                            stack.append(q)
                self.nodes[nid] = tuple(np.mean(members, axis=0))
                nid += 1
        for p in S:
            if deg[p] <= 1:
                node_of[p] = nid
                self.nodes[nid] = (float(p[0]), float(p[1]))
                nid += 1
                if deg[p] == 0:
                    self.edges.append(dict(a=node_of[p], b=node_of[p], pts=[p, (p[0] + 1, p[1])]))
        seen = set()
        used = set()
        for p in S:
            if p not in node_of:
                continue
            for q in N[p]:
                if (p, q) in seen or node_of.get(q, -1) == node_of[p]:
                    continue
                chain = [p, q]
                prev, cur = p, q
                while cur not in node_of:
                    nxt = [r for r in N[cur] if r != prev]
                    if not nxt:
                        break
                    prev, cur = cur, nxt[0]
                    chain.append(cur)
                seen.add((p, q))
                seen.add((chain[-1], chain[-2]))
                used.update(chain)
                a, b = node_of[p], node_of.get(chain[-1], node_of[p])
                pts = [tuple(map(float, c)) for c in chain]
                pts[0] = self.nodes[a]
                pts[-1] = self.nodes[b]
                self.edges.append(dict(a=a, b=b, pts=pts))
        # pure loops (an 'o' has no node at all)
        for p in S:
            if p in used or p in node_of:
                continue
            loop, prev, cur = [p], None, p
            used.add(p)
            while True:
                nxt = [r for r in N[cur] if r != prev and r not in used]
                if not nxt:
                    break
                prev, cur = cur, nxt[0]
                used.add(cur)
                loop.append(cur)
            if len(loop) > 3:
                self.cycles.append([tuple(map(float, c)) for c in loop])

    def degree(self):
        d = defaultdict(int)
        for e in self.edges:
            if e is None:
                continue
            d[e['a']] += 1
            d[e['b']] += 1
        return d

    def prune(self, spur):
        """Drop short branches that end in a free end and hang off a junction (thinning artefacts)."""
        while True:
            deg = self.degree()
            best = None
            for i, e in enumerate(self.edges):
                if e is None or e['a'] == e['b']:
                    continue
                da, db = deg[e['a']], deg[e['b']]
                if (da == 1 and db >= 3) or (db == 1 and da >= 3):
                    L = path_len(e['pts'])
                    if L < spur and (best is None or L < best[0]):
                        best = (L, i)
            if best is None:
                break
            self.edges[best[1]] = None
            self.merge()

    def merge(self):
        """Join the two edges of any node left with exactly two."""
        changed = True
        while changed:
            changed = False
            inc = defaultdict(list)
            for i, e in enumerate(self.edges):
                if e is None:
                    continue
                inc[e['a']].append(i)
                inc[e['b']].append(i)
            for n, lst in inc.items():
                if len(lst) == 2 and lst[0] != lst[1]:
                    e1, e2 = self.edges[lst[0]], self.edges[lst[1]]
                    p1 = e1['pts'] if e1['b'] == n else e1['pts'][::-1]
                    p2 = e2['pts'] if e2['a'] == n else e2['pts'][::-1]
                    a = e1['a'] if e1['b'] == n else e1['b']
                    b = e2['b'] if e2['a'] == n else e2['a']
                    self.edges[lst[0]] = dict(a=a, b=b, pts=p1 + p2[1:])
                    self.edges[lst[1]] = None
                    changed = True
                    break


def direction(a, b):
    v = (b[0] - a[0], b[1] - a[1])
    n = math.hypot(*v) or 1.0
    return (v[0] / n, v[1] / n)


def angle(u, v):
    return math.acos(max(-1.0, min(1.0, u[0] * v[0] + u[1] * v[1])))


def walk_order(g):
    """Edges -> pen strokes: start top-left, at junctions keep going the straightest way."""
    edges = [e for e in g.edges if e is not None]
    inc = defaultdict(list)
    for i, e in enumerate(edges):
        inc[e['a']].append(i)
        if e['b'] != e['a']:
            inc[e['b']].append(i)
    unused = set(range(len(edges)))

    def free(n):
        c = 0
        for i in inc[n]:
            if i in unused:
                c += 2 if edges[i]['a'] == edges[i]['b'] else 1
        return c

    strokes = []
    while unused:
        cand = {edges[i][k] for i in unused for k in ('a', 'b')}
        odd = [n for n in cand if free(n) % 2 == 1]
        pool = odd or list(cand)
        cur = min(pool, key=lambda n: g.nodes[n][1] + 0.6 * g.nodes[n][0])
        path, heading = [], None
        while True:
            opts = []
            for i in inc[cur]:
                if i not in unused:
                    continue
                e = edges[i]
                if e['a'] == cur:
                    opts.append((i, e['pts'], e['b']))
                if e['b'] == cur:
                    opts.append((i, e['pts'][::-1], e['a']))
            if not opts:
                break

            def out_dir(pts):
                return direction(pts[0], pts[min(8, len(pts) - 1)])

            if heading is None:
                pref = (0.94, 0.34)
                i, pts, nxt = min(opts, key=lambda o: angle(pref, out_dir(o[1])))
            else:
                i, pts, nxt = min(opts, key=lambda o: angle(heading, out_dir(o[1])))
                if angle(heading, out_dir(pts)) > math.radians(115):
                    break
            unused.discard(i)
            path.extend(pts if not path else pts[1:])
            heading = direction(pts[max(0, len(pts) - 9)], pts[-1])
            cur = nxt
        if path:
            strokes.append(path)
    for loop in g.cycles:
        k = min(range(len(loop)), key=lambda i: (loop[i][1], loop[i][0]))
        loop = loop[k:] + loop[:k]
        if len(loop) > 2 and loop[1][0] > loop[0][0]:
            loop = [loop[0]] + loop[1:][::-1]  # counter-clockwise: leave the top going left
        strokes.append(loop + [loop[0]])
    return strokes


def smooth(pts, closed, win=7, step=4.0):
    a = np.array(pts, np.float64)
    if len(a) < 3:
        return a
    k = win // 2
    if closed:
        ext = np.concatenate([a[-k - 1:-1], a, a[1:k + 1]])
        sm = np.array([ext[i:i + win].mean(0) for i in range(len(a))])
    else:
        sm = a.copy()
        for i in range(1, len(a) - 1):
            r = min(k, i, len(a) - 1 - i)
            sm[i] = a[i - r:i + r + 1].mean(0)
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(sm, axis=0).T))]
    if seg[-1] < step:
        return sm[[0, -1]]
    n = max(2, int(round(seg[-1] / step)) + 1)
    t = np.linspace(0, seg[-1], n)
    return np.stack([np.interp(t, seg, sm[:, 0]), np.interp(t, seg, sm[:, 1])], 1)


def catmull(ctrl, step):
    ctrl = [np.array(c, np.float64) for c in ctrl]
    out = []
    for i in range(len(ctrl) - 1):
        p0 = ctrl[max(0, i - 1)]
        p1, p2 = ctrl[i], ctrl[i + 1]
        p3 = ctrl[min(len(ctrl) - 1, i + 2)]
        m = max(1, int(math.ceil(np.linalg.norm(p2 - p1) / step)))
        for j in range(m):
            t = j / m
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(ctrl[-1])
    return np.array(out)


# ---------------------------------------------------------------- font

def find_font(name):
    """A font file by path, or by file name in the project's fonts/ folder, the Windows fonts folder or the
    user's own fonts folder (fonts installed for one user only land there)."""
    if os.path.isfile(name):
        return name
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    places = [os.path.join(here, 'fonts'), os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts'),
              os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'Windows', 'Fonts'),
              '/usr/share/fonts', os.path.expanduser('~/.fonts'), os.path.expanduser('~/Library/Fonts')]
    for d in places:
        q = os.path.join(d, os.path.basename(name))
        if os.path.isfile(q):
            return q
    raise SystemExit(f'không tìm thấy phông {name}: cài phông (Google Fonts, giấy phép OFL) hoặc chép vào thư mục fonts/')


class Font:
    def __init__(self, path):
        path = find_font(path)
        self.tt = TTFont(path)
        self.upem = self.tt['head'].unitsPerEm
        self.cmap = self.tt.getBestCmap()
        self.gs = self.tt.getGlyphSet()
        self.hmtx = self.tt['hmtx']
        self.pil = ImageFont.truetype(path, EM, layout_engine=ImageFont.Layout.BASIC)
        self.kern = build_kern(self.tt)
        os2 = self.tt['OS/2']
        self.xh = getattr(os2, 'sxHeight', 0) or 0.5 * self.upem
        self.cap = getattr(os2, 'sCapHeight', 0) or 0.7 * self.upem
        self.cache = {}
        self.ink = self.glyph('o')[1] if self.has('o') else 0.08 * self.upem

    def has(self, ch):
        return ord(ch) in self.cmap

    def gname(self, ch):
        return self.cmap[ord(ch)]

    def adv(self, ch):
        return self.hmtx[self.gname(ch)][0]

    def bounds(self, ch):
        bp = BoundsPen(self.gs)
        self.gs[self.gname(ch)].draw(bp)
        return bp.bounds or (0, 0, self.adv(ch), self.xh)

    def outline(self, ch, s, tx, ty):
        pen = SVGPathPen(self.gs, ntos=num)
        self.gs[self.gname(ch)].draw(TransformPen(pen, (s, 0, 0, -s, tx, ty)))
        return pen.getCommands()

    def glyph(self, ch):
        """Pen strokes of one glyph in font units (y up), writing order; and the glyph's ink width."""
        if ch in self.cache:
            return self.cache[ch]
        l, t, r, b = self.pil.getbbox(ch, anchor='ls')
        pad = 14
        img = Image.new('L', (r - l + 2 * pad, b - t + 2 * pad), 0)
        ImageDraw.Draw(img).text((pad - l, pad - t), ch, fill=255, font=self.pil, anchor='ls')
        bw = (np.array(img) > 127).astype(np.uint8) * 255
        dt = cv2.distanceTransform(bw, cv2.DIST_L2, 5)
        sk = cv2.ximgproc.thinning(bw, thinningType=cv2.ximgproc.THINNING_GUOHALL)
        ys, xs = np.nonzero(sk)
        S = set(zip(xs.tolist(), ys.tolist()))
        k = self.upem / EM

        def to_fu(p):
            return ((p[0] - pad + l) * k, -(p[1] - pad + t) * k)

        if not S:
            self.cache[ch] = ([], 0.08 * self.upem)
            return self.cache[ch]
        ink = 2.0 * float(np.median(dt[ys, xs])) * k
        N = neighbours(S)
        # components, biggest first, the rest (dots, accents) left to right
        comp, comps = {}, []
        for p in S:
            if p in comp:
                continue
            stack, members = [p], []
            comp[p] = len(comps)
            while stack:
                c = stack.pop()
                members.append(c)
                for q in N[c]:
                    if q not in comp:
                        comp[q] = len(comps)
                        stack.append(q)
            comps.append(members)
        order = sorted(range(len(comps)), key=lambda i: -len(comps[i]))
        order = order[:1] + sorted(order[1:], key=lambda i: (min(p[0] for p in comps[i]), min(p[1] for p in comps[i])))
        out = []
        for ci in order:
            members = set(comps[ci])
            g = Graph(members, {p: N[p] for p in members})
            g.prune(spur=0.62 * ink / k)
            deg = g.degree()
            for stroke in walk_order(g):
                closed = len(stroke) > 3 and stroke[0] == stroke[-1]
                sm = smooth(stroke, closed)
                ip = np.clip(np.round(np.array(stroke)).astype(int), 0, [bw.shape[1] - 1, bw.shape[0] - 1])
                hw = float(np.percentile(dt[ip[:, 1], ip[:, 0]], 90))
                if not closed and len(sm) >= 2:
                    # free ends reach into the glyph's terminal
                    ends = [n for n, (x, y) in g.nodes.items() if deg[n] == 1]
                    for at, nb in ((0, 1), (-1, -2)):
                        if any(math.dist(sm[at], g.nodes[n]) < 3 for n in ends):
                            d = direction(sm[nb], sm[at])
                            sm[at] = sm[at] + np.array(d) * 0.55 * hw
                out.append(dict(pts=[to_fu(p) for p in sm], hw=hw * k, ink=False))
        self.cache[ch] = (out, ink)
        return self.cache[ch]


DRAWABLE = {GRAVE, ACUTE, TILDE, HOOK, HORN, DOT}


def split_char(font, ch):
    """(base char the font has, marks still to add). Keeps as many marks in the font's own
    letter as it can, and only leaves marks this tool can draw: for 'ậ' the font's 'â' plus a dot
    below (NFD puts the dot first, so cutting the decomposition short would drop the circumflex)."""
    if font.has(ch):
        return ch, []
    nfd = unicodedata.normalize('NFD', ch)
    letter, marks = nfd[0], list(nfd[1:])
    for k in range(len(marks), -1, -1):
        for keep in combinations(range(len(marks)), k):
            base = unicodedata.normalize('NFC', letter + ''.join(marks[i] for i in keep))
            rest = [m for i, m in enumerate(marks) if i not in keep]
            if len(base) == 1 and font.has(base) and all(m in DRAWABLE for m in rest):
                return base, rest
    raise ValueError(f'font cannot render {ch!r}')


def proc_mark(m, em):
    """Centre line of a missing mark, em units, origin at its anchor, y up."""
    if m == HOOK:
        u = 0.21
        ctrl = [(-0.32 * u, 0.70 * u), (-0.14 * u, 0.97 * u), (0.16 * u, 1.02 * u), (0.38 * u, 0.84 * u),
                (0.34 * u, 0.58 * u), (0.10 * u, 0.44 * u), (0.02 * u, 0.28 * u), (0.02 * u, 0.06 * u)]
    elif m == ACUTE:
        ctrl = [(-0.035, 0.0), (0.05, 0.12)]
    elif m == GRAVE:
        ctrl = [(0.035, 0.0), (-0.05, 0.12)]
    elif m == TILDE:
        ctrl = [(-0.09, 0.02), (-0.045, 0.07), (0.0, 0.035), (0.045, 0.0), (0.09, 0.05)]
    elif m == HORN:
        ctrl = [(-0.01, -0.03), (0.04, 0.025), (0.075, 0.085), (0.068, 0.135)]
    elif m == DOT:
        ctrl = [(0.0, 0.0), (0.004, -0.004)]
    else:
        raise ValueError(f'no drawing for mark U+{ord(m):04X}')
    pts = catmull(ctrl, 0.01) if len(ctrl) > 2 else np.array(ctrl, np.float64)
    return [(x * em, y * em) for x, y in pts]


def build_item(font, text, size, track=0.0):
    s = size / font.upem
    em = font.upem
    pen_x, prev = 0.0, None
    d_parts, strokes = [], []

    def put(fu_pts, dx_fu, dy_fu, w, ink):
        pts = [[round((x + dx_fu) * s + pen_x, 1), round(-(y + dy_fu) * s, 1)] for x, y in fu_pts]
        strokes.append(dict(p=pts, w=round(w, 1), ink=ink))

    for ch in text:
        if ch == ' ':
            pen_x += (font.adv(' ') if font.has(' ') else 0.25 * em) * s + track * size
            prev = None
            continue
        base, marks = split_char(font, ch)
        g = font.gname(base)
        if prev is not None:
            pen_x += font.kern(prev, g) * s
        d_parts.append(font.outline(base, s, pen_x, 0))
        glyph, _ = font.glyph(base)
        for st in glyph:
            put(st['pts'], 0, 0, 2 * st['hw'] * s * 1.22 + 2.5, False)
        bx0, by0, bx1, by1 = font.bounds(base)
        top, cx = by1, (bx0 + bx1) / 2
        extra = 0.0
        body = font.cap if base.isupper() else font.xh
        for m in marks:
            shift = 0.10 * em if (base in HAS_ABOVE and m in (ACUTE, HOOK)) else 0.0
            if m in (GRAVE, ACUTE, TILDE) and font.has(m):
                mb = font.bounds(m)
                dx = cx + shift - (mb[0] + mb[2]) / 2
                dy = top + 0.05 * em - mb[1]
                d_parts.append(font.outline(m, s, pen_x + dx * s, -dy * s))
                for st in font.glyph(m)[0]:
                    put(st['pts'], dx, dy, 2 * st['hw'] * s * 1.22 + 2.5, False)
                top = dy + mb[3]
            elif m in (GRAVE, ACUTE, TILDE, HOOK):
                pts = proc_mark(m, em)
                put(pts, cx + shift, top + 0.06 * em, font.ink * s * (0.75 if m == HOOK else 1.0), True)
                top = top + 0.06 * em + max(y for _, y in pts)
            elif m == DOT:
                put(proc_mark(m, em), cx, -0.13 * em, font.ink * s * 1.25, True)
            elif m == HORN:
                put(proc_mark(m, em), bx1 - 0.25 * font.ink, body * 0.86, font.ink * s, True)
                extra += 0.05 * em
        pen_x += (font.adv(base) + extra) * s + track * size
        prev = g
    return dict(width=round(pen_x, 1), size=size, cap=round(font.cap * s, 1), xh=round(font.xh * s, 1),
                inkW=round(font.ink * s, 1), d=''.join(d_parts), strokes=strokes)


def debug_png(item, path):
    pad = 40
    xs = [p[0] for st in item['strokes'] for p in st['p']] or [0]
    ys = [p[1] for st in item['strokes'] for p in st['p']] or [0]
    x0, y0 = min(xs) - pad, min(ys) - pad
    W = int(max(xs) - x0 + pad)
    H = int(max(ys) - y0 + pad)
    img = np.full((H, W, 3), 255, np.uint8)
    n = len(item['strokes'])
    for i, st in enumerate(item['strokes']):
        p = np.array([[x - x0, y - y0] for x, y in st['p']])
        col = (0, 0, 200) if st['ink'] else tuple(int(c) for c in cv2.applyColorMap(np.uint8([[int(255 * i / max(1, n - 1))]]), cv2.COLORMAP_TURBO)[0, 0])
        cv2.polylines(img, [np.round(p * 4).astype(np.int32)], False, (225, 225, 225), max(1, int(st['w'])), cv2.LINE_AA, shift=2)
    for i, st in enumerate(item['strokes']):
        p = np.array([[x - x0, y - y0] for x, y in st['p']])
        col = (0, 0, 200) if st['ink'] else tuple(int(c) for c in cv2.applyColorMap(np.uint8([[int(255 * i / max(1, n - 1))]]), cv2.COLORMAP_TURBO)[0, 0])
        cv2.polylines(img, [np.round(p * 4).astype(np.int32)], False, col, 2, cv2.LINE_AA, shift=2)
        cv2.circle(img, (int(p[0][0]), int(p[0][1])), 4, col, -1, cv2.LINE_AA)
        cv2.putText(img, str(i), (int(p[0][0]) + 3, int(p[0][1]) - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (60, 60, 60), 1, cv2.LINE_AA)
    cv2.imwrite(path, img)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
    spec = json.load(open(sys.argv[1], encoding='utf-8'))
    out_path = sys.argv[2]
    dbg = sys.argv[3] if len(sys.argv) > 3 else None
    fonts = {k: Font(v) for k, v in spec['fonts'].items()}
    out = {}
    for it in spec['items']:
        item = build_item(fonts[it['font']], it['text'], it['size'], it.get('track', 0.0))
        item['text'] = it['text']
        out[it['id']] = item
        print(f"{it['id']:10s} {len(item['strokes']):3d} strokes  width {item['width']:7.1f}  ink {item['inkW']}")
        if dbg:
            debug_png(item, f"{dbg}/{it['id']}.png")
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
