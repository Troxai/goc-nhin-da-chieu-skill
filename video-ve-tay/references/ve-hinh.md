# Vẽ hình: bảng vẽ, nét, thư viện hình, chuyển động, camera

Đọc khi dựng hoặc sửa phần hình. Ba tệp chính:

| Tệp | Chứa gì |
|---|---|
| `src/noi-dung.ts` | Những gì video này cho xem: các ô, thứ tự đi, mũi tên giữa các ô, hình vẽ theo từng câu, lời miễn trừ cuối. Mỗi video mới viết lại tệp này. |
| `src/parts.ts` | Thư viện hình dùng chung (mục 4). Thêm hình mới vào đây. |
| `src/plan.ts` | Phần máy: khớp nét vẽ với giọng, camera, cảnh lùi ra toàn bảng. Thường chỉ chỉnh các núm camera (mục 8). |

## Mục lục

1. Bảng vẽ và các ô
2. Một ô viết thế nào
3. Nét vẽ: Timeline và Art
4. Thư viện hình có sẵn
5. Chữ viết tay
6. Luật phong cách hình
7. Chuyển động lặp sau khi vẽ xong
8. Camera
9. Đọc báo cáo nhịp
10. Thêm một hình mới

## 1. Bảng vẽ và các ô

- Cả video là một tờ giấy lớn. Tờ giấy chia thành các ô 1920×1080, mỗi ô là một cảnh. Camera trôi từ ô này sang ô kia, không có cắt cảnh.
- Mẫu có 9 ô, đi theo hình rắn:
  ```
  A B C
  H F D   (hàng hai chạy từ phải sang trái)
  I J K
  ```
  Toạ độ tâm ô nằm trong `CELL`, thứ tự đi trong `ORDER`, cả hai ở `src/noi-dung.ts`.
- Mỗi ô vẽ trong toạ độ riêng: gốc ở tâm ô, nội dung nằm trong khoảng ±880 × ±470. Phải chừa chỗ cho chuyển động lặp lan ra, ví dụ bìa sổ mở sang trái hay khói bốc lên.
- Video ngắn thì bớt ô: sửa `CellId`, `CELL`, `ORDER`, `LINK`, `PAN_LINK` và `DRAW`. `PAN_LINK` vẫn phải export, để `{}` nếu không dùng. Toàn cảnh cuối video tự tính lại theo các ô có hình.
  - Video chỉ có một hàng ô: đặt các ô ở **hàng giữa** của lưới, `y = 1800` (ví dụ `A: [1000, 1800]`, `B: [3050, 1800]`). Như vậy toàn cảnh cuối nằm giữa tờ giấy. Đặt ở hàng trên (`y = 600`) thì toàn cảnh phải dịch xuống để khỏi lộ mép giấy, và hình hơi lệch lên trên (khoảng 70 px với 2 ô).
  - Video dài hơn 9 ô thì phải nới `WORLD` trong `plan.ts` và tạo giấy lớn hơn bằng `python -I tools/make_paper.py public/paper-lon.jpg RỘNG CAO`, rồi sửa `PAPER` cho khớp.
- `LINK` khai báo mũi tên cam nối hai ô: `from`, `to`, `bend`, toạ độ trên bảng. Tay vẽ mũi tên lúc camera dừng ở khung giữa hai ô. Cặp ô nào không có `LINK` thì camera lia thẳng. `PAN_LINK` khai báo mũi tên vẽ ngay trong lúc lia, dùng khi quãng nghỉ giữa hai câu quá ngắn để dừng ở khung giữa.
- Giấy nền là `public/paper-lon.jpg`, rộng 7000×4200, trải từ toạ độ (−480, −300) (`PAPER` trong `plan.ts`). Tạo bằng `tools/make_paper.py`. Mọi khoá camera được giữ trong tờ giấy (`onPaper` trong `plan.ts`), nên camera không lộ mép. Chỉ khi khung nhìn lớn hơn cả tờ giấy thì mới lộ; khi đó tạo giấy lớn hơn.

## 2. Một ô viết thế nào

