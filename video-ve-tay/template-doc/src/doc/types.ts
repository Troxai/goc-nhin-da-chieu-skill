import { BoardSpec, PaperSpec } from '../plan';
import { Pt } from '../wb/geom';

/** A heading shown above the card: a small label and a title (`*word*` = highlighted). */
export type Heading = { nhan: string; tua: string };

/** What the vertical layout needs from a video's script.json. */
export type DocScript = {
  so: number;
  slug: string;
  nhom: string;
  tieu_de: string;
  /** cover title, one line per entry (`*word*` = highlighted) */
  bia: string[];
  /** heading per cell, shown while that cell is drawn (the first cell's is the hook) */
  chuong: Record<string, Heading>;
  /** heading during the closing pull-out */
  ket: Heading;
  /** sources line at the bottom of the frame */
  nguon: string;
  sentences: { id: string; canh: string; text: string }[];
};

export type Scene = { canh: string; start: number; end: number };

export type DocVideo = {
  id: string;
  script: DocScript;
  board: BoardSpec;
  scenes: Scene[];
};

/** Cell spacing on the board (world units). A cell seen whole is the card's 960 x 960. */
export const STEP = 1100;

/** Cells laid out in a snake of `cols` columns (2 for up to four cells, else 3). */
export const grid = (ids: string[], cols = ids.length <= 4 ? 2 : 3): Record<string, Pt> => {
  const out: Record<string, Pt> = {};
  ids.forEach((id, i) => {
    const r = Math.floor(i / cols);
    const c = r % 2 === 1 ? cols - 1 - (i % cols) : i % cols;
    out[id] = [600 + c * STEP, 600 + r * STEP];
  });
  return out;
};

/** The paper (public/paper-doc.jpg, 4000 x 4000) centred on the cells, wide enough for the closing overview. */
export const paperFor = (cells: Record<string, Pt>): PaperSpec => {
  const xs = Object.values(cells).map((p) => p[0]);
  const ys = Object.values(cells).map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return { src: 'paper-doc.jpg', x: cx - 2000, y: cy - 2000, w: 4000, h: 4000 };
};
