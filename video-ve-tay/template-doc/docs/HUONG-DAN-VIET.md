# Hướng dẫn viết một video dọc 9:16 (kênh Vũ Trọng Khải)

Mỗi video là một tấm giấy lớn có 6 ô vuông (lưới 3 × 2), tay vẽ lần lượt từng ô theo lời đọc, camera
trôi liên tục giữa các ô, cuối video kéo ra toàn cảnh. Khung dọc đã dựng sẵn: huy hiệu kênh, tiêu đề
chương phía trên ô vẽ, phụ đề, dải tên kênh, dòng nguồn. Người viết chỉ làm **nội dung một video**:
lời đọc, chữ trên bảng, bản vẽ từng ô, khối SEO.

Mẫu hoàn chỉnh để chép: `src/videos/v01/` (script.json, textSpec.json, noi-dung.ts, index.ts).
Ảnh mẫu đạo cụ: `docs/bang-mau-dao-cu.jpg`. Chữ ký mọi hàm vẽ: `docs/dao-cu.txt`.

## Phạm vi

- Chỉ tạo và sửa tệp trong `src/videos/vNN/` của video được giao, cộng thêm một dòng import và một
  dòng đăng ký trong `src/videos/index.ts`.
- Không sửa `src/doc/`, `src/parts*.ts`, `src/plan.ts`, `src/wb/`, `tools/`. Cần đạo cụ mới thì viết
  ngay trong `noi-dung.ts` của video (hoặc `dao-cu.ts` cạnh nó), theo cách vẽ của `src/parts2.ts`.
- Không gọi dịch vụ đọc giọng, không xuất video. Giọng thật và video do người điều phối chạy sau.

## 1. Nội dung: `script.json`

Nguồn sự thật duy nhất là ghi chú nghiên cứu `../nghien-cuu/nhom-*.md`. Không nói điều ghi chú đánh dấu
"không nên nói" hoặc "chưa kiểm chứng". Số điều luật, con số, mốc thời gian phải khớp ghi chú.

Bố cục 6 ô, theo đường rắn: A → B → C ở hàng trên, rồi D → E → F ở hàng dưới.

| Ô | Vai trò | Câu |
|---|---|---|
| A | Móc: nỗi đau hoặc điều bất ngờ, rồi lời hứa ("3 điều", "4 bước") | 2–3 |
| B, C, D, E | Bốn ý, mỗi ô một ý, mở bằng "Thứ nhất / Bước 1 / Sai lầm 1…" | 2–3 mỗi ô |
| F | Kêu gọi chung: chép nguyên `k1`, `k2` từ `src/videos/v01/script.json` (giữ cả `"canh": "F"`) | 2 |

- Tổng 12–13 câu nội dung + k1, k2. Thời lượng đo bằng `voice_draft.py`: 52–68 giây.
- Một câu một ý, 10–20 âm tiết (tối đa 24). Giọng nói chuyện, gọi người xem là "bạn", ấm và thẳng.
- Câu 1 ≤ 14 âm tiết, gây chú ý ngay (câu hỏi, con số, nghịch lý). Câu 2 hứa điều người xem nhận được.
- Không khuyên mua bán, không FOMO, không hứa lợi nhuận, không nói quá luật ("chắc chắn", "100%").
- Tên hành chính sau 01/07/2025: không còn cấp huyện, dùng "ủy ban nhân dân xã, phường", "tỉnh, thành phố".
- `text` là phụ đề: đánh dấu 1–2 cụm chính mỗi câu bằng `*…*` (hiện màu đỏ). Ghép từ không được ngắt
  dòng bằng `~` (ví dụ `thừa~phát~lại`), chỉ khi bộ kiểm phụ đề báo cắt dở.
- `tts` là câu đọc: cùng câu nhưng sạch: không `*`, không `~`, số và ký hiệu viết thành chữ như khi đọc:
  `2024` → "hai nghìn không trăm hai mươi tư", `2%` → "hai phần trăm", `0,5%` → "không phẩy năm phần trăm",
  `30 ngày` → "ba mươi ngày", `Điều 45` → "Điều bốn mươi lăm", `1/7/2025` → "ngày một tháng bảy năm hai
  nghìn không trăm hai mươi lăm", `UBND` → "ủy ban nhân dân", `TNCN` → "thu nhập cá nhân", `BĐS` → "bất
  động sản". Không dùng từ tiếng Anh, trừ "follow" trong k2.