```ts
const cellJ = (A: Art, cue: Cue) => {
  cue('s35');                                        // mọi thứ vẽ sau dòng này bắt đầu cùng câu s35
  const bal = balance(A, 0, 235, 9);
  const [pl, pr] = bal.pans;
  const days = A.grab(() => calendar(A, pl.x - 62, pl.y - 146, 124, 140));
  const years = A.grab(() => fileStack(A, pr.x - 100, pr.y - 4, 170, 9));
  rock([...bal.arm, ...days, ...years], bal.pivot, 2.5, 120);   // vẽ xong thì cán cân lắc lư
  sayC(A, T.j_ngay, pl.x, pl.y + 110, GREEN);
  sayC(A, T.j_nam, pr.x, pr.y + 110, RED);

  cue('s36');
  sayC(A, T.j_q, 0, 400, NAVY, { shadow: NAVY_SH });
};
```

- `cue('sNN')` mở một nhóm nét gắn với câu `sNN` trong `script.json`. Mã trong `cue` phải có trong `voice.json`. Nếu gõ sai mã, hoặc thêm câu mà chưa ghép giọng lại, plan báo lỗi `no voice for sNN`. Câu không có `cue` thì không sao, câu đó chỉ không có hình riêng, như câu miễn trừ của mẫu.
- Mỗi nhóm bắt đầu 4 khung trước khi câu được đọc (`LEAD`). Nếu cần, nhóm được vẽ nhanh hơn để kịp xong trước câu sau, tối đa gấp đôi tốc độ tự nhiên (`KMIN` = 0,5).
- Đăng ký hàm ô vào `DRAW`. Thứ tự các nhóm chính là thứ tự tay vẽ.
- `LOI_KET.cau` là câu mà camera lùi ra toàn bảng. Có hai trường hợp:
  - **Có lời miễn trừ, như mẫu.** Câu cuối không vẽ gì: `{cau: 's38', chu: 'Đây là thông tin tham khảo…'}`. Hình của ô cuối được vẽ lấn sang đầu câu này tối đa 30 khung. Camera lùi ra ngay khi câu bắt đầu đọc, và `chu` hiện ở đáy màn hình đến hết phim.
  - **Không có lời miễn trừ.** Đặt `cau` là mã câu cuối và `chu: ''`. Nếu câu cuối có hình (ô bình luận, bảng kiểm), hình được vẽ trong lúc đọc câu, cộng thêm 1 giây. Camera lùi ra sau khi vẽ xong.
    - Câu cuối thường kết thúc ngay, không còn quãng cho camera. Hãy thêm `"nhip": {"cuoi": GIÂY}` vào `script.json` rồi ghép giọng lại, để có chỗ lùi ra và đứng yên.
    - Báo cáo plan có dòng `kết:` ghi luôn số giây nên đặt, khi toàn cảnh đứng chưa được 60 khung.
    - Video thử 2 ô cần `"cuoi": 5.6`.

## 3. Nét vẽ: Timeline và Art

Mọi thứ trên bảng là một **action**. Có năm loại: `stroke` (đường), `fill` (tô), `hatch` (nét đổ bóng), `lines` (nhiều đường) và `text` (chữ). Action sau bắt đầu khi action trước xong, cộng thêm quãng nhấc bút. Thời lượng tính từ độ dài nét chia cho tốc độ, kẹp trong khoảng `min`–`max`.

