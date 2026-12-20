# Kịch bản cho video vẽ tay

Đọc khi viết hoặc sửa lời đọc. Video vẽ tay khác video tin tức ở một điểm: **mỗi câu là một nhóm nét vẽ**. Câu nào cũng phải vẽ được, và vẽ kịp trong lúc câu được đọc.

## 1. Khung một video 2–2,5 phút (mẫu đã duyệt)

Video mẫu "Cầm sổ đỏ vẫn mất cọc" dài 140,6 giây, gồm 38 câu trong 9 ô.

| Ô | Vai trò | Số câu | Trong mẫu |
|---|---|---|---|
| A | **Móc**: câu 1 nói một mất mát cụ thể (≤ 12 chữ); tiếp theo là "vẫn mất" dù đã làm đủ; cuối cùng là câu hỏi của video | 3 | "Cầm sổ đỏ trong tay, vẫn có người mất trắng tiền cọc." … "Vậy vì sao giấy tờ đủ cả mà tiền vẫn đi mất?" (giây 8) |
| B | **Chuyện hay gặp**, kèm lời hứa sẽ chỉ ra N chỗ sai | 4 | "Có bốn chỗ người mua hay làm ngược." |
| C, D, F | **Mỗi ô một chỗ sai**: tiêu đề có số thứ tự, rồi ví dụ, căn cứ, cách làm đúng. Ô giữa video kết bằng một câu hỏi mới | 4–7 | "Chỗ thứ nhất: xem sổ đỏ qua ảnh chụp hoặc bản photo." Ô D kết bằng "sổ thật, cọc chặt, đã đủ an toàn chưa?" Ô F đặt một cặp đối lập: người đứng tên và người có quyền bán |
| H | **Mặt khác**: một câu hỏi phản biện, rồi "Nhưng nhìn từ phía ngược lại…" | 4 | "Vậy sao không giao hết cho văn phòng công chứng là xong?" |
| I | **Chỗ sai cuối và thứ tự đúng**: một câu nêu chỗ sai, rồi bảng kiểm mỗi câu một dòng | 6 | "Và chỗ thứ tư là…", "Một, tra sổ gốc tại văn phòng đăng ký đất đai." … |
| J | **Cán cân**: so cái giá nhỏ với cái giá lớn, rồi hỏi người xem một câu mở | 2 | "Chậm vài ngày để kiểm tra vẫn rẻ hơn nhiều năm theo kiện." "Bạn đã từng bị giục cọc gấp bao giờ chưa?" |
| K | **Kêu gọi**: mời bình luận một từ khoá in hoa để nhận quà, rồi câu miễn trừ | 2 | "Bình luận chữ CỌC để nhận bảng kiểm bốn bước này." |

- Câu hỏi của video phải xuất hiện trước giây 10. Trong mẫu, câu hỏi rơi vào giây 8.
- Cứ 30–45 giây mở một cửa tò mò mới: một câu hỏi, một lời hứa ("có bốn chỗ…"), hoặc một con số chưa giải thích. Trong mẫu, các cửa mở ở giây 8, 23, 61, 90 và 128.
- Ô kết thúc bằng câu chốt (chữ lớn, câu hỏi, khẩu hiệu). Đây là lúc camera lùi ra toàn ô (xem `ve-hinh.md` mục 8).
- Video ngắn hơn thì bớt ô. Video 60 giây dùng khoảng 4 ô và 15 câu.
- Nếu máy có skill `viet-kich-ban-video`, mượn luật viết câu của nó: độ dài câu, quy đổi số, cụm cấm, "Mặt khác". Không mượn khung nhịp, vì khung đó làm cho video dọc.

## 2. Viết câu để vẽ được

- **Một câu, một ý, một đến ba vật để vẽ.** Câu 8–20 chữ, khoảng 2–4,5 giây. Câu dài quá thì tách đôi, mỗi nửa một nhóm hình.
- **Trước khi viết câu, nghĩ ra hình của câu**: cầm sổ đỏ thì vẽ cuốn sổ, tiền mất thì vẽ tiền mọc cánh, hai nhóm người thì vẽ hai người với dấu ≠. Câu không nghĩ ra hình thì viết lại câu. Đừng lấp bằng chữ.
- Chữ trên hình là **từ khoá ngắn**, không chép nguyên câu đọc: "tiền đi trước / công chứng sau", "Điều 328: trả cọc + phạt cọc".
- Thời gian vẽ: một hình vừa có khối mất khoảng 1,5–3 giây, một dòng chữ 20 ký tự mất khoảng 1 giây. Câu 3 giây vẽ được một hình kèm một nhãn.
- Câu liệt kê (một, hai, ba…) đọc nhịp đều: đánh dấu `"liet_ke": true` để giữa các câu có quãng nghỉ riêng.

