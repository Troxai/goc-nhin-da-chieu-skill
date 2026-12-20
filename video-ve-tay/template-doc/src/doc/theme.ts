// Vertical 9:16 short: the whiteboard sits in a square card in the middle of the frame. Above it the
// hook and the chapter headings, below it the subtitles, the channel strip and the sources.

export const FRAME = { w: 1080, h: 1920 };
/** The square card the board is seen through (screen px). */
export const CARD = { x: 60, y: 420, w: 960, h: 960, r: 28 };
/** Hand photo scale on screen (the whole hand image is 1076 x 2681 px). */
export const HAND_SCALE = 0.34;
/** The pen hand of the vertical videos, seen through the card like the board: clipped at the card's edge, so it never
 * crosses the subtitles or the channel strip. public/hand-doc.png is made from hand.png by tools/tay_doc.py (which
 * prints this line): hand.png's long 16:9 forearm fades out about a hand's length below the wrist, shadow baked in.
 * k = asset px per hand.png px (stored at twice its on-screen size); tipX, tipY = pen tip in the asset. */
export const HAND_DOC = { src: 'hand-doc.png', w: 610, h: 1348, tipX: 3.4, tipY: 127.2, k: 0.68 };

export const C = {
  bg0: '#08142A',
  bg1: '#11294A',
  gold: '#F2B544',
  gold2: '#FFD98A',
  cream: '#FFF6E5',
  navy: '#13233F',
  muted: '#A9BBD6',
  red: '#D7362A',
  line: 'rgba(255,255,255,0.16)',
};

/** Colour of each content group (the chip in the top badge). */
export const NHOM: Record<string, string> = {
  'PHÁP LÝ': '#5AA9FF',
  TIỀN: '#36C47D',
  'CẢNH BÁO': '#FF5D4F',
  'HƯỚNG DẪN': '#F2B544',
  'KIẾN THỨC': '#B58CFF',
  'VÀNG': '#E3B341',
  'BITCOIN': '#F7931A',
  'CHỨNG KHOÁN': '#F28A1E',
  'BẤT ĐỘNG SẢN': '#C4502F',
  'VĨ MÔ': '#48D597',
};

/** The channel the videos are made for. */
export const KENH = {
  ten: 'Góc nhìn đa chiều',
  tat: 'GN',
  khauHieu: 'Tài chính · Bất động sản · Góc nhìn đa chiều',
};

export const SANS = "'VTK Sans', 'Montserrat', 'Segoe UI', sans-serif";
