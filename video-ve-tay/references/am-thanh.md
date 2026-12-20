# Âm thanh: nhạc nền, tiếng động, trộn

Đọc khi trộn âm hoặc sửa nhạc và tiếng động. Mọi âm thanh đều **tự tổng hợp** trong `tools/make_audio.py`. Không tải nhạc hay mẫu tiếng nào về, nên không vướng bản quyền.

## 1. Chạy

```
./node_modules/.bin/esbuild tools/export-plan.ts --bundle --platform=node --format=cjs --outfile=<tmp>/export-plan.cjs --log-level=warning
node <tmp>/export-plan.cjs <tmp>/plan.json
python -I tools/make_audio.py <tmp>/plan.json src/data/voice.json kich-ban/voice_track.wav public/mix.wav [thư_mục_stem] [--nghi H]
```

- `plan.json` chứa mốc camera và mốc tiếng động. `voice.json` chứa thời điểm bắt đầu từng ô, dùng để chia đoạn nhạc.
- Video đọc `public/mix.wav`. Tệp này **không tự cập nhật**. Mỗi khi đổi giọng, đổi nhịp vẽ hay camera, phải xuất plan và trộn lại trước khi xuất video. Độ dài tiếng gió lướt tính theo mốc tiếng động kế tiếp, nên chỉ lệch vài khung cũng làm bản trộn khác đi.
- `<tmp>` là thư mục tạm của phiên (scratchpad), không ghi vào dự án.
- Giọng tạm (`voice_draft.py`) là tệp im lặng. Công cụ tự nhận ra: nó đặt nhạc và tiếng động theo mức giọng thật đã đo (−20 LUFS, đỉnh 0,78), hạ nhạc ở chỗ sẽ có lời, rồi in một dòng nhắc. Bản trộn nháp nhỏ hơn −15 LUFS vì chưa có lời. Có giọng thật rồi thì trộn lại.

## 2. Thành phần

| Phần | Cách làm | Mức |
|---|---|---|
| Nhạc nền | Đàn gõ rải hợp âm, pad, bass, bộ gõ nhẹ. Vòng Am–F–C–G, 84 nhịp/phút | Thấp hơn giọng khoảng 10 LU lúc nghỉ, tự hạ 6 dB khi có lời |
| Đoạn nhạc | Dạo đầu ở ô đầu, phần chính, đoạn nghỉ, phần chính lần hai, kết thưa ở ô cuối. Đoạn nghỉ mặc định nằm ở ô khoảng 60% chiều dài video (từ 5 ô trở lên); `--nghi C` chọn ô khác, `--nghi -` bỏ đoạn nghỉ | — |
| Gió lướt | Mỗi lần camera rời ô (mốc `whoosh` do `plan.ts` đặt), thêm một tiếng dài khi lùi ra toàn bảng | −18 dB, tiếng dài −15 dB |
| Đóng dấu, tick, gạch sai | Tự sinh khi vẽ `stampMark` / `rectStamp`, `tick`, `crossX` (danh sách `MARKS` trong `parts.ts`) | −9, −17, −17 dB |
| Trộn | −15 LUFS, đỉnh thật ≤ −1 dBTP, có dither | — |

Máy không có `pyloudnorm` hay `soundfile`, nên độ to theo BS.1770 được tính trực tiếp trong mã.

## 3. Luật anh đã chốt

- **Không có tiếng bút hay tiếng vẽ.** Anh thấy tiếng sột soạt của bút "kỳ quá" và đã bỏ từ 16/12/2026. Chỉ thêm lại khi anh yêu cầu.
- **Thêm âm mới phải dè dặt.** Muốn thêm loại tiếng động mới (tiếng chuông đồng hồ, tiếng tiền rơi…), hỏi anh trước, hoặc làm bản thử để anh nghe.
- Không lấy nhạc hay tiếng động từ mạng. Nếu anh muốn dùng nhạc có sẵn, anh tự đưa tệp vào. Nhạc tải về phải cho anh xem nguồn và giấy phép trước.

## 4. Đổi nhạc

- Đổi không khí nhạc: sửa `BPM`, `CHORDS` và `ROOT` trong mục `music` của `make_audio.py`.
  - Ví dụ, tin buồn hay cảnh báo nặng thì dùng tempo 72–78 và hợp âm thứ.
  - Mẹo, hướng dẫn thì giữ 84–92.
- Thêm tham số `thư_mục_stem` để xuất riêng hai lớp `nhac.wav` và `tiengdong.wav` khi cần nghe từng lớp.
- Trộn xong, kiểm số đo in ra: khoảng −15 LUFS, đỉnh thật ≤ −1 dBTP.
