# Giọng đọc: TTS, kiểm, ghép, và giọng tạm

Đọc khi tạo hoặc sửa giọng đọc. Mọi lệnh chạy trong thư mục dự án.

## 1. Cấu hình dịch vụ: `.env.tts`

```
TTS_BASE=<địa chỉ dịch vụ, có /v1>
TTS_KEY=<khoá>
TTS_MODEL=vieneu-tts
TTS_VOICE=Thanh Bình
```

- Đây là dịch vụ TTS riêng của anh, theo chuẩn OpenAI `/audio/speech`. Giọng anh đã chọn là **Thanh Bình**.
- Khoá là thông tin mật của anh:
  - chỉ nằm trong `.env.tts` (đã có trong `.gitignore`) hoặc trong biến môi trường;
  - không ghi vào mã nguồn, không vào ghi nhớ;
  - không in ra màn hình, không nhắc lại trong chat;
  - không gửi kèm video hay skill.
- Thư mục dự án mới chưa có `.env.tts` thì chép từ dự án cũ nếu anh chỉ chỗ. Nếu không có, hỏi anh. Đừng đi tìm khoá ở nơi khác.
- `tools/tts_gen.py` tự đọc `.env.tts` và chuyển khoá cho curl qua một tệp header tạm, xoá ngay khi xong.
- Gọi dịch vụ bằng **curl**. Thư viện `urllib` của Python bị Cloudflare chặn (lỗi 1010).
- Lần gọi đầu sau một lúc nghỉ mất 40–60 giây, vì máy chủ phải khởi động.

## 2. Đọc, nghe lại, sửa

1. Đọc cả kịch bản, mọi câu đều có lời mồi "Vâng." (`--moi`, giải thích ở bước 3). Câu nào đã có tệp thì bỏ
   qua, nên chạy lại được nếu bị đứt giữa chừng:
   ```
   python -I tools/tts_gen.py kich-ban/script.json kich-ban/voice --moi
   ```
2. Nghe lại bằng máy nhận dạng giọng nói (faster-whisper large-v3-turbo, chạy CPU, mô hình có sẵn trong máy):
   ```
   python -I tools/asr_check.py kich-ban/script.json kich-ban/voice
   ```
   - Câu bị đánh dấu `KIỂM` là câu có hai chữ đầu nghe khác kịch bản, hoặc bị thiếu chữ.
   - Dòng `điểm:` chấm từng câu (1,5 là khớp hẳn): hai chữ đầu khớp được 0,5, phần còn lại theo tỷ lệ chữ khớp.
   - Máy nhận dạng hay nghe sai tên riêng. Chữ số ("2024", "200m2", "5%") được đổi thành lời đọc trước khi so.
3. **Lỗi hay gặp: máy TTS nuốt phụ âm đầu câu** (ví dụ "Tiền" nghe thành "iền"). Video mẫu ngang có 8/38 câu bị
   như vậy khi đọc thẳng, video dọc số 03 có 3/12 câu. Vì thế mọi câu đều đọc kèm lời mồi rồi cắt lời mồi đi.
   - `tools/cut_lead.py` chỉ cắt khi bản đọc đúng dạng lời mồi, lặng, câu: lời mồi dài 150–600 ms, bắt đầu trong
     350 ms đầu, sau nó lặng ít nhất 100 ms. Sai dạng thì không cắt, vì cắt nhầm sẽ mất vài chữ đầu câu: một bản
     có lời mồi quá nhỏ từng bị cắt mất "Muốn xây nhà,".
   - Không cắt được thì `tts_gen.py` tự xin bản đọc khác với lời mồi khác ("Được.", "Rồi.", "Xong."), cuối cùng
     đọc không mồi. Mỗi lần gọi dịch vụ là một bản đọc mới, kể cả cùng một câu chữ.
   - Câu còn `KIỂM` thì đọc lại rồi nghe lại:
     ```
     python -I tools/tts_gen.py kich-ban/script.json kich-ban/voice --chi s05,s06 --moi --moi-tu "Được." --lam-lai
     python -I tools/asr_check.py kich-ban/script.json kich-ban/voice --chi s05,s06
     ```
   - Bản đọc lại có thể tệ hơn bản cũ. Chép bản cũ ra trước khi đọc lại, cuối cùng giữ bản có `điểm` cao nhất
     (`lam.py` của dạng dọc tự làm việc này).
   - Máy nghe chỉ lệch MỘT DẤU ở từ ít gặp, mọi bản đọc lại vẫn lệch y nguyên ("vi bằng" ra "vì bằng", số 11 dạng dọc):
     thường là whisper đoán sai, giọng vẫn đúng. Đo cao độ trước khi đổi chữ:
     `python -I -X utf8 tools/do_thanh_dieu.py kich-ban/voice/s02.wav --chu vi,vì,ví`.
     Thanh ngang cao và phẳng, huyền thấp; so với chữ cùng thanh trong câu. Công cụ không đo được nguyên âm.
