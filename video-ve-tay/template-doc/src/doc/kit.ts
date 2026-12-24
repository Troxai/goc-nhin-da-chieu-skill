// Building blocks every vertical video shares: text shadows, a numbered point header, and the closing
// call-to-action cell (phone with a bookmark, "LƯU LẠI", a FOLLOW button, the channel name).
// A cell is drawn around (0, 0); keep everything inside ±440 so the follow camera never cuts it.
import { Art, SHADOW, Txt, lin } from '../art';
import { Cue } from '../plan';
import { GREEN, NAVY, RED, T, phone, sayC, underline } from '../parts';
import { Pt, move, roundRect } from '../wb/geom';
import { float, pulse, boxOf } from '../wb/loops';

export const NAVY_SH = { dx: 3, dy: 4, color: '#B8C2D2' };
export const RED_SH = { dx: 3, dy: 4, color: '#F2B9AF' };
export const GREEN_SH = { dx: 3, dy: 4, color: '#B6DDC2' };

/** Title line centred at cx with its shadow: navy, red or green. */
export const title = (A: Art, t: Txt, cx: number, y: number, tone: 'navy' | 'red' | 'green' = 'navy') =>
  sayC(A, t, cx, y, tone === 'red' ? RED : tone === 'green' ? GREEN : NAVY, {
    shadow: tone === 'red' ? RED_SH : tone === 'green' ? GREEN_SH : NAVY_SH,
  });

type StepNum = 1 | 2 | 3 | 4 | 5 | 6;

/** Numbered red disc(s) then a title beside it, the pair centred on cx (a point's header). */
export const point = (
  A: Art,
  n: StepNum | [StepNum, StepNum],
  t: Txt,
  cx: number,
  y: number,
  tone: 'navy' | 'red' | 'green' = 'navy',
) => {
  const nums = Array.isArray(n) ? n : [n];
  const r = nums.length > 1 ? 46 : 54;
  const gap = 12;
  const badgesW = nums.length * (r * 2) + (nums.length - 1) * gap;
  const w = badgesW + 24 + t.width;
  const x0 = cx - w / 2;
  nums.forEach((digit, idx) => {
    const bx = x0 + r + idx * (r * 2 + gap);
    A.badge(bx, y - t.cap / 2, r, T[`n${digit}`]);
  });
  sayC(A, t, x0 + badgesW + 24 + t.width / 2, y, tone === 'red' ? RED : tone === 'green' ? GREEN : NAVY, {
    shadow: tone === 'red' ? RED_SH : tone === 'green' ? GREEN_SH : NAVY_SH,
  });
};

/** Bookmark ribbon (the "save" icon). */
export const bookmark = (A: Art, cx: number, cy: number, s = 1) =>
  A.grab(() => {
    A.tl.group();
    const w = 64 * s;
    const h = 88 * s;
    const shape: Pt[] = [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx, cy + h * 0.2],
      [cx - w / 2, cy + h / 2],
    ];
    A.outlines([shape], { w: 4.5, sharp: true, wobble: 0.6, layer: 5 });
    const f = A.fill(shape, lin('#FF8A65', '#D32F2F', 80), { layer: 1 });
    A.fill(move(shape, 5, 6), SHADOW, { layer: 0, opacity: 0.2, with: f });
  });

/** The closing cell: first sentence draws the phone, the bookmark and LƯU LẠI; the second the FOLLOW
 * button and the channel name. Both then keep a gentle loop going until the end. */
export const ctaCell = (A: Art, cue: Cue, save: string, follow: string) => {
  cue(save);
  const ph = A.grab(() =>
    phone(A, -420, -330, 250, 450, (sx, sy, sw, sh) => {
      bookmark(A, sx + sw / 2, sy + sh * 0.36, 1.15);
      A.fill(roundRect(sx + 22, sy + sh * 0.66, sw - 44, 16, 8), '#B9C6D6', { layer: 2.2 });
      A.fill(roundRect(sx + 22, sy + sh * 0.76, sw * 0.5, 16, 8), '#B9C6D6', { layer: 2.2 });
    }),
  );
  const luu = sayC(A, T.cta_luu, 150, -150, RED, { shadow: RED_SH });
  underline(A, 150 - T.cta_luu.width / 2, 150 + T.cta_luu.width / 2, -118, RED);
  float(ph, 8, 80);
  cue(follow);
  const bw = T.cta_follow.width + 150;
  const btn = roundRect(150 - bw / 2, 20, bw, 130, 65);
  const b = A.grab(() => {
    A.tl.group();
    A.outlines([btn], { w: 5, wobble: 0.6, layer: 5 });
    const f = A.fill(btn, lin('#3C6FB8', '#1D3557', 90), { layer: 1 });
    A.fill(move(btn, 8, 10), SHADOW, { layer: 0, opacity: 0.2, with: f });
    A.text(T.cta_plus, 150 - bw / 2 + 46, 85 + T.cta_plus.cap / 2, { paint: '#FFD98A', dur: 3 });
    A.text(T.cta_follow, 150 - bw / 2 + 112, 85 + T.cta_follow.cap / 2, { paint: '#FFFFFF', dur: 6 });
  });
  const left = Math.max(-430, 150 - T.cta_ten.width / 2);
  sayC(A, T.cta_kenh, left + T.cta_kenh.width / 2, 252, NAVY);
  sayC(A, T.cta_ten, Math.min(150, 430 - T.cta_ten.width / 2), 345, NAVY, { shadow: NAVY_SH });
  pulse(b, boxOf(b).c, 70, 0.07, 0, 16);
  void luu;
};
