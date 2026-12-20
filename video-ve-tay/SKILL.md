---
name: video-ve-tay
description: Làm video bảng trắng vẽ tay (whiteboard animation) bằng Remotion, ngang 16:9 hoặc dọc 9:16 (shorts cho Facebook Reels, YouTube Shorts, TikTok, ô vẽ vuông giữa khung, trên là tiêu đề chương, dưới là phụ đề và tên kênh). Bàn tay thật vẽ từng nét trên giấy có vân, chữ viết theo nét, hình có khối và chuyển động lặp; camera trôi liền và bám chỗ đang vẽ, khớp từng câu giọng đọc TTS. Dạng dọc làm được cả loạt, gồm nghiên cứu chủ đề có nguồn, nhiều người viết song song, dây chuyền tự đọc giọng, kiểm giọng, xuất video, ảnh bìa đo chuẩn, caption, hashtag, thẻ tag SEO cho 3 nền tảng. Dùng khi anh nói "video vẽ tay", "video bảng trắng", "whiteboard", "doodle", "shorts vẽ tay", "reels vẽ tay", "video dọc vẽ tay", "làm loạt video ngắn kiến thức", "làm tiếp / sửa / xuất lại video vẽ tay", hoặc muốn video giải thích có bàn tay vẽ dù không gọi tên kiểu này. Không dùng cho video dựng từ clip quay thật, video bản đồ hay video tin tức.
---

# Video vẽ tay (bảng trắng) bằng Remotion

Skill này làm video giải thích vẽ tay, ngang 1920×1080 hoặc dọc 1080×1920, 30 fps:

- Một bàn tay thật vẽ từng nét lên tờ giấy lớn, câu nào hình nấy, khớp với giọng đọc.
- Camera trôi liền từ cảnh này sang cảnh khác, không có cắt cảnh.
- Cuối video, camera lùi ra cho thấy toàn bộ bức tranh.

## Hai dạng

| Dạng | Mẫu | Đọc |
|---|---|---|
| Ngang 16:9, 1–3 phút, một video | `template/` (video "Cầm sổ đỏ vẫn mất cọc") | phần còn lại của tệp này |
| Dọc 9:16, 55–65 giây, một video hay cả loạt shorts | `template-doc/` (video "5 điều kiện để sổ đỏ được sang tên") | `references/doc-9x16.md` trước, rồi các tệp tham khảo chung khi cần |

Dạng dọc dùng chung lõi vẽ, tay, giấy, giọng đọc và luật cứng của dạng ngang; khung hình, camera, ảnh bìa, caption và dây chuyền làm loạt nằm trong `references/doc-9x16.md`.

Thư mục `template/` là một dự án hoàn chỉnh của video mẫu "Cầm sổ đỏ vẫn mất cọc" (2 phút 20 giây, 38 câu, 9 ô). Phần hình xuất được ngay. Mẫu không kèm giọng đọc, để gói skill nhẹ: `public/mix.wav` chỉ là 1 giây im lặng giữ chỗ. Video mới bắt đầu bằng cách chép mẫu này rồi thay nội dung.

## Đọc tệp nào, khi nào

Chỉ đọc tệp của việc đang làm:

| Việc | Đọc |
|---|---|
| Viết hoặc sửa lời đọc, `script.json`, nguồn | `references/kich-ban.md` |
| Đọc TTS, sửa giọng, giọng tạm | `references/giong-doc.md` |
| Vẽ hình, chữ, chuyển động lặp, camera | `references/ve-hinh.md` |
| Nhạc, tiếng động, trộn âm | `references/am-thanh.md` |
| Xem nháp, xuất, kiểm, phụ đề, gửi | `references/xuat-va-kiem.md` |
| Video dọc 9:16, loạt shorts, ảnh bìa, caption 3 nền tảng | `references/doc-9x16.md` |
| Gặp lỗi lạ | `references/loi-thuong-gap.md` |

## Quy trình một video mới

`<tmp>` là scratchpad của phiên. Mọi lệnh chạy trong thư mục dự án, bằng Bash (Git Bash). Python luôn chạy với `-I`.

### Bước 0. Dựng dự án

1. Chép mẫu về thư mục làm việc. Tên thư mục là tên video, viết không dấu, có gạch nối:
   ```
   cp -r ~/.claude/skills/video-ve-tay/template <ten-video> && cd <ten-video> && npm ci
   ```
   Máy đã có một dự án video-ve-tay khác cùng phiên bản (cùng `package-lock.json`)? Thay `npm ci` bằng một junction trỏ sang `node_modules` của dự án đó, đỡ tải lại gói và đỡ chỗ ổ đĩa:
   ```
   New-Item -ItemType Junction -Path node_modules -Target <dự án cũ>\node_modules
   ```
   Lệnh này chạy trong PowerShell. Đã thử: xuất video chạy được. Remotion sẽ ghi bộ nhớ đệm (`.cache`) vào thư mục `node_modules` dùng chung.