| Lệnh | Dùng cho |
|---|---|
| `A.tl.group()` | Mở một vật mới, vẽ đè lên mọi thứ trước nó. Mỗi hình nên mở group riêng. |
| `layer` | Thứ tự sơn trong group: 0 bóng, 1 màu tô, 2 vệt sáng, 4 nét đổ bóng, 5 viền, 6 chữ. |
| `A.line(pts, {w, color, closed, sharp, wobble, step, layer, opacity, dur, gap})` | Đường vẽ tay, có rung nhẹ. Nét chuẩn dày 5. |
| `A.outlines(polys, …)` | Nhiều viền trong một action. |
| `A.fill(shape, paint, {layer, W, angle, opacity, with})` | Tô màu: màu hiện ra theo nét bút quẹt. |
| `A.hatch(shape, {space, angle, w, color, opacity, inset})` | Nét gạch đổ bóng. |
| `A.text(T.id, x, y, {paint, ink, shadow, m})` | Chữ viết tay. Hàm tắt: `say` (canh trái), `sayC` (canh giữa), `sayRot` (xoay). |
| `A.soft(cx, cy, rx, ry, op)` | Bóng mềm trên giấy. |
| `A.arrow(from, to, bend, {w, color})` | Mũi tên mảnh. |
| `A.bigArrow(from, to, bend, paint, s)` | Mũi tên dày có khối. |
| `A.badge(cx, cy, r, T.n1)` | Huy hiệu số đỏ. |
| `with: partner` | Hiện cùng lúc với `partner`: không tốn thời gian, tay không đi. Dùng cho bóng và lớp phụ. |
| `A.grab(fn)` | Trả về các action mà `fn` vừa vẽ, để gắn chuyển động. |
| `A.props(partner, ({with}) => …)` | Vẽ phần phụ cho chuyển động lặp (trang sổ, khói, chớp sáng). Phần phụ ẩn cho tới khi vòng lặp bắt đầu, và dùng hạt rung riêng nên không làm đổi nét các hình khác. |
| `A.W(p)` | Đổi điểm toạ độ cục bộ sang toạ độ bảng, dùng làm tâm xoay cho chuyển động. |
| `at(A, dx, dy, fn, s)` | Vẽ một hình ở độ lệch và tỉ lệ cho trước. |

- Màu tô: chuỗi màu, hoặc `lin(c0, c1, deg, mid)` (chuyển màu thẳng, đầu sáng trước), hoặc `rad(stops, cx, cy, r)` (chuyển màu tròn).
- Hình học trong `wb/geom.ts`: `rectPts`, `ellipsePts`, `arcPts`, `move`, `rotate`.
- Hàm dựng khối trong `art.ts`:
  - `box(o, w, h, D)`: hộp xiên có mặt trước, nóc và cạnh, chiều sâu `D` hướng lên phải.
  - `star(cx, cy, R, r, n)`: ngôi sao.
  - `fatArrow(…)`: mũi tên dày.

## 4. Thư viện hình có sẵn (`src/parts.ts`)

Hình nào cũng đã có viền, màu, khối, bóng. Phần lớn đã kèm chuyển động lặp. Xem tham số ở chữ ký hàm trong `parts.ts`.

| Hình | Hàm | Chuyển động lặp đi kèm |
|---|---|---|
| Tiêu đề số ① + chữ + gạch chân | `heading(A, num, t, x, y)` | huy hiệu nhịp |
| Chữ | `say`, `sayC`, `sayRot`, `underline` | — |
| Dấu tick, dấu X, ô vuông, dấu ≠ | `tick`, `crossX`, `checkbox`, `notEqual` | ≠ rung (tick nảy dùng `tickWave`) |
| Tờ giấy, góc gấp, dòng chữ nguệch, chữ ký | `sheet`, `dogEar`, `scrawl`, `signature` | — |
| Giấy note vàng, giấy xé | `sticky`, `tornNote` | — |
| Sổ đỏ | `redBook(A, x, y, s)` | bìa mở, lật trang thấy thửa đất có dấu đỏ, gập lại |
| Sổ nhỏ, bộ luật | `miniBook`, `lawBook`, `book` | bộ luật nhún |
| Kính lúp, bản đồ thửa đất | `magnifier`, `parcelMap` | — |
| Xấp tiền có khối | `cash(A, o, w, h, D, label)` | — |
| Tiền có cánh, vệt gió | `flyingBill`, `speedLines` | vỗ cánh, bay bồng bềnh |
| Người (nam, nữ) | `person(A, cx, base, MAN/WOMAN, s, extra, lean)` | chớp mắt, nghiêng đầu |
| Hai bàn tay | `hands` | — |
| Ngôi nhà | `house(A, x, y, s, inWindow)` | khói bốc, bóng người qua cửa sổ |
| Mái nhà che, nhẫn cưới | `roofOver`, `rings` | nhẫn đung đưa, lấp lánh |
| Ngân hàng, văn phòng đăng ký | `bank`, `office` | cờ bay |
| Điện thoại, bản photo | `phone`, `photocopy` | màn hình chớp, vệt máy quét |
| Bong bóng thoại, nét tức giận | `bubble`, `angry` | — |
| Thẻ giá, đồng hồ báo thức | `priceTag`, `alarmClock` | đung đưa, rung chuông |
| Dấu tròn, dấu chữ nhật | `stampMark`, `rectStamp` | — |
| Con dấu | `stampTool` + `stamping(tool, mark, c)` | nhấc lên, đóng xuống, dấu nhịp |
| Khiên, bảng kẹp, lịch, chồng hồ sơ | `shield`, `clipboard`, `calendar`, `fileStack` | — |
| Cái cân | `balance(A, cx, base, tilt)` | (gắn `rock` ở ô) |
| Ô bình luận gõ chữ | `commentBox(A, x, y, w, h, word)` | con trỏ nhấp nháy, chữ nhịp |
| Bảng kiểm nhỏ | `miniChecklist` | — |
| Khối bước 1-2-3 | `stepBox` | (gắn `hop` ở ô) |

