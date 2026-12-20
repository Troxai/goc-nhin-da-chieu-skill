# Video dọc 9:16: shorts vẽ tay cho Reels, Shorts, TikTok

Dùng khi anh cần video dọc 55–65 giây, một hoặc cả loạt. Dự án mẫu là `template-doc/`, chạy được ngay,
khác hẳn `template/` (video ngang). Loạt đầu tiên làm bằng mẫu này: 20 video pháp lý nhà đất cho kênh
Vũ Trọng Khải, tháng 12/2026.

## 1. Khung hình (1080×1920, 30 khung/giây)

Từ trên xuống:

| Vùng | Nội dung |
|---|---|
| Huy hiệu kênh | Tên kênh · chip nhóm (màu theo nhóm) · "SỐ NN" |
| Tiêu đề chương | Nhãn nhỏ vàng (`nhan`) và tựa lớn có cụm nhấn vàng (`tua`). Đổi theo ô, chuyển mờ |
| Thẻ giấy vuông | Bảng vẽ, bo góc, bóng đổ. Tay vẽ chỉ hiện trong thẻ |
| Thanh tiến độ | 6 đoạn, đoạn đang vẽ sáng dần |
| Phụ đề | Một dòng ≤ 28 ký tự, cụm `*nhấn*` màu đỏ, cắt theo ý (`src/doc/subs.ts`) |
| Dải kênh | Chữ tắt, tên kênh, khẩu hiệu, nút FOLLOW |
| Dòng chân | Nguồn luật (`nguon`) và "Giọng đọc AI · thông tin tham khảo" |

Tay vẽ được nhìn qua thẻ như bảng vẽ: bị cắt ở mép thẻ, không bao giờ đè lên phụ đề hay dải kênh. Ảnh tay là
`public/hand-doc.png` (`HAND_DOC` trong `src/doc/theme.ts`): cẳng tay mờ dần theo trục của nó, từ khoảng nửa bàn
tay đến hơn một bàn tay dưới cổ tay, bóng đổ liền trong ảnh. Ảnh `hand.png` của video ngang có cẳng tay kéo dài;
để lộ hết trong khung dọc thì tay dài thòng qua phụ đề xuống đáy màn hình, nhìn dị. Muốn tay dài hay ngắn hơn:
`python -I -X utf8 tools/tay_doc.py --tu X,Y --den X,Y` (hai điểm trên trục cẳng tay của `hand.png`, x giảm 0,35
mỗi 1 y; mặc định `641,1450` đến `465,1950`), rồi dán dòng nó in vào `theme.ts`.

Màu nhóm (`NHOM` trong `src/doc/theme.ts`): PHÁP LÝ `#5AA9FF`, TIỀN `#36C47D`, CẢNH BÁO `#FF5D4F`,
HƯỚNG DẪN `#F2B544`, KIẾN THỨC `#B58CFF`. Đổi kênh: sửa `KENH` trong `theme.ts`, `CHANNEL`/`CTA` trong
`tools/dang_bai.py`, dòng `--chu` trong `tools/do_bia_doc.py`, chữ `cta_ten` trong `src/data/textSpec.json`
(chạy lại `make_text.py`), và thu lại `k1`, `k2` trong `tts/_chung/`.

## 2. Bố cục một video

- 6 ô, lưới 3 × 2 đi hình rắn: A → B → C hàng trên, D → E → F hàng dưới (`grid(ORDER)`).
- A là móc (nỗi đau hoặc điều bất ngờ, rồi lời hứa "5 điều kiện"); B–E mỗi ô một ý; F là ô kêu gọi
  `ctaCell(A, cue, 'k1', 'k2')`: điện thoại có dấu lưu, chữ "LƯU LẠI", nút "+ FOLLOW", tên kênh viết tay.