## 3. Số liệu và nguồn

- Câu có số hoặc có căn cứ pháp lý thì ghi `fact_refs`, và lập `kich-ban/facts.json` trước khi viết.
- Mỗi mục trong `facts.json` gồm: mã, nội dung, văn bản gốc (luật, điều, khoản) và nguồn tra kèm đường dẫn.
- Luật thay đổi theo năm. Tra lại hiệu lực tại thời điểm làm video, và ghi ngày kiểm vào `kich-ban.md`.
- Chưa chắc một quy định còn hiệu lực thì viết dạng khuyên ("nên ra công chứng"), không khẳng định là bắt buộc. Ghi rõ điều chưa chắc trong `kich-ban.md`.
- Ví dụ tự tính (cọc 100 triệu thì phải trả 200 triệu) phải nói rõ là phép tính minh hoạ.
- Chủ đề pháp lý hay đầu tư thì câu cuối luôn là lời miễn trừ, ví dụ: "Đây là thông tin tham khảo, không phải khuyến nghị đầu tư hay tư vấn pháp lý."

## 4. `kich-ban/script.json`

```json
{
 "tieu_de": "Cầm sổ đỏ vẫn mất cọc: lỗi nằm ở thứ tự các bước",
 "tu_khoa": "CỌC",
 "muc_luc": {"A": "Cầm sổ đỏ vẫn mất cọc", "B": "Lỗi nằm ở thứ tự các bước", "C": "Chỗ 1: Xem sổ qua ảnh chụp"},
 "voice": {"provider": "vieneu-tts", "voice": "Thanh Bình",
           "lexicon": {"2015": "hai nghìn không trăm mười lăm", "200 triệu": "hai trăm triệu", "CỌC": "cọc"}},
 "nhip": {"canh": {"B": 0.25, "K": 0.6}, "cau": {}},
 "sentences": [
  {"id": "s01", "canh": "A", "chuong": 1, "text": "Cầm sổ đỏ trong tay, vẫn có người mất trắng tiền cọc.",
   "tts": "Cầm sổ đỏ trong tay, vẫn có người mất trắng tiền cọc.", "fact_refs": []},
  {"id": "s31", "canh": "I", "chuong": 6, "text": "Một, tra sổ gốc tại văn phòng đăng ký đất đai.",
   "tts": "Một, tra sổ gốc tại văn phòng đăng ký đất đai.", "fact_refs": [], "liet_ke": true}
 ]
}
```

| Trường | Ý nghĩa |
|---|---|
| `id` | `s01`, `s02`, …, theo thứ tự đọc. Mỗi `cue('sNN')` trong `noi-dung.ts` gắn với một mã. |
| `canh` | Ô chứa câu này, trùng tên ô trong `noi-dung.ts`. Các câu cùng ô phải đứng liền nhau. |
| `chuong` | Số chương, dùng để nhóm nội dung khi viết. |
| `text` | Chữ hiển thị và chữ trong phụ đề: số viết bằng chữ số. |
| `tts` | Chữ đưa cho máy đọc. Số, năm, chữ viết tắt, chữ in hoa phải đổi sang cách đọc (theo `lexicon`). |
| `muc_luc` | Tên chương YouTube cho từng ô. `make_srt.py` dùng để viết mốc chương. |
| `nhip.canh` / `nhip.cau` | Số giây nghỉ thêm trước một ô hoặc một câu, khi hình cần nhiều thời gian hơn lời. |
| `nhip.cuoi` | Số giây sau câu cuối (mặc định 3,4). Tăng lên khi câu cuối có hình và không có lời miễn trừ (`ve-hinh.md` mục 2). |
| `liet_ke` | Câu là một mục của danh sách đọc lần lượt. |
| `tu_khoa` | Từ khoá mời bình luận (in hoa trên hình). |

## 5. Bàn giao phần chữ

Viết `kich-ban/kich-ban.md` cho anh đọc, theo mẫu trong `template/kich-ban/kich-ban.md`, gồm:

- tiêu đề, độ dài, giọng đọc, từ khoá;
- bảng phân cảnh: ô, giây, lời đọc, hình vẽ;
- bảng nguồn có ngày kiểm;
- điều chưa chắc;
- chuyển động của từng hình;
- âm thanh;
- các bước dựng lại.

Nếu anh đang chờ duyệt kịch bản, gửi bảng phân cảnh trước khi đọc TTS. Nếu anh đã bảo làm trọn gói, cứ làm tiếp.