2. Kiểm công cụ:
   - `ffmpeg` có trong PATH.
   - Python có `numpy`, `scipy`, `opencv-python`, `pillow`, `fonttools`, và `faster-whisper` (chỉ cần cho bước kiểm giọng).
   - Phông Oswald Bold và Caveat Bold đã cài.

   Thiếu thứ gì thì hỏi anh trước khi cài hay tải.
3. Lấy `.env.tts` (cấu hình TTS): chép từ dự án trước nếu anh chỉ chỗ, không thì hỏi anh. Xem `giong-doc.md` mục 1.
4. Kiểm mẫu chạy được: `npx remotion still VideoVeTay <tmp>/thu.png --frame=1900`. Lần đầu mất khoảng 3 phút để đóng gói mã.
   - Lỗi `spawn … ENOENT` (đường dẫn quá dài trên Windows): chạy `npx remotion browser ensure`, rồi `python -I tools/browser_short.py`.

### Bước 1. Kịch bản

- Chốt câu hỏi của video và các ô.
- Viết `kich-ban/script.json`, `kich-ban/facts.json` và `kich-ban/kich-ban.md`. Mỗi câu phải nghĩ ra hình trước khi viết.
- Xem `kich-ban.md` (references).

### Bước 2. Giọng đọc

Có hai cách:

- **Giọng thật:** `tts_gen.py --moi` → `asr_check.py` → đọc lại câu còn lệch, giữ bản có điểm cao nhất → `voice_track.py`.
- **Giọng tạm:** khi cần dựng hình trước, chạy `voice_draft.py`. Tệp tiếng im lặng, thời lượng ước theo số tiếng.

Kết quả là `src/data/voice.json`, đồng hồ của cả video.

### Bước 3. Chữ trên hình

- Khai mọi chữ sẽ vẽ trong `src/data/textSpec.json`.
- Chạy `python -I tools/make_text.py src/data/textSpec.json src/data/text.json`.
- Dùng chữ trong mã qua `T.<id>`.

### Bước 4. Hình

1. Viết lại `src/noi-dung.ts`: các ô, thứ tự đi, mũi tên nối ô, mỗi câu một `cue('sNN')` kèm hình, và `LOI_KET`. Video không có lời miễn trừ thì xem `ve-hinh.md` mục 2: câu cuối có hình cần thêm `nhip.cuoi`.
2. Dùng hình có sẵn trong `src/parts.ts`. Thiếu thì thêm hình mới theo luật phong cách bên dưới, kèm một chuyển động lặp hợp với vật.
3. Xuất plan và đọc báo cáo nhịp (`ve-hinh.md` mục 9). Sửa đến khi không còn `TRỄ` lớn.

### Bước 5. Xem nháp

1. Xuất bản nửa cỡ.
2. Làm tờ ảnh soát cho từng ô và đo tốc độ camera (`xuat-va-kiem.md` mục 1).
3. Tự xem các tờ ảnh bằng Read, sửa, rồi mới đi tiếp.

### Bước 6. Âm thanh

Xuất plan rồi chạy `make_audio.py`, ra `public/mix.wav`. Làm lại bước này mỗi khi giọng, nhịp vẽ hay camera thay đổi: độ dài tiếng gió lướt đi theo khoá camera, nên chỉ chỉnh camera cũng làm bản trộn cũ lệch.

### Bước 7. Xuất và kiểm

- Bản gốc: `--crf=18`, chạy nền.
- Bản nhẹ dưới 30 MB.
- `check_video.py` và `compare_light.py`.
- Phụ đề và chương: `make_srt.py`. Video ngắn có thể không đủ 3 chương; khi đó công cụ không ghi tệp chương.

### Bước 8. Giao

- Gửi anh bản nhẹ, tệp `.srt` và tệp chương.
- Nói rõ đã đổi gì, và điều gì chưa kiểm được.
- Cập nhật `kich-ban.md`: phân cảnh, nguồn, chuyển động, các bước dựng lại.

## Phong cách anh đã duyệt

Giữ nguyên các điểm sau, trừ khi anh nói khác:

- **Giấy có vân** (`paper-lon.jpg`, tạo bằng `make_paper.py`). Nét mực hoà vào vân giấy (`mix-blend-mode: multiply`).
- **Hình có khối, không phẳng**: viền dày 5, màu chuyển, mặt cạnh hoặc độ dày, một vệt sáng, bóng mềm trên giấy. Bản phẳng đầu tiên anh đã chê "đơn giản quá".
- **Chữ viết theo nét bút**, tay chạy theo nét chữ: Oswald Bold cho tiêu đề, Caveat Bold cho chữ tay.
- **Tay thật** từ ảnh anh đã chọn (`public/hand.png`). Không hỏi lại chuyện chọn tay. Dạng dọc dùng
  `hand-doc.png` làm từ chính ảnh đó: cẳng tay ngắn, mờ dần, chỉ hiện trong ô vẽ.
