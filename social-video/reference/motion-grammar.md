# Motion Grammar & Anti-Slide Rules (Tích hợp từ `bang-motion` + `huashu-art-motion`)

Tài liệu này tổng hợp bộ luật thiết kế chuyển động từ **bangtutorial/bang-motion** và **alchaincyf/huashu-art-motion**, tối ưu riêng cho phong cách **tấm bảng vô tận (`FptBoard`) + cutout Nano Banana** của kênh **Góc Nhìn Đa Chiều**.

---

## 1. Năm Nguyên Tắc Chống "Slide PPT" (`bang-motion` + `huashu-art-motion`)

1. **Một thế giới liền mạch (Continuous World):**
   - Mọi trạm nằm trên cùng 1 tấm bảng tối màu; camera lướt mượt bằng monotone spline — KHÔNG cắt đen, KHÔNG fade trắng kiểu PowerPoint.
   - Bỏ đường nét đứt (`Dots`) nếu gây rối mắt hoặc làm chậm render; để chuyển động camera tự dẫn mắt người xem.
2. **Camera có nhịp thở, không lặp 1 động tác 3 trạm liên tiếp:**
   - Xen kẽ **đẩy vào (push-in)**, **kéo ra toàn cảnh (pull-out)** và **lướt ngang (pan)** giữa các trạm liền kề.
   - Trạm mở đầu (Frame 0) PHẢI hiện ngay chủ thể + tiêu đề (tránh 0,1s đầu đen trơn làm hỏng ảnh bìa tự động).
3. **Mỗi trạm phải có 1 Vật Thể Cụ Thể (Concrete Object Rule):**
   - Không chỉ viết chữ cho khái niệm trừu tượng. Mỗi trạm phải có ít nhất 1 **cutout Nano Banana** (tòa nhà, bản đồ quy hoạch, sổ đỏ, cần cẩu, cân công lý...) chiếm tối thiểu **45–60% khung hình**.
   - Nếu dùng hiệu ứng tô màu dâng `%` (`Cut fill`), **chỉ tô lên đồ vật / bản đồ quy hoạch / tòa nhà** — KHÔNG tô màu lên người.
4. **Một tập = Một phong cách + Một hệ màu (No AI Slop):**
   - Cấm tuyệt đối nền gradient xanh-tím neon / vũ trụ / 3D bóng nhựa.
   - Giữ nhất quán bảng màu tấm bảng vô tận (`#121110` charcoal, `#efe2c4` cream, `#d6362b` red, `#f28a1e` orange, `#48d597` green), cutout vật thể tông `SEPIA`, cutout người tông `BW`.
5. **Không khung hình trống (> 0,3s):**
   - Luôn có ít nhất 1 chuyển động tinh tế (camera drift, số chạy `Count`, thanh `Bar`, hoặc `Cut` pop-in) trong suốt câu thoại.

---

## 2. Chín Ngữ Pháp Hoạt Hình Giải Thích (9 Explainer Grammars)

Chọn 3–5 ngữ pháp phù hợp nhất cho mỗi tập để nhịp hình luôn đa dạng:

| # | Ngữ pháp | Khi nào dùng | Cách dựng trong Remotion |
|---|---|---|---|
| **G1** | **Visual Journalism (Vox/Bloomberg)** | Tin chính sách, quy hoạch, địa lý | Cutout bản đồ / bảng quy hoạch + `Tape` dán góc + nhãn `Tag` đỏ/cam |
| **G2** | **Financial Chart (Tài chính)** | Lãi suất, giá vàng, Bitcoin, giá nhà | Thanh `Bar` chạy theo lời đọc + số đếm `Count` lớn (`110–148px`) |
| **G3** | **Split-Compare (Đối chiếu 2 vế)** | So sánh 2 phe (VD: Vùng ven vs Trung tâm; Siết 0,2% vs Giảm 30%) | Đặt 2 khối trái/phải đối xứng trên cùng 1 trạm với 2 màu tương phản (`red` vs `green`) |
| **G4** | **Fill-on-Object (Tô màu dâng %)** | Tỷ lệ %, mốc 75%, >80% dự án | `<Cut fill={pct} fillColor={C.red} />` lên bản đồ/bảng quy hoạch |
| **G5** | **Continuous Pan (Lướt bảng vô tận)** | Kể chuỗi 3 trường hợp / 3 mốc thời gian | Camera spline lướt zíc-zắc `x: -160 → +200 → -150` theo trục `y` |
| **G6** | **Zoom-Highlight (Đẩy sát điểm nhấn)** | Con số gây sốc hoặc câu twist | Tăng `cam.z` từ `1.0 → 1.12` đúng giây đọc con số |
| **G7** | **Counterpoint Tint (Đổi sắc *Mặt khác*)** | Trạm phản biện `mk` (*Mặt khác...*) | Chuyển `TINT` nền bảng sang đỏ thẫm (`#2e0f0f`) hoặc xanh rêu (`#13261d`) |
| **G8** | **Kinetic Callout (Chữ sống trong cảnh)** | Từ khóa đinh trong câu thoại | Chữ `El kind="pop"` bật đúng nhịp từ khóa cạnh cutout, không dồn thành đoạn văn |
| **G9** | **Action Outro (Kết có lực)** | Trạm cuối `n9` + Voice CTA | Câu hỏi tranh luận 2 vế + badge `GÓC NHÌN ĐA CHIỀU · 08:00 & 19:00` |

---

## 3. Checklist Tự Kiểm Trước Khi Render (Pre-Render Gate)

- [ ] Frame 0 có hình/tiêu đề rõ nét (không đen trơn).
- [ ] Không dùng SVG `<feTurbulence>` hay `<mask width="40000">` gây chậm render CPU.
- [ ] Có đủ 6–8 cutout mới 100% (tông `SEPIA` cho vật, `BW` cho người), không tô đỏ lên người.
- [ ] Đã tạo đủ 2 thumbnail: `thumbnail.jpg` (`9:16` cho YT/FB) và `thumbnail_tiktok_3x4.jpg` (`3:4` cho TikTok).
- [ ] Tiêu đề & mô tả YouTube trong `post.json` không chứa ký tự `<` hoặc `>`.
