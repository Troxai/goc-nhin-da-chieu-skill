# Xem nháp, xuất, kiểm, phụ đề, giao

Đọc khi cần xem thử, xuất video, kiểm thành phẩm và gửi cho anh. Mọi lệnh chạy trong thư mục dự án. `<tmp>` là scratchpad của phiên.

Thời gian đo trên máy anh với video 2 phút 20 giây (4.219 khung). Thời gian thay đổi theo độ bận của máy:

| Việc | Thời gian |
|---|---|
| Bản xem nửa cỡ | khoảng 7 phút |
| Bản gốc 1080p | 5,5–11 phút (đo 3 lần) |
| Bản nhẹ, mã hoá 2 lượt | khoảng 3,5 phút |
| Thay tiếng mà giữ hình (xem mục 2) | vài giây |
| Lần xuất hay ảnh tĩnh đầu tiên của một dự án mới | thêm khoảng 3 phút để đóng gói mã |
| `make_text.py` | 15 giây đến 2 phút, tuỳ số chữ |

Video 30 giây xuất nửa cỡ mất chưa tới 1 phút.

Các lệnh xuất đều chạy nền (`run_in_background`). Trong lúc chờ, làm việc khác.

## 1. Xem nháp

- Một khung: `npx remotion still VideoVeTay <tmp>/k.png --frame=1900`
- Một đoạn khung: `npx remotion render VideoVeTay <tmp>/seq --sequence --frames=780-1250 --every-nth-frame=6 --scale=0.5 --image-format=jpeg`
- Cả video ở nửa cỡ, dùng để soi camera và nhịp:
  ```
  npx remotion render VideoVeTay <tmp>/xem.mp4 --scale=0.5 --crf=26 --log=error
  ```
  Nếu xuất dừng vì Chrome hết bộ nhớ hay hết chỗ ổ đĩa, xem `loi-thuong-gap.md`.
- Tờ ảnh soát. Mở tờ ảnh bằng Read để xem:
  - Từng ô, mỗi câu 3 khung (bắt đầu, giữa, cuối nét vẽ):
    ```
    python -I tools/contact_sheet.py <tmp>/xem.mp4 <tmp>/o_C.png --plan <tmp>/plan.json --o C
    ```
  - Khung cuối của mọi ô và khung toàn bảng:
    ```
    python -I tools/contact_sheet.py <tmp>/xem.mp4 <tmp>/cac_o.png --plan <tmp>/plan.json --cot 4 --rong 480
    ```
- Soát những gì:
  - Camera có đang nhìn vào chỗ tay vẽ không.
  - Chữ nhỏ có đọc được ở cỡ điện thoại không.
  - Có hình nào bị cắt mép khi vẽ xong không, kể cả phần chuyển động lặp lan ra (bìa sổ mở, khói).
  - Mũi tên nối ô có nằm trong khung lúc camera dừng ở giữa hai ô không.
  - Câu cuối mỗi ô có thấy được cả ô không.
  - Toàn bảng cuối video có lộ mép giấy không.
- Tốc độ camera:
  ```
  ./node_modules/.bin/esbuild tools/cam-speed.ts --bundle --platform=node --format=cjs --outfile=<tmp>/cs.cjs --log-level=warning
  node <tmp>/cs.cjs
  ```
  - Đơn vị là px màn hình mỗi khung.
  - Lia trong một ô nên dưới khoảng 110. Chuyển ô tới khoảng 210 đã được anh chấp nhận.
  - Cao hơn thì giảm `ZOOM_IN` hoặc giãn câu.
  - Danh sách đỉnh in ra cũng là các khung nên đưa vào `--khung` khi so bản nhẹ.

## 2. Bản gốc

```
npx remotion render VideoVeTay ../<ten-video>.mp4 --crf=18 --log=error
```

- Trước khi xuất, phải trộn âm lại nếu nhịp đã đổi (xem `am-thanh.md`).
- Đặt tên theo chủ đề, viết không dấu, có gạch nối, ví dụ `giao-dich-bds-dat-coc.mp4`.
- Mỗi lần làm lại thì đặt tên mới (`-v2`, hoặc hậu tố nói điều đã đổi), giữ bản cũ để anh so sánh.
- **Chỉ đổi tiếng** (trộn lại nhạc, tiếng động, giọng đọc cùng thời lượng), hình giữ nguyên: không cần xuất lại. Thay tiếng trong bản gốc và bản nhẹ, rồi chạy `check_video.py` để đo lại:
  ```
  ffmpeg -y -v error -i <gốc>.mp4 -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart <gốc-mới>.mp4
  ffmpeg -y -v error -i <gốc>-nhe.mp4 -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart <gốc-mới>-nhe.mp4
  ```

