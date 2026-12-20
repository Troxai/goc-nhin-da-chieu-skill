# Lỗi thường gặp

| Triệu chứng | Nguyên nhân | Cách sửa |
|---|---|---|
| Xuất video dừng với `spawn ... chrome-headless-shell.exe ENOENT` | Dự án nằm sâu, đường dẫn trình duyệt quá 260 ký tự (Windows) | `python -I tools/browser_short.py` (chép trình duyệt sang `~/.video-ve-tay`), rồi xuất lại. Nâng cấp Remotion xong thì chạy lại với `--moi` |
| Chữ tiếng Việt in ra console bị vỡ dấu, hoặc `UnicodeEncodeError` | Console Windows dùng mã cp1252 | Các tool đã tự đặt UTF-8 cho stdout và stderr. Script viết mới thì thêm `sys.stdout.reconfigure(encoding="utf-8")` |
| Prettier đổi cả tệp sang nháy kép, cắt dòng ở 80 cột | Chạy prettier với cấu hình mặc định | Mẫu đã có `.prettierrc` (nháy đơn, 140 cột). Chạy `npx prettier --write <tệp>` trong thư mục dự án |
| TTS trả lỗi Cloudflare 1010 | Gọi bằng `urllib` của Python | Gọi bằng curl, như `tools/tts_gen.py` |
| Giọng đọc mất phụ âm đầu câu | Lỗi của máy TTS | Đọc mọi câu với `--moi`; câu còn lệch thì `tts_gen.py --chi sNN --moi --moi-tu "Được." --lam-lai`, kiểm lại bằng `asr_check.py`, giữ bản có `điểm` cao nhất |
| Chữ "ậ ệ ộ ặ" mất mũ ("thật" thành "thạt") | Dạng NFD đặt dấu nặng trước dấu mũ | Đã sửa trong `make_text.py`: giữ â ê ô ă của phông, chỉ vẽ thêm dấu chấm. Khi thêm ký tự lạ, chạy với thư mục ảnh kiểm và xem ảnh PNG |
| Màu tô tràn ra ngoài viền | Làm mượt nét phác từ quá ít điểm nên cắt góc | Đã sửa trong `sketch.ts` (giữ điểm dày). Hình mới vẫn tràn thì kiểm đa giác, hoặc giảm `step` của nét viền |
| Báo cáo plan có `TRỄ n` | Nhóm hình vẽ không kịp trước câu sau | Bớt nét, tách nhóm sang câu sau, hoặc thêm `nhip` trong `script.json` rồi ghép giọng lại |
| `no voice for sNN` | Có `cue('sNN')` mà `voice.json` không có câu đó: gõ sai mã, hoặc thêm câu mà chưa ghép giọng lại | Sửa mã, hoặc chạy lại `voice_track.py` (hay `voice_draft.py`) |
| Báo cáo plan có dòng `kết:` | Toàn cảnh cuối đứng chưa được 60 khung. Thường do câu cuối có hình mà không có lời miễn trừ | Đặt `"nhip": {"cuoi": …}` theo số trong dòng đó, rồi ghép giọng lại (`ve-hinh.md` mục 2) |
| `camera: khoá … phải dời` | Hai lần lia chồng nhau | Giãn câu, hoặc gộp hai nhóm vẽ thành một |
| Thấy mép giấy (một dải màu phẳng ở rìa khung) | Khung nhìn lớn hơn cả tờ giấy. Camera đã được giữ trong giấy (`onPaper`), nên lỗi chỉ còn khi giấy quá nhỏ so với các ô | Nới `WORLD` thì phải tạo giấy lớn hơn bằng `make_paper.py` và sửa `PAPER`. Video một hàng ô thì đặt ô ở hàng giữa |
| Xuất dừng giữa chừng: `Could not take a screenshot because Google Chrome ran out of memory or disk space` | Ổ đĩa gần đầy, hoặc thiếu RAM khi chạy nhiều luồng | Xem chỗ trống (`df -h /c`). Dọn tệp nháp cũ trong scratchpad của phiên. Xuất lại với `--concurrency=4` (hoặc 2) |
| Bản trộn nháp nhỏ (khoảng −28 LUFS) | Giọng tạm là tệp im lặng | Bình thường. Nhạc và tiếng động đã ở đúng mức; trộn lại khi có giọng thật |
| `make_srt.py` báo không ghi tệp chương | Video ngắn, chưa tới 3 chương dài từ 10 giây | Bình thường. Giao video không kèm chương YouTube |
| Phần phụ của chuyển động (trang sổ, khói) hiện trước khi hình vẽ xong | Vẽ phần phụ bằng lệnh thường | Vẽ bằng `A.props(partner, …)` và gắn vào `loop({…, prop: true})` |
| Thêm một hình làm các hình khác đổi nét | Hạt rung (seed) bị dịch | Phần phụ của chuyển động phải đi qua `A.props`, vì nó dùng chuỗi hạt riêng |
| Tiếng gió, tiếng tick lệch so với hình | `public/mix.wav` trộn từ plan cũ | Xuất plan, chạy `make_audio.py`, rồi mới xuất video |
| Xuất video báo thiếu `mix.wav` | Mẫu mới chép chưa trộn âm | Mẫu có sẵn 1 giây im lặng giữ chỗ. Trộn âm thật trước khi xuất bản cuối |
| Không gửi được tệp | Tệp lớn hơn 30 MB | Gửi bản nhẹ (`xuat-va-kiem.md` mục 3) |
| `pip install` bị từ chối | Chế độ tự động chặn cài gói mới | Đọc kerning bằng fontTools thay cho `uharfbuzz` (đã làm). Không thử cài lại gói đã bị từ chối |
| `asr_check.py` báo không tìm thấy mô hình | Máy chưa có faster-whisper large-v3-turbo trong bộ nhớ đệm | Hỏi anh trước khi tải mô hình. Trong lúc chờ, nghe thử vài câu bằng tai |