Bảng màu: `NAVY` cho chữ chính, `RED` cho cảnh báo, `GREEN` cho dấu tick, `ORANGE` (chuyển màu) cho mũi tên nối ô, `DARK`, `GREY`. Màu người lấy từ `MAN`, `WOMAN`. Chữ dùng qua `T.<id>`.

## 5. Chữ viết tay

- Mọi chữ trên hình khai trong `src/data/textSpec.json`:
  ```json
  {"fonts": {"title": "Oswald-Bold.ttf", "hand": "Caveat-Bold.ttf"},
   "items": [{"id": "j_q", "text": "Bạn từng bị giục cọc gấp?", "font": "hand", "size": 70},
             {"id": "gcn1", "text": "GIẤY CHỨNG NHẬN", "font": "title", "size": 31, "track": 0.03}]}
  ```
- Phông ghi theo tên tệp. Công cụ tìm trong `fonts/` của dự án, thư mục phông Windows và thư mục phông riêng của người dùng. Oswald và Caveat là phông Google Fonts (giấy phép OFL). Máy thiếu phông thì hỏi anh trước khi tải.
- Tạo nét chữ: `python -I tools/make_text.py src/data/textSpec.json src/data/text.json [thư_mục_ảnh_kiểm]`. Sau đó dùng chữ qua `T.j_q`. Mỗi chữ có `width`, `cap` (cao chữ hoa) và `xh` (cao chữ thường) để canh vị trí.
- `track` (không bắt buộc) giãn chữ: thêm `track × size` px sau mỗi chữ cái. Dùng 0,02–0,06 cho chữ in hoa nhỏ.
- Cỡ chữ trong mẫu. Ô rộng 1920, chữ nhỏ hơn mức này sẽ khó đọc trên điện thoại:

  | Loại chữ | Phông | Cỡ |
  |---|---|---|
  | Tiêu đề ô ("Xem sổ qua ảnh chụp") | Oswald | 74–80 |
  | Số thứ tự trong huy hiệu | Oswald | 86 |
  | Chữ nhấn lớn ("VÌ SAO?", "CỌC") | Oswald | 96–170 |
  | Câu chốt in hoa ("CÓ SỔ ĐỎ", "= 200 TRIỆU") | Oswald | 52–70 |
  | Chữ in hoa trên đồ vật (bìa sổ, biển, dấu) | Oswald, có `track` | 22–46 |
  | Nhãn viết tay | Caveat | 50–58 |
  | Câu hỏi, khẩu hiệu viết tay | Caveat | 60–76 |
  | Ghi chú nhỏ | Caveat | 40–46 |
- Caveat thiếu dấu hỏi, dấu nặng và dấu móc, nên công cụ tự vẽ thêm bằng nét bút. Thêm chữ có dấu lạ thì truyền thư mục ảnh kiểm và xem ảnh PNG của chữ đó.
- Đổi chữ là đổi luôn chiều rộng. Canh lại vị trí hoặc dùng `sayC` để canh giữa.

## 6. Luật phong cách hình

Đây là phong cách anh đã duyệt. Giữ nguyên, trừ khi anh yêu cầu khác.