Các trường khác:

```json
{
  "so": 7, "slug": "ascii-khong-dau-ngan-gon", "nhom": "PHÁP LÝ | TIỀN | CẢNH BÁO | HƯỚNG DẪN | KIẾN THỨC",
  "tieu_de": "Tiêu đề có *một cụm nhấn*",
  "bia": ["Dòng bìa 1", "dòng 2 có *nhấn*"],
  "chuong": {
    "A": {"nhan": "NHÃN NGẮN IN HOA", "tua": "Tựa ≤ 28 ký tự có *nhấn*"},
    "B": {"nhan": "ĐIỀU 1", "tua": "…"}, "C": {…}, "D": {…}, "E": {…},
    "F": {"nhan": "TRƯỚC KHI LƯỚT", "tua": "Lưu lại · *Follow*"}
  },
  "ket": {"nhan": "ĐỪNG QUÊN", "tua": "Lưu video · Follow *Vũ Trọng Khải*"},
  "nguon": "Luật Đất đai 2024, Điều 45 · Bộ luật Dân sự 2015, Điều 117",
  "nhip": {"cuoi": 3.0},
  "sentences": [{"id": "s01", "canh": "A", "text": "…", "tts": "…"}, …, k1, k2],
  "seo": {
    "tu_khoa": "cụm người ta gõ tìm, ví dụ: thuế sang tên nhà đất 2026",
    "tu_khoa_phu": ["5–7 cụm tìm kiếm liên quan"],
    "tieu_de": "Tiêu đề đăng bài ≤ 70 ký tự, từ khoá đứng đầu",
    "mo_ta": "1–2 câu: người xem học được gì",
    "y": ["4–5 ý chính, mỗi ý một dòng ngắn"],
    "hashtag": ["#BaTag", "#ChuDe", "#KhongDau"]
  }
}
```

- `chuong.*.nhan` ≤ 20 ký tự in hoa; `tua` ≤ 28 ký tự.
- `bia` (tít ảnh bìa, hiện IN HOA rất to): **tổng ≤ 5 chữ** (mỗi tiếng là một chữ), 2–3 dòng, mỗi dòng
  ≤ 10 ký tự kể cả dấu cách (dòng càng ngắn chữ càng to; trên 13 ký tự sẽ bị ngắt dòng), cụm `*nhấn*`
  màu vàng. Là câu móc khiến người lướt dừng lại, khớp nội dung video
  (ví dụ v01: `["Sổ thật", "*không bán*", "*được*?"]`). Tránh con số; chỉ dùng số đếm ý có trong video
  ("4 BƯỚC") hoặc con số có trong ghi chú nghiên cứu, và khi đó thêm
  `"bia_nguon": ["câu nguồn nguyên văn chứa con số đó"]`. Không hứa lợi nhuận, không "100%", không doạ.
- `nguon` ≤ 110 ký tự, chỉ ghi văn bản luật đã dùng.

## 2. Chữ trên bảng: `textSpec.json`

`{"fonts": {"title": "Oswald-Bold.ttf", "hand": "Caveat-Bold.ttf"}, "items": [{"id", "text", "font", "size", "track"?}]}`

- `title` là chữ in đứng, viết IN HOA. `hand` là chữ viết tay, viết thường có dấu.
- Cỡ: tiêu đề ô móc 100–120; tiêu đề ý (sau số tròn) 66–78; ghi chú cuối ô 58–68; nhãn trên đạo cụ 24–40
  (thêm `"track": 0.04`).
- Chạy `python -I tools/make_text.py src/videos/vNN/textSpec.json src/videos/vNN/text.json` và xem cột
  width: tiêu đề ý + số tròn ≤ 820 (số tròn chiếm 134), ghi chú ≤ 820, nhãn ≤ bề rộng đạo cụ.