- **Camera trôi liền** trên một tờ giấy, không cắt cảnh, có thể quay lại chỗ đã vẽ. Giữa hai ô, tay vẽ một mũi tên cam.
- **Camera bám nét** trong mỗi ô, phóng tới 1,4 lần. Câu cuối của ô lùi ra toàn ô. Cuối video lùi ra toàn bảng.
- **Nét vẽ khớp giọng**: nhóm hình bắt đầu 4 khung trước câu đọc, được vẽ nhanh hơn tối đa 2 lần.
- **Nhịp vẽ theo video tham chiếu**: chữ khoảng 32 px/khung, tô màu khoảng 127 px/khung.
- **Hình vẽ xong thì chuyển động lặp đến hết video**, hợp với vật: sổ mở trang, cờ bay, đồng hồ reo, người chớp mắt. Chữ thân bài đứng yên.
- **Âm thanh tự tổng hợp**: nhạc nền nhẹ, gió lướt khi chuyển ô, tiếng đóng dấu, tick, gạch sai. **Không có tiếng bút.**
- **Phụ đề rời** (SRT), không in cứng lên hình. Có lời miễn trừ ở cuối khi chủ đề là pháp lý hay tài chính.

## Luật cứng

1. **Tài sản từ mạng** (ảnh, phông, nhạc, mô hình):
   - Lập bảng ứng viên có đánh số, ghi nguồn, tác giả và giấy phép.
   - Cho anh xem và chờ anh chọn số.
   - Chỉ tải thứ anh chọn.
2. **Khoá TTS** chỉ nằm trong `.env.tts` hoặc biến môi trường:
   - không in ra, không nhắc trong chat;
   - không ghi vào mã nguồn, ghi nhớ hay gói giao.
3. **Không thêm tiếng bút hay tiếng vẽ.** Muốn thêm loại tiếng mới thì hỏi anh trước.
4. **Số liệu và căn cứ pháp lý phải có nguồn**, ghi ngày kiểm. Chưa chắc thì viết dạng khuyên, không khẳng định.
5. **Không chép nhân vật, logo, hình hay câu chữ của kênh khác.** Học khuôn, còn hình và chữ tự làm.
6. **Mỗi lần làm lại thì đặt tên tệp mới**, giữ bản cũ để anh so sánh.

## Bản đồ mẫu (`template/`)

| Đường dẫn | Vai trò |
|---|---|
| `src/noi-dung.ts` | Nội dung video: ô, thứ tự, mũi tên, hình theo từng câu, `LOI_KET`. Mỗi video viết lại tệp này. |
| `src/parts.ts` | Thư viện khoảng 60 hình có khối và chuyển động lặp (sổ đỏ, người, nhà, tiền, con dấu, cân…) |
| `src/plan.ts` | Khớp nét vẽ với giọng, camera bám nét, toàn cảnh cuối. Các núm chỉnh: `FOLLOW`, `ZOOM_IN`, `ZOOM_ALL`, `LEAD`, `KMIN` |
| `src/art.ts`, `src/wb/` | Lõi vẽ: dòng thời gian nét, nét phác, tô màu, chữ, tay, chuyển động lặp (`loops.ts`) |
| `src/VideoVeTay.tsx`, `src/Root.tsx` | Khung dựng `VideoVeTay` (1920×1080, 30 fps), lời miễn trừ trên màn hình |
| `src/data/` | `voice.json` (đồng hồ), `textSpec.json` → `text.json` (nét chữ) |
| `public/` | `hand.png`, `paper-lon.jpg`, `mix.wav` (1 giây im lặng giữ chỗ) |
| `kich-ban/` | Kịch bản mẫu: `script.json`, `facts.json`, `kich-ban.md`, `chuong-youtube.txt` |
| `tools/` | Công cụ, mỗi tệp có ghi cách dùng ở đầu: `tts_gen` `cut_lead` `asr_check` `voice_track` `voice_draft` `make_text` `make_paper` `export-plan` `make_audio` `make_srt` `contact_sheet` `cam-speed` `check_video` `compare_light` `browser_short` `dump-actions` |
| `NGUON.md` | Nguồn và giấy phép của ảnh tay, giấy, phông, nhạc |

## Sửa một video đã làm

| Thay đổi | Làm lại |
|---|---|
| Sửa một câu | Sửa `script.json` → `tts_gen.py --chi sNN --lam-lai` → `voice_track.py` → xuất plan → `make_audio.py` → xuất video → `make_srt.py`. Hình tự dời theo giọng. |
| Sửa hình | Sửa `noi-dung.ts` hoặc `parts.ts` → xem khung → trộn âm lại nếu nhịp đổi → xuất video. |
| Camera | Chỉnh các núm trong `plan.ts` (`ve-hinh.md` mục 8) → xem nháp nửa cỡ → trộn âm lại → xuất video. |

Khi sửa mã lõi (`plan.ts`, `wb/`), dùng `tools/dump-actions.ts` để so mọi nét, khoá camera và mốc tiếng trước và sau khi sửa. Nhờ vậy biết chắc mình không vô tình làm đổi video.