- **Hình có khối, không phẳng.** Mỗi vật gồm: viền dày 5, màu chuyển, mặt cạnh hoặc độ dày (`box` với `D`), một vệt sáng trắng (độ mờ 0,45–0,7) và bóng mềm trên giấy.
- **Một cây bút cho cả bảng.** Độ dày nét giữ nguyên khi phóng to hay thu nhỏ hình.
- **Chữ viết theo nét.** Không quét chữ từ trái sang phải.
- **Mỗi câu một ý.** Mỗi câu vẽ 1–3 vật. Vẽ không kịp thì đơn giản hoá hình, đừng nhồi thêm.
- **Nhịp vẽ tự nhiên** đo từ video mẫu: chữ khoảng 32 px/khung, tô màu khoảng 127 px/khung. Hệ số nén dưới 0,6 nghĩa là vẽ quá vội.
- **Màu có nghĩa.** Xanh navy cho nội dung, đỏ cho rủi ro hoặc sai, xanh lá cho đúng, cam cho dòng chảy, vàng đồng cho điểm nhấn.

## 7. Chuyển động lặp sau khi vẽ xong (`src/wb/loops.ts`)

Hình vẽ xong khoảng 8 khung (`SETTLE`) thì bắt đầu chuyển động và lặp đến hết video, kể cả lúc camera lùi ra toàn cảnh.

- Mọi chuyển động ở khung đầu tiên đều là "đứng yên", vì dùng `ramp`, `swell`, `bump`. Nhờ vậy hình không bị giật lúc bắt đầu.
- **Hàm có sẵn**, tất cả nhận thêm `{after, delay}` để chờ những hình khác vẽ xong:

  | Hàm | Tác dụng |
  |---|---|
  | `pulse(acts, tâm, P, amp, at, len)` | Nhịp phồng nhẹ |
  | `rock(acts, tâm, độ, P)` | Lắc qua lại |
  | `float(acts, d, P)` | Bồng bềnh lên xuống |
  | `nudge(acts, from, to, d, P)` | Đẩy tới theo hướng chỉ, hợp cho mũi tên |
  | `hop(acts, bóng, h, P, at, len)` | Nảy lên, bóng co lại khi vật lên cao |
  | `shake(acts, tâm, độ, P, len)` | Rung từng hồi |
  | `tickWave(ticks[][], P)` | Các dấu tick nảy lần lượt |

- **Tự viết chuyển động:** `loop({acts, after, delay, m: t => Mat, op: t => số, prop})`.
  - Ma trận: `slide(dx, dy)`, `turn(độ, tâm)`, `grow(k, tâm, ky)`, `around(tâm, a, b, c, d)`, `mul(p, q)` (q trước rồi p).
  - Dáng thời gian: `wave` (sin), `swell` (0→1→0), `bump` (nhịp ngắn), `ramp` (vào dần), `keys(u, [[khung, giá trị], …])`.
- **Sổ mở trang:** góc nhìn xiên của bảng, ma trận `(cos θ − 0,24 sin θ, 0,18 sin θ; 0, 1)` quanh gáy sổ. Quá góc nghiêng hẳn (khoảng 76°) thì hiện mặt sau thay mặt trước. Xem `bookOpens` trong `parts.ts`.
- **Chọn chuyển động hợp với vật:** vật có cánh thì vỗ, đồng hồ thì reo, con dấu thì đóng, người thì chớp mắt và nghiêng đầu, cân thì lắc, khói thì bốc, cờ thì bay, màn hình thì chớp, dấu tick thì nảy lần lượt, mũi tên thì đẩy theo hướng chỉ.
- **Biên độ nhỏ:**
  - xoay ≤ 6°, phồng ≤ 8–12%, trôi ≤ 16 px;
  - mỗi vòng 2–5 giây;
  - các hình cạnh nhau lệch nhịp nhau.
- **Chữ thân bài đứng yên cho dễ đọc.** Chỉ vài chữ nhấn mạnh được nhịp nhẹ.

## 8. Camera (`src/plan.ts`, mục "timing against the voice")