- Chữ dùng chung (import `T as TC` từ `../../parts`): `n1`…`n6`, `q` (?), `ex` (!), `hd` (HỢP ĐỒNG),
  `cong` (CÔNG CHỨNG), `gcn1`/`gcn2` (GIẤY CHỨNG NHẬN / QUYỀN SỬ DỤNG ĐẤT), `kyten`.

## 3. Bản vẽ: `noi-dung.ts`

Chép khung của `v01/noi-dung.ts`: `ORDER = ['A','B','C','D','E','F']`, `CELL = grid(ORDER)`,
`F: (A, cue) => ctaCell(A, cue, 'k1', 'k2')`, `loiKet: { cau: 'k2' }`, `paper: paperFor(CELL)`.

- Mỗi ô vẽ quanh (0, 0). Thẻ hiển thị ±480; giữ mọi nét trong ±440 (báo cáo in "TRÀN ô X" nếu quá ±470).
- Bố cục ô ý: `point(A, n, T.x, 0, -330)` (số tròn + tiêu đề) ở trên; vùng hình y −250…+200 với 2–4
  đạo cụ; ghi chú viết tay ở y +335…+345. Ô móc: tiêu đề lớn y −310, hình giữa, dòng đỏ y +285 có gạch
  chân, ghi chú y +410. Hai ý trong một ô: hai `point` ở cx −215 và +215 (như ô D của v01).
- Mỗi câu một `cue('sNN')` đặt trước những nét minh hoạ câu đó. Câu đầu của ô vẽ tiêu đề và hình chính.
- Báo cáo kế hoạch in "hệ số" từng câu: dưới 0.6 là tay vẽ quá nhanh, chuyển bớt nét sang câu sau
  trong cùng ô hoặc viết câu dài hơn chút.
- Màu: `NAVY` trung tính, `RED` rủi ro hoặc sai, `GREEN` đúng hoặc an toàn. `title()`, `point()` nhận tone.
- Cho hình sống sau khi vẽ xong, 1–2 vòng lặp mỗi ô: `float`, `hop`, `pulse`, `shake`, `rock` (từ
  `../../wb/loops`) trên actions lấy bằng `A.grab(() => …)` hoặc giá trị trả về của đạo cụ trong parts2.
- Đổi đạo cụ giữa các ô và giữa các video; ưu tiên hình kể được chuyện (người, nhà, giấy tờ, tiền,
  con dấu, búa tòa, ổ khoá, biểu đồ) hơn là chữ.

## 4. Kiểm tra (chạy trong thư mục dự án của bạn)

1. `python -I tools/voice_draft.py src/videos/vNN/script.json public/vNN/mix.wav src/videos/vNN/voice.json`
   (giọng tạm im lặng, đo thời lượng theo số âm tiết; in thời điểm từng ô).
2. Đăng ký video trong `src/videos/index.ts`; `npx tsc --noEmit -p .` không lỗi.
3. Báo cáo kế hoạch: `./node_modules/.bin/esbuild tools/export-plan.ts --bundle --platform=node --format=cjs --outfile=.tam/export-plan.cjs --log-level=warning && node .tam/export-plan.cjs vNN .tam/plan-vNN.json`
   Không có "TRÀN"; mọi "hệ số" ≥ 0.6. Dòng "kết: … nhip.cuoi" bỏ qua (sửa khi có giọng thật).
4. Ảnh soát: `node tools/xem.mjs vNN .tam/xem`, rồi mở `.tam/xem/vNN-xem.jpg`: ảnh 1–6 là lúc vẽ xong
   từng ô, ảnh 7 toàn cảnh, ảnh 8 bìa. Không nét nào bị cắt ở mép thẻ, không chồng nhau, chữ đọc được,
   ô cân đối. Sửa rồi chụp lại.
5. Phụ đề: `./node_modules/.bin/esbuild tools/sub-test.ts --bundle --platform=node --format=cjs --outfile=.tam/sub-test.cjs --log-level=warning && node .tam/sub-test.cjs vNN`
   Mỗi đoạn đọc trọn ý, không cắt đôi từ ghép.
6. Ghi `src/videos/vNN/XONG` một dòng: `vNN xong · <tiêu đề> · <số giây> s · <ghi chú nếu có>`.
