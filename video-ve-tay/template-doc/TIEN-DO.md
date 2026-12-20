# Dự án video dọc 9:16 vẽ tay

Mẫu của skill video-ve-tay. Đọc `references/doc-9x16.md` của skill trước.

- Video mẫu: `src/videos/v01/` (5 điều kiện để sổ đỏ được sang tên). Giọng thật chưa kèm:
  `public/v01/mix.wav` chỉ là 1 giây im lặng, `voice.json` giữ nhịp của giọng thật đã thu.
- Hướng dẫn người viết: `docs/HUONG-DAN-VIET.md`.
- Tay vẽ `public/hand-doc.png` có sẵn (cẳng tay ngắn, mờ dần, bóng đổ liền ảnh). Muốn đổi độ dài cẳng tay: chép
  `template/public/hand.png` của skill vào `public/`, chạy `tools/tay_doc.py`, dán dòng nó in vào `src/doc/theme.ts`.