- 12–13 câu nội dung, cộng `k1`, `k2` dùng chung cho mọi video (thu một lần, nằm ở `tts/_chung/`).
- Camera: trôi liền giữa các ô. Trong thẻ vuông, ô gần như lấp đầy khung, nên camera chỉ nghiêng nhẹ về
  chỗ đang vẽ (`ZOOM_IN 1.05`, `LEASH 30` trong `plan.ts`); câu cuối của ô xem trọn ô
  (`ZOOM_ALL [0.94, 1.04]`). Phóng 1,4 như video ngang sẽ cắt mất tiêu đề ô. Cuối video kéo ra cả bảng.
- Mỗi ô vẽ quanh (0, 0), thẻ hiện ±480; giữ nét trong ±440. Báo cáo kế hoạch in "TRÀN ô X" khi quá ±470.

## 3. Bản đồ `template-doc/`

| Đường dẫn | Vai trò |
|---|---|
| `docs/HUONG-DAN-VIET.md` | Hợp đồng với người viết: phạm vi, luật lời đọc, cách viết số cho giọng đọc, mọi trường, cỡ chữ, bố cục ô, lệnh kiểm, dấu XONG. Giao việc viết thì đưa tệp này |
| `docs/bang-mau-dao-cu.jpg`, `docs/dao-cu.txt` | Ảnh mẫu và chữ ký mọi đạo cụ |
| `src/videos/v01/` | Video mẫu hoàn chỉnh "5 điều kiện để sổ đỏ được sang tên" |
| `src/videos/v99/` | Bảng mẫu đạo cụ (composition `CATALOG`) |
| `src/doc/` | Khung dọc: `VideoDoc.tsx` (video, bìa `CoverDoc`, bảng mẫu), `theme.ts`, `subs.ts`, `kit.ts` (`title`, `point`, `ctaCell`, `bookmark`) |
| `src/parts2.ts` | Đạo cụ thêm cho dạng dọc: biển cảnh báo, mã QR, ổ khoá, chìa khoá, toà nhà, cần cẩu, tiền xu, biểu đồ, búa toà, ghim, máy tính, tờ giấy, thanh tiến độ, biển cấm |
| `tts/_chung/` | `script.json` của `k1`, `k2`; tệp giọng thu xong để cạnh nó |
| `tools/lam.py` | Cả dây chuyền một video: chữ → giọng → kiểm giọng → ghép → trộn → xuất → bìa và đo bìa |
| `tools/day_chuyen.py` | Gom video người viết làm xong, kiểm kiểu, đăng ký, chạy `lam.py` và `dang_bai.py`, hai video cùng lúc |
| `tools/soat.py` | Tờ soát một video: hai khung mỗi ô (sau câu đầu, cuối câu cuối), khung cuối và bìa |
| `tools/luoi_bia.py` | Mọi ảnh bìa của loạt trên một tờ, đánh số, để chủ kênh duyệt |
| `tools/do_thanh_dieu.py` | Đo cao độ từng chữ của một clip giọng, để biết lỗi dấu do giọng đọc hay do máy nghe |
| `tools/tay_doc.py` | Làm `public/hand-doc.png` từ `hand.png`: cẳng tay mờ dần dọc trục, bóng đổ liền ảnh; in dòng `HAND_DOC` cho `theme.ts` |
| `tools/dang_bai.py` | Caption, hashtag, thẻ tag cho 3 nền tảng, `DANH-SACH.md`, `dang-bai.csv` |
| `tools/do_bia_doc.py` | Đo bìa bằng `do_bia.py` của skill `editpro-ai-thumbnail` |
| `tools/xem.mjs` | Ảnh soát: khung lúc vẽ xong từng ô, toàn cảnh, bìa |
| `tools/sub-test.ts` | In cách cắt phụ đề từng câu |
| `tools/tao_cho_lam.ps1` | Tạo bản dự án riêng cho một người viết (chép mã, nối `node_modules`) |

## 4. Quy trình một loạt video

`<tmp>` là scratchpad. Python luôn `-I -X utf8`.