4. Câu đọc sai chữ thì sửa trường `tts`: viết số thành chữ, tách từ khó, thêm dấu phẩy để ngắt nhịp. Rồi đọc lại câu đó với `--chi sNN --lam-lai`.

## 3. Ghép thành một tệp và lấy mốc thời gian

```
python -I tools/voice_track.py kich-ban/script.json kich-ban/voice kich-ban/voice_track.wav src/data/voice.json
```

- Mỗi câu được cắt sát lời, rồi đặt sau một quãng nghỉ:

  | Vị trí | Nghỉ |
  |---|---|
  | Đầu video | 0,7 s |
  | Trong một ô | 0,30 s |
  | Sau câu hỏi, hoặc sau câu có dấu hai chấm ở đầu | 0,48 s |
  | Giữa các câu liệt kê | 0,36 s |
  | Sang ô mới (camera di chuyển trong quãng này) | 0,95 s + `nhip.canh` |
  | Cuối video (camera lùi ra toàn bảng) | 3,4 s, hoặc `nhip.cuoi` |

- `src/data/voice.json` là đồng hồ của cả video. Nét vẽ, camera, nhạc và phụ đề đều tính theo tệp này.
- Ghép lại xong thì làm lại các bước sau theo thứ tự:
  1. xuất plan;
  2. trộn âm (`am-thanh.md`);
  3. xuất video;
  4. tạo phụ đề.

  Không cần sửa `noi-dung.ts`, vì hình tự dời theo giọng.
- Báo cáo plan có câu `TRỄ` (hình chưa vẽ xong khi câu sau đã đọc) thì tăng quãng nghỉ rồi ghép lại:
  - `"nhip": {"cau": {"s12": 0.3}}` thêm 0,3 s **trước** câu s12, nên hình của câu s11 có thêm thời gian;
  - `"nhip": {"canh": {"D": 0.4}}` thêm 0,4 s trước ô D;
  - `"nhip": {"cuoi": 5.6}` đặt quãng sau câu cuối, khi câu cuối có hình. Dòng `kết:` trong báo cáo ghi số nên dùng.

## 4. Giọng tạm, khi chưa đọc TTS

Dùng để dựng và xem hình, camera, nhạc trước khi có giọng thật, hoặc khi dịch vụ TTS không chạy:

```
python -I tools/voice_draft.py kich-ban/script.json kich-ban/voice_track.wav src/data/voice.json
```

- Công cụ ước thời lượng từng câu theo công thức đo trên giọng Thanh Bình: `giây = 0,37 + 0,1835 × số tiếng + 0,135 × số dấu phẩy và dấu hai chấm`.
  - Đo trên video mẫu: sai số trung bình 0,2 giây, tổng thời lượng lệch 0,02 giây.
  - Giọng đọc trung bình 4,6 tiếng/giây.
- Quãng nghỉ giống hệt bản ghép thật. Tệp tiếng là **im lặng**.
- `make_audio.py` nhận ra giọng im lặng. Khi đó nó đặt nhạc và tiếng động theo mức giọng Thanh Bình đã đo, và hạ nhạc ở chỗ sẽ có lời. Nghe bản trộn nháp sẽ giống bản thật nhưng thiếu lời, nên nhỏ hơn −15 LUFS. Đó là đúng, không phải lỗi.
- Trước khi xuất bản cuối, phải đọc TTS và chạy `voice_track.py`. Báo rõ với anh nếu video đang dùng giọng tạm.