## 3. Bản nhẹ để gửi (dưới 30 MB)

Công cụ gửi tệp chỉ nhận tệp dưới 30 MB. Chọn bitrate hình theo độ dài video:

```
kbps ≈ 220000 / số_giây − 130     (tối đa 4000; video 140 s thì dùng 1450k)
ffmpeg -y -v error -i <gốc> -c:v libx264 -preset slow -b:v <kbps>k -pass 1 -passlogfile <tmp>/x264 -pix_fmt yuv420p -an -f null -
ffmpeg -y -v error -i <gốc> -c:v libx264 -preset slow -b:v <kbps>k -pass 2 -passlogfile <tmp>/x264 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart <gốc>-nhe.mp4
```

## 4. Kiểm thành phẩm

```
python -I tools/check_video.py <gốc>.mp4 public/mix.wav <tmp>/kiem --plan <tmp>/plan.json
python -I tools/compare_light.py <gốc>.mp4 <gốc>-nhe.mp4 <tmp>/so_nhe.png --khung <2–3 khung lia nhanh nhất>
```

| Đo | Đạt |
|---|---|
| Hình | 1920×1080, 30 fps, số khung bằng `duration` của plan |
| Độ to | −15 ± 0,5 LUFS, đỉnh thật ≤ −1 dBTP |
| Lệch tiếng so với bản trộn | 0 ms |
| Ảnh hết từng ô (`<tmp>/kiem/o_*.jpg`) | Chữ rõ, không hình nào bị cắt. Xem bằng Read. |
| SSIM bản nhẹ | ≥ 0,93 ở khung đứng yên, ≥ 0,87 lúc lia nhanh. Xem tờ so sánh: chữ và nét phải sạch, vân giấy mịn đi là chấp nhận được |

## 5. Phụ đề và chương YouTube

```
python -I tools/make_srt.py kich-ban/script.json src/data/voice.json ../<ten-video>.srt kich-ban/chuong-youtube.txt
```

- Phụ đề lấy chữ từ trường `text` và thời gian từ `voice.json`.
  - Mỗi đoạn tối đa 2 dòng, mỗi dòng tối đa 50 ký tự.
  - Chỗ ngắt chọn gần giữa câu, ưu tiên sau dấu phẩy, sau đó là trước từ nối ("và", "để", "nhưng"…).
  - Câu dài hơn 1,8 lần một dòng thì tách thành nhiều đoạn, chia thời gian theo số chữ.
- Đặt tên `.srt` trùng tên video, để trình phát tự nạp.
- Phụ đề để **rời**, tải lên YouTube hay Facebook như phụ đề tuỳ chọn. Không in cứng vào hình, vì sẽ che nét vẽ.
- Chương YouTube:
  - mỗi ô một mốc, lấy tên từ `muc_luc`;
  - chương ngắn dưới 10 giây thì bỏ, vì YouTube yêu cầu mỗi chương tối thiểu 10 giây;
  - còn dưới 3 chương thì công cụ không ghi tệp chương, vì YouTube chỉ hiện chương khi có từ 3 chương trở lên. Video ngắn (khoảng dưới 1 phút) thường rơi vào trường hợp này: giao không kèm tệp chương;
  - dán vào phần mô tả.

## 6. Giao cho anh

- Gửi bằng SendUserFile cùng một lần: bản nhẹ, tệp `.srt`, `chuong-youtube.txt` (nếu có). Chú thích một dòng nói đã đổi gì.
- Bản gốc quá 30 MB thì không gửi được. Báo tên tệp và nói nó nằm cạnh bản nhẹ.
- Nói rõ điều chưa kiểm được. Ví dụ: chưa nghe tiếng bằng tai, mới kiểm camera trên ảnh tĩnh, video đang dùng giọng tạm.
- Gợi ý ảnh bìa. Nếu máy có skill `editpro-ai-thumbnail`, đề nghị anh dùng skill đó và lấy một khung toàn bảng hoặc khung hình đắt nhất làm nền.