- **Giữa hai ô:** camera rời ô cũ, dừng ở khung giữa hai ô (z 0,92) để tay vẽ mũi tên cam, rồi vào ô mới. Mỗi lần rời ô có một tiếng gió lướt. Anh đã yêu cầu camera trôi liền, không cắt cảnh.
- **Trong một ô (`FOLLOW = true`):**
  - Ở mỗi câu, camera đóng khung vùng tay sắp vẽ, tính cả chỗ chuyển động lặp sẽ lan tới. Độ phóng từ 1 đến `ZOOM_IN` (1,4).
  - Câu cuối của ô lùi ra toàn ô (`ZOOM_ALL`, 0,94–1,18), để người xem thấy cả bức tranh trước khi sang ô sau.
  - Chi tiết nhỏ (một dấu tick, một dấu chấm than) đã nằm gọn trong khung thì camera đứng yên.
  - Camera bắt đầu lia khoảng 10–20 khung trước khi bút chạm giấy. Mỗi lần lia mất 0,6–1,1 giây, có tăng tốc và hãm. Lúc đứng yên, khung hình vẫn tiến vào chậm, tối đa 2%.
- **`FOLLOW = false`:** về kiểu cũ, camera lấy trọn ô và chỉ trôi rất nhẹ.
- **Cuối video:** camera lùi ra toàn bảng trong lúc đọc câu miễn trừ, rồi giữ khoảng 3 giây.
- Báo cáo in một dòng `khung` cho mỗi ô, liệt kê độ phóng theo từng câu. Nếu báo `camera: khoá … phải dời`, hai lần lia đang chồng lên nhau: giãn câu ra hoặc gộp hai nhóm vẽ.

## 9. Đọc báo cáo nhịp

```
./node_modules/.bin/esbuild tools/export-plan.ts --bundle --platform=node --format=cjs --outfile=<tmp>/export-plan.cjs --log-level=warning
node <tmp>/export-plan.cjs <tmp>/plan.json
```

Mỗi câu in một dòng, ví dụ `C s08  câu 792  vẽ 788→885  tự nhiên 159  hệ số 0.61`:

- `câu`: khung bắt đầu đọc câu.
- `vẽ`: khung bắt đầu và kết thúc nét vẽ.
- `tự nhiên`: số khung cần nếu vẽ ở tốc độ tự nhiên.
- `hệ số`: mức nén. 1 là vẽ tự nhiên, 0,5 là nhanh gấp đôi (giới hạn).
- `TRỄ n`: nét vẽ lấn sang câu sau `n` khung. Trễ dưới 10 khung thì chấp nhận được. Nếu trễ nhiều hơn:
  - bớt nét;
  - tách nhóm sang câu sau;
  - hoặc thêm quãng nghỉ trước **câu kế tiếp** (`"nhip": {"cau": {"sKẾ": 0.3}}` trong `script.json`, xem `giong-doc.md`). Quãng nghỉ trước một câu cho thêm thời gian cho hình của câu đứng trước nó.
- Câu cuối có hình mà bị trễ: bớt nét, hoặc chuyển một phần hình lên câu trước. Câu cuối không có câu kế tiếp để thêm quãng nghỉ.
- `kéo ra toàn cảnh a→b`: camera lùi ra toàn bảng từ khung `a` đến khung `b`.
- Dòng `kết:` xuất hiện khi toàn cảnh đứng yên chưa được 60 khung trước khi hết phim. Đặt `"nhip": {"cuoi": …}` theo số trong dòng đó.
- Dòng `camera: khoá … phải dời` xuất hiện khi hai lần chuyển camera chồng lên nhau. Giãn câu, hoặc gộp hai nhóm hình.

## 10. Thêm một hình mới

1. Viết hàm trong `parts.ts`, vẽ quanh gốc của chính nó. Mở `A.tl.group()` cho từng vật, theo đúng luật phong cách ở mục 6.
2. Trả về những gì ô cần: các action để gắn chuyển động, và các điểm neo đã đổi sang toạ độ bảng bằng `A.W()`.
3. Gắn chuyển động lặp ngay trong hàm (như `flyingBill`, `house`) hoặc ở ô.
4. Kiểm trước khi xuất cả video:
   - xuất vài khung: `npx remotion render VideoVeTay <tmp>/thu --sequence --frames=a-b --scale=0.5 --image-format=jpeg`;
   - ghép thành tờ ảnh để xem: `python -I tools/contact_sheet.py <tmp>/xem.mp4 <tmp>/to.png F1 F2 …` (từ một video nháp), hoặc mở thẳng các ảnh JPG bằng Read.
5. Hình cần ảnh mẫu từ mạng: cho anh xem và chọn trước, ghi rõ nguồn và giấy phép, rồi mới tải.