1. **Dựng dự án.** Chép `template-doc` thành thư mục của loạt, nối `node_modules` (junction sang một dự án
   video-ve-tay khác cùng phiên bản, hoặc `npm ci`). Tay vẽ `public/hand-doc.png` có sẵn trong mẫu.
   Giọng đọc: `lam.py` dùng `tools/tts_gen.py` của chính dự án khi dự án có `.env.tts` (lấy như `giong-doc.md`
   mục 1); không có thì dùng biến môi trường `TTS_GEN`, hoặc `../ban-nhap-ve-tay/tools/tts_gen.py`.
   Thu `k1`, `k2` một lần: `python -I tools/tts_gen.py tts/_chung/script.json tts/_chung`.
2. **Nghiên cứu.** Mỗi nhóm chủ đề giao một agent, ghi `nghien-cuu/nhom-K.md`, mỗi dữ kiện gắn ĐÃ KIỂM (kèm
   URL đã đọc) hay CHƯA CHẮC. Cho hạn giờ và dặn ghi tệp sớm: agent nghiên cứu dễ chạy quá một tiếng.
   Luôn kiểm luật mới nhất trước: tháng 12/2026, Luật Đất đai 2026 (47/2026/QH16) đã thông qua nhưng
   1/7/2027 mới có hiệu lực, nên video vẫn dẫn Luật Đất đai 2024. `thuvienphapluat.vn` chặn truy cập tự động;
   dùng `vbpl.vn`, `chinhphu.vn`, `baochinhphu.vn`, `moj.gov.vn`, `luatvietnam.vn`, `lsvn.vn`.
   Số điều luật hay bị chép từ luật cũ: bài báo vẫn gán câu "chuyển nhượng có hiệu lực từ lúc đăng ký" của
   Luật Đất đai 2013 cho "Điều 45 khoản 3 Luật Đất đai 2024". Đối chiếu số điều trên văn bản gốc (Công báo,
   `congbao.chinhphu.vn`), hoặc dẫn điều chắc chắn hơn (ở ví dụ này là Bộ luật Dân sự 2015, Điều 503).
3. **Viết song song.** `powershell -File tools/tao_cho_lam.ps1 lam-a` (mỗi người viết một bản). Mỗi agent viết
   3–4 video theo `docs/HUONG-DAN-VIET.md`, chạy đủ lệnh kiểm, xem ảnh soát bằng Read, ghi `XONG` và
   `nguon.md` (URL đã dựa vào). Dặn: dữ kiện CHƯA CHẮC phải tự kiểm, không kiểm được thì bỏ, mỗi video
   khoảng 30 phút. Ở loạt đầu, người viết tự mở agent kiểm luật và chờ hơn một tiếng mới có video đầu; người
   viết nào xong sớm thì giao thêm video của người chậm (báo người chậm bỏ video đó).
4. **Dây chuyền.** `SP_DIR=<tmp>/lam python -I -X utf8 tools/day_chuyen.py --ra ../<thu-muc-giao> --het N`
   chạy nền: thấy `XONG` là chép video về, `tsc`, đăng ký, chạy `lam.py`, rồi `dang_bai.py`. Làm hai video
   cùng lúc (`--song-song 2`): phần đọc và kiểm giọng của video này (khoảng 4 phút, kiểm giọng trên CPU gần
   3 phút) chạy trong lúc video kia dựng hình (khoảng 4 phút). Mọi lượt dựng hình và mọi lần ghi vào `src/`
   chờ nhau qua `<tmp>/lam/render.lock`, vì lượt dựng nào cũng đóng gói cả `src/`. Dựng chậm bất thường thì xem
   mục 7. Video có MP4 mới hơn
   `XONG` coi như xong, nên dừng (`<tmp>/lam/dung`, hoặc dừng tác vụ rồi xoá `render.lock` còn sót) và chạy
   lại không mất việc. Tiến độ ở `<tmp>/lam/day-chuyen.txt`.
5. **Soát.** Với mỗi video: đọc `log-vNN.txt` (câu ASR còn lệch, dòng TRỄ), chạy
   `python -I -X utf8 tools/soat.py vNN --rong 240` (hai khung mỗi ô, khung cuối và bìa) rồi xem bằng Read.
   Bìa phải "không có mục CHẶN", tít bìa không tách đôi một cụm từ ("RAO SỔ / RIÊNG?" thành "RAO / SỔ RIÊNG?").
   Sửa lời thì đọc lại đúng câu đó rồi `lam.py vNN --buoc ghep,tron,xuat,bia`; sửa bìa thì `--buoc bia`.
