// Burned-in subtitles: each sentence is cut into short chunks shown one after another while it is read.
// The words of a chunk get time in proportion to their syllables (a Vietnamese word written with spaces
// is one syllable; a number counts its digits), with a little more after a comma or a colon.

/** A run of text, highlighted or not (`*…*` in script.json). */
export type Run = { t: string; hi: boolean };
export type Word = Run[];
export type Chunk = { words: Word[]; from: number; to: number };

const MAX = 28;
const MIN_TAIL = 6;

export const parseWords = (text: string): Word[] => {
  const words: Word[] = [];
  let cur: Word = [];
  let hi = false;
  const add = (ch: string) => {
    const last = cur[cur.length - 1];
    if (last && last.hi === hi) last.t += ch;
    else cur.push({ t: ch, hi });
  };
  for (const ch of text) {
    if (ch === '*') hi = !hi;
    else if (ch === '~') add(' ');
    else if (/\s/.test(ch)) {
      if (cur.length) words.push(cur);
      cur = [];
    } else add(ch);
  }
  if (cur.length) words.push(cur);
  return words;
};

export const plain = (w: Word) => w.map((r) => r.t).join('');
export const stripMarks = (text: string) => text.replace(/\*/g, '').replace(/~/g, ' ');

const weight = (w: Word) => {
  const s = plain(w);
  const digits = (s.match(/\d/g) ?? []).length;
  const syll = digits ? Math.max(1, Math.round(digits * 0.9)) : s.split(' ').length;
  const pause = /[,;]$/.test(s) ? 0.9 : /:$/.test(s) ? 1.1 : 0;
  return syll + pause;
};

// words a chunk may well start with (a break before them reads naturally)
const OPENERS = new Set(
  'và nhưng thì mà để của cho với khi nếu hay hoặc là vì nên rồi trong tại từ đến ở bị được đã sẽ đang chỉ cũng vẫn còn phải nghĩa theo sau trước mới'.split(' '),
);

// two-syllable words a chunk must not be cut inside (more can be joined in script.json with ~, as in kiến~thức)
const PAIRS = new Set(
  (
    'kiến thức|nhà đất|sổ đỏ|sổ hồng|đất đai|giấy tờ|hợp đồng|công chứng|chứng thực|thế chấp|tranh chấp|chuyển nhượng|' +
    'sang tên|đặt cọc|tiền cọc|ngân hàng|quy hoạch|thừa kế|di chúc|chứng nhận|sử dụng|thời hạn|văn phòng|đăng ký|' +
    'lệ phí|trước bạ|thu nhập|cá nhân|ủy quyền|vi bằng|thừa phát|phát lại|chung cư|dự án|căn hộ|phân lô|xây dựng|' +
    'giấy phép|mua bán|người bán|người mua|bên bán|bên mua|vợ chồng|tài sản|pháp lý|hàng xóm|ủy ban|nhân dân|kê biên|' +
    'thi hành|tòa án|biện pháp|khẩn cấp|tạm thời|điều kiện|hiệu lực|địa chính|bất động|động sản|tiền bạc|giao dịch|' +
    'thủ tục|hồ sơ|cơ quan|nhà nước|nhà ở|đất ở|nông nghiệp|lâu dài|mục đích|chuyển đổi|bảng giá|giá đất|tính thuế|' +
    'khai báo|kê khai|nộp thuế|miễn thuế|lãi suất|thả nổi|cố định|ưu đãi|khoản vay|trả góp|bảo lãnh|chủ đầu|đầu tư|' +
    'mở bán|góp vốn|giữ chỗ|cảnh báo|rủi ro|lừa đảo|kiểm tra|tra cứu|thông tin|thửa đất|diện tích|tối thiểu|tách thửa|' +
    'hợp nhất|đồng sở|sở hữu|chủ sở|xã phường|phường xã|tỉnh thành|thành phố|bàn giao|thanh toán|đúng hạn|phạt cọc|' +
    'bồi thường|vô hiệu|giả cách|chênh lệch|mã vạch|mã số|ký hiệu|loại đất|trồng cây|lúa nước|di sản|hàng thừa|' +
    'thời hiệu|cha mẹ|con cái|anh chị|mẹo nhỏ|ghi nhớ|lưu lại|theo dõi|xuống tiền|trả trước|giấy tay|tiền mặt|' +
    'chuyển khoản|ngân sách|cấp sổ|ra sổ|tách sổ|gộp sổ|nhà phố|mặt tiền|hẻm nhỏ|lối đi|ranh giới|mốc giới|hiện trạng|' +
    'vay vốn|thẩm định|định giá|thị trường|môi giới|hoa hồng|đặt chỗ|thiện chí|trái phép|sai phép|không phép|cưỡng chế|' +
    'tháo dỡ|xử phạt|vi phạm|phạt tiền|nghị định|thông tư|luật sư|tư vấn|chữ ký|cam kết|điều khoản|bằng chứng'
  )
    .split('|'),
);
const low = (w: Word) => plain(w).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '');

/** Best places to cut a sentence into chunks: short enough to read at a glance, cut after punctuation or
 * before a linking word, never inside a highlighted phrase, no tiny leftovers. */
const cut = (words: Word[]): Word[][] => {
  const n = words.length;
  const len = (i: number, j: number) => words.slice(i, j).reduce((a, w, k) => a + (k ? 1 : 0) + plain(w).length, 0);
  const cost = (i: number, j: number) => {
    const l = len(i, j);
    let c = l > MAX ? 400 + (l - MAX) * 40 : 0.03 * (MAX - l) * (MAX - l);
    if (l < MIN_TAIL) c += 60;
    const last = plain(words[j - 1]);
    if (j < n) {
      if (/[,.;:?!]$/.test(last)) c -= 14;
      else if (OPENERS.has(plain(words[j]).toLowerCase())) c -= 5;
      // a linking word left hanging at the end of a chunk
      if (OPENERS.has(low(words[j - 1]))) c += 9;
      // inside a two-syllable word
      if (PAIRS.has(`${low(words[j - 1])} ${low(words[j])}`)) c += 45;
      // inside a highlighted phrase
      if (words[j - 1][words[j - 1].length - 1].hi && words[j][0].hi) c += 150;
    }
    return c;
  };
  const best: number[] = [0, ...Array(n).fill(Infinity)];
  const from: number[] = Array(n + 1).fill(0);
  for (let j = 1; j <= n; j++)
    for (let i = Math.max(0, j - 12); i < j; i++) {
      const c = best[i] + cost(i, j) + 8;
      if (c < best[j]) {
        best[j] = c;
        from[j] = i;
      }
    }
  const out: Word[][] = [];
  for (let j = n; j > 0; j = from[j]) out.unshift(words.slice(from[j], j));
  return out;
};

/** Chunks of one sentence, timed inside [start, end] (frames). */
export const chunkSentence = (text: string, start: number, end: number): Chunk[] => {
  const groups = cut(parseWords(text));
  const ws = groups.map((g) => g.reduce((a, w) => a + weight(w), 0));
  const total = ws.reduce((a, b) => a + b, 0) || 1;
  let t = start;
  return groups.map((g, i) => {
    const from = t;
    t += ((end - start) * ws[i]) / total;
    return { words: g, from: Math.round(from), to: Math.round(t) };
  });
};