6. **Giao.** Mỗi video một thư mục `NN-slug/`: MP4, `-bia.jpg`, `dang-bai.md`, `dang-bai.json`, `nguon.md`.
   Gốc thư mục giao có `DANH-SACH.md`, `dang-bai.csv` và `bia-tong-hop.jpg`
   (`python -I -X utf8 tools/luoi_bia.py ../<thu-muc-giao>`: mọi bìa trên một tờ để chủ kênh duyệt một lượt).
   Video trên 30 MB (mỗi video khoảng 35–65 MB) thì gửi bản xem nhanh 720p, khoảng 4–5 MB, để ở `xem-nhanh/`:
   `ffmpeg -i IN.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset veryfast -crf 27 -pix_fmt yuv420p
   -c:a aac -b:a 96k -movflags +faststart xem-nhanh/IN.mp4`. Bản đăng vẫn là MP4 gốc.

## 5. Ảnh bìa (composition `BIA-VNN`, 1080×1920)

- Nền xanh sáng có lưới mờ, dòng kênh ở trên, tít IN HOA Montserrat Black ở 22–50 % chiều cao, dưới là toàn
  cảnh bảng vẽ trong thẻ rộng.
- Tít `bia`: ≤ 5 chữ, 2–3 dòng, mỗi dòng ≤ 10 ký tự (dòng càng ngắn chữ càng to: cỡ = 1000 / (0,86 × số ký
  tự dòng dài nhất), trong 96–150). Cụm `*nhấn*` màu `#FFCB52`: vàng thương hiệu `#F2B544` chỉ đạt 4,0:1 trên
  nền xanh sáng, dưới ngưỡng 4,5:1.
- Không số trên bìa, trừ số đếm ý có trong video hoặc số có nguồn (`bia_nguon`). Không ghi "SỐ NN" trên bìa:
  máy đo coi là số chưa nguồn.
- `lam.py` bước `bia` tự đo bằng `do_bia_doc.py` (cỡ chữ khi thu 160 px, tương phản trên bản không chữ, độ sáng
  ≥ 100, vùng an toàn 3 nền tảng, số chữ, số chưa nguồn). Chủ kênh duyệt từng bìa trước khi đăng.

## 6. Caption, hashtag, tag (`dang_bai.py`)

Khối `seo` trong `script.json`: `tu_khoa`, `tu_khoa_phu` (5–7 cụm người ta gõ tìm), `tieu_de` (≤ 70 ký tự, từ
khoá đứng đầu), `mo_ta`, `y` (4–5 ý), `hashtag` (3–4).

| Nền tảng | Ra |
|---|---|
| Facebook Reels | Tít, mô tả, ✅ từng ý, 📌 lời kêu gọi, nguồn, miễn trừ, 5 hashtag (chủ đề + nhóm + kênh) |
| YouTube Shorts | Tiêu đề + `#shorts` (≤ 100 ký tự), mô tả có • ý, 👉 lời kêu gọi, nguồn, ghi chú giọng AI, `#shorts` + 2 hashtag; thẻ tag ≤ 500 ký tự gồm cả bản không dấu |
| TikTok | Dòng đầu là tít; chỉ thêm "\| từ khoá" khi tít thiếu từ hai chữ của từ khoá trở lên (tránh lặp gần nguyên văn). Sau đó mô tả, lời kêu gọi, hashtag + `#LearnOnTikTok`; từ khoá nằm cả trong lời đọc và chữ trên hình |

Lời kêu gọi chung: "Lưu lại video để dùng khi cần và follow kênh … để xem thêm kiến thức nhà đất." Kèm gợi ý
bình luận ghim và nhãn nội dung AI.

## 7. Bẫy đã gặp

| Hiện tượng | Cách xử |
|---|---|
| Giọng nuốt phụ âm đầu ("Cầm" thành "Ông", "Vì" thành "Từ"; 3/12 câu ở số 03) | Mọi câu đọc với `--moi` ngay từ lượt đầu: đọc "Vâng. " trước câu rồi cắt đi |
| Lời mồi quá nhỏ, `cut_lead` cũ cắt ở quãng lặng sau cụm đầu câu, mất "Muốn xây nhà," (số 05) | `cut_lead` đòi lời mồi 150–600 ms, bắt đầu trong 350 ms đầu; sai dạng thì xin bản đọc khác |
| Mỗi vòng đọc lại có thể tệ hơn vòng trước, `lam.py` cũ giữ bản cuối | `lam.py` chép mọi bản bị đánh dấu ra `lan-doc/`, cuối cùng giữ bản có `điểm` cao nhất |
| ASR viết số bằng chữ số ("2024", "200m2", "5%") nên báo lệch | `asr_check.py` đổi chữ số và đơn vị thành lời đọc trước khi so |
| Máy nghe ra "vì bằng", "ví bằng" cho "vi bằng" ở mọi bản đọc (số 11) | Whisper đoán dấu theo từ quen. Đo bằng `do_thanh_dieu.py`: "vi" phẳng ở +4 đến +6 nửa cung, đúng thanh ngang, nên giữ bản cũ. Đừng đổi lời chỉ vì máy nghe |
| Một chữ đọc 11 lần vẫn lệch nguyên âm ("cược" ra "cực", "cưa"; số 07) | Đổi sang từ quen cùng nghĩa, ưu tiên chữ đã có trên hình ("rủi ro cả tỷ"), rồi `lam.py vNN --buoc ghep,tron,xuat,bia` |
| Sửa lại một video trong lúc dây chuyền đang xuất video khác | `lam.py` chỉ cho một lượt dựng hình mỗi lúc (`render.lock`), lượt sau tự chờ |
| Tiêu đề ô bị cắt khi camera phóng | Phóng nhẹ và giữ tâm khung gần tâm ô (`LEASH`) |
| Nhiều bản dự án dùng chung `node_modules` cùng đóng gói một lúc | `xem.mjs` của người viết tắt bộ nhớ đệm (`enableCaching: false`) |
| Một video lỗi làm hỏng mọi lần xuất (Root tính thời lượng mọi video) | `tsc` kiểm cả thư mục `src` trước khi đăng ký; `day_chuyen.py` gỡ đăng ký video lỗi |
| Tít bìa xuống dòng ngoài ý | Montserrat Black in hoa rộng khoảng 0,72 em mỗi ký tự; công thức cỡ dùng 0,86 cho an toàn |
| Tay thò ra khỏi thẻ, cẳng tay dài thòng qua phụ đề và dải kênh xuống đáy màn hình (cả loạt đầu; chủ kênh chê "dài nhìn dị") | Tay cắt theo mép thẻ, cẳng tay ngắn mờ dần (`hand-doc.png`, `tools/tay_doc.py`). Chỉ đổi hình nên dựng lại bằng `lam.py vNN --buoc xuat`: lời, tiếng và bìa giữ nguyên |
| Lượt dựng chậm thất thường 3–5 lần (một video 180–320 s thay vì khoảng 60 s), CPU chỉ bận khoảng 20 %, mã không đổi (bản cũ cũng chậm y vậy) | Do máy đang bận việc khác; lần gặp đầu tự hết sau khoảng 40 phút. Kiểm ổ C còn trống (dòng dưới). Có thể thử `VVT_GL=swiftshader` trước lệnh `lam.py` (đồ hoạ phần mềm, `remotion.config.ts`): điểm ảnh y hệt; một lần đo nhanh hơn hai lần (150 khung: 63 s thay vì 157 s) nhưng không phải lần nào cũng đỡ |
| Ổ đĩa đầy dần sau nhiều lượt dựng | Lượt dựng nào cũng chép `public/` (khoảng 400 MB với 20 video) vào một thư mục `remotion-webpack-bundle-*` trong thư mục tạm, và nhiều thư mục không được xoá (lần dọn đầu: 78 thư mục, 5,8 GB). Xong loạt thì xoá chúng |
