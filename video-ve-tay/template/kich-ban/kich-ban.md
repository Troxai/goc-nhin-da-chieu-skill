# Cầm sổ đỏ vẫn mất cọc: lỗi nằm ở thứ tự các bước

Video bảng trắng vẽ tay, ngang 16:9, dài 2 phút 20 giây (140,6 s, 4.219 khung hình ở 30 fps).
Giọng đọc: Thanh Bình (vieneu-tts). Từ khoá mời bình luận: **CỌC**.

Camera trôi liền mạch qua 9 khung trên một tấm bảng lớn theo thứ tự A → B → C → D → F → H → I → J → K.
Mỗi lần chuyển khung, tay vẽ một mũi tên cam nối sang khung sau. Cuối video, camera lùi ra cho thấy toàn bộ bảng.
Hình nào vẽ xong cũng chuyển động lặp đến hết video, ví dụ sổ đỏ mở trang, cờ bay, đồng hồ reo (xem mục "Chuyển động sau khi vẽ xong").

Trong mỗi khung, camera bám theo chỗ tay đang vẽ và phóng tới 1,4 lần, để chữ nhỏ đọc rõ trên điện thoại.
Câu cuối của mỗi khung, camera lùi ra cho thấy cả khung rồi mới sang khung sau.
Muốn camera lấy trọn khung như bản trước, đặt `FOLLOW = false` trong `src/plan.ts`.

## Lời đọc theo cảnh

| Cảnh | Giây | Lời đọc | Hình vẽ |
|---|---|---|---|
| A | 0,7–11,2 | **s01** Cầm sổ đỏ trong tay, vẫn có người mất trắng tiền cọc. **s02** Họ không hề cẩu thả: có giấy cọc, có chữ ký, có cả người làm chứng. **s03** Vậy vì sao giấy tờ đủ cả mà tiền vẫn đi mất? | Cuốn sổ đỏ "CÓ SỔ ĐỎ", tiền mọc cánh bay đi, chữ "VẪN MẤT CỌC". Tờ giấy có 3 dấu tick (giấy cọc, chữ ký, người làm chứng). Chữ lớn "VÌ SAO?" |
| B | 12,4–25,1 | **s04** Câu chuyện thường bắt đầu bằng một mức giá tốt và một lời giục cọc ngay trong ngày. **s05** Tiền chuyển đi trước, đến lúc ra công chứng mới lộ ra vấn đề. **s06** Lỗi không nằm ở một tờ giấy, mà nằm ở thứ tự các bước. **s07** Có bốn chỗ người mua hay làm ngược. | Thẻ "GIÁ TỐT", đồng hồ báo thức, "Cọc ngay hôm nay!". Xấp tiền → dấu CÔNG CHỨNG kèm dấu "!". Tờ giấy bị gạch, ba khối bước 1-2-3 với mũi tên quay ngược. Tiêu đề "4 CHỖ HAY LÀM NGƯỢC" |
| C | 26,4–40,3 | **s08** Chỗ thứ nhất: xem sổ đỏ qua ảnh chụp hoặc bản photo. **s09** Một tờ giấy không cho biết mảnh đất đang thế chấp ngân hàng hay đang tranh chấp. **s10** Hãy cùng người bán mang bản gốc đến văn phòng đăng ký đất đai để kiểm tra. **s11** Xem luôn quy hoạch của thửa đất, trước khi đặt bất kỳ đồng cọc nào. | ① Xem sổ qua ảnh chụp: điện thoại và bản photo, ngân hàng "thế chấp?", bong bóng "tranh chấp?". Văn phòng đăng ký đất đai cùng bản gốc. Bản đồ thửa đất và kính lúp "quy hoạch". "Kiểm tra trước khi cọc!" |
| D | 41,6–64,5 | **s12** Thứ hai: tờ giấy cọc viết tay vài dòng cho xong. **s13** Theo Bộ luật Dân sự 2015, bên nhận cọc từ chối bán thì phải trả lại tiền cọc. **s14** Kèm thêm một khoản tương đương, trừ khi hai bên thỏa thuận khác. **s15** Tức là cọc 100 triệu, người bán đổi ý thì phải trả lại 200 triệu. **s16** Vì thế, giấy cọc cần ghi rõ mức phạt, thời hạn và điều kiện trả lại tiền. **s17** Câu hỏi đặt ra là: sổ thật, cọc chặt, đã đủ an toàn chưa? | ② Giấy cọc viết vội: tờ giấy xé, cuốn Bộ luật Dân sự 2015, ghi chú "Điều 328: trả cọc + phạt cọc (trừ khi thỏa thuận khác)". 100 triệu → "bên bán đổi ý" → 200 TRIỆU. Giấy note vàng ghi mức phạt, thời hạn, điều kiện trả tiền. "Sổ thật + cọc chặt = an toàn?" |
| F | 65,7–88,9 | **s18** Ở đây có hai nhóm người hay bị gộp làm một. **s19** Một bên là người đứng tên trên sổ. **s20** Bên kia là những người có quyền quyết định bán căn nhà. **s21** Nhà đất có được trong thời kỳ hôn nhân thường là tài sản chung của vợ chồng. **s22** Theo Luật Hôn nhân và gia đình 2014, bán nhà đất chung cần văn bản thỏa thuận của cả hai vợ chồng. **s23** Thiếu một chữ ký, giao dịch có thể bị yêu cầu tuyên vô hiệu. **s24** Vì thế, chỗ thứ ba là chỉ gặp và ký với một người đứng tên. | ③ Chỉ ký với người đứng tên: "người đứng tên" ≠ "người có quyền bán" (vợ chồng dưới một mái nhà, nhẫn cưới, "tài sản chung"). Văn bản thỏa thuận "Luật HN&GĐ 2014": chồng đã ký, chỗ ký của vợ để trống, dấu "VÔ HIỆU" |
| H | 90,1–105,5 | **s25** Vậy sao không giao hết cho văn phòng công chứng là xong? **s26** Nhưng nhìn từ phía ngược lại, công chứng là lớp bảo vệ cuối, không phải lớp duy nhất. **s27** Công chứng viên kiểm tra giấy tờ, người ký và nội dung hợp đồng tại thời điểm ký. **s28** Còn hiện trạng căn nhà, ai đang ở trong đó, chỉ người mua tự đến xem mới biết. | "Giao hết cho công chứng?": con dấu và hình dấu CÔNG CHỨNG. Tấm khiên "lớp bảo vệ cuối, không phải duy nhất". Ba dấu tick (giấy tờ, người ký, hợp đồng). Căn nhà "Ai đang ở?", "Tự đến xem nhà!" |
| I | 106,7–123,6 | **s29** Và chỗ thứ tư là chuyển hết tiền trước khi ra công chứng. **s30** Thứ tự an toàn vì thế gồm bốn bước. **s31** Một, tra sổ gốc tại văn phòng đăng ký đất đai. **s32** Hai, giấy cọc ghi rõ điều khoản phạt cọc. **s33** Ba, đủ chữ ký của mọi người đồng sở hữu. **s34** Bốn, ký công chứng, thanh toán bằng chuyển khoản đúng tên người bán. | ④ Chuyển tiền trước công chứng: xấp tiền, dấu ✗, dấu công chứng. Bảng kẹp "THỨ TỰ AN TOÀN" với 4 dòng được tick lần lượt theo lời đọc |
| J | 124,8–129,5 | **s35** Chậm vài ngày để kiểm tra vẫn rẻ hơn nhiều năm theo kiện. **s36** Bạn đã từng bị giục cọc gấp bao giờ chưa? | Cái cân: lịch "vài ngày kiểm tra" nhẹ hơn chồng hồ sơ "nhiều năm theo kiện". "Bạn từng bị giục cọc gấp?" |
| K | 131,1–137,2 | **s37** Bình luận chữ CỌC để nhận bảng kiểm bốn bước này. **s38** Đây là thông tin tham khảo, không phải khuyến nghị đầu tư hay tư vấn pháp lý. | Ô bình luận gõ chữ "CỌC" → bảng kiểm "nhận bảng kiểm 4 bước". Dòng miễn trừ hiện ở chân hình đến hết video. Camera lùi ra toàn cảnh |

## Nguồn (kiểm ngày 16/12/2026)

| Mã | Nội dung dùng trong video | Văn bản gốc | Nguồn tra |
|---|---|---|---|
| f-coc | Bên nhận cọc từ chối giao kết hoặc thực hiện hợp đồng thì trả lại tài sản đặt cọc và một khoản tương đương, trừ khi có thỏa thuận khác (s13–s15). Ví dụ "100 triệu → 200 triệu" là phép tính minh hoạ từ điều này. | Bộ luật Dân sự 2015 (91/2015/QH13), Điều 328 khoản 2 | [Tạp chí Tòa án](https://tapchitoaan.vn/bai-viet/nghien-cuu/mot-so-vuong-mac-trong-quy-dinh-dat-coc-o-bo-luat-dan-su-20155860.html), [ACC Group](https://accgroup.vn/dieu-328-bo-luat-dan-su-2015) |
| f-tsc | Tài sản có trong thời kỳ hôn nhân là tài sản chung, trừ tài sản riêng (s21) | Luật Hôn nhân và gia đình 2014 (52/2014/QH13), Điều 33 | [Thư viện nhà đất](https://thuviennhadat.vn/phap-ly-nha-dat/chong-co-duoc-tu-y-ban-dat-la-tai-san-chung-hay-khong-626272.html), văn bản gốc trên cổng Bộ Tư pháp |
| f-vc | Định đoạt bất động sản chung phải có thỏa thuận bằng văn bản của vợ chồng; vi phạm thì bên kia có quyền yêu cầu Tòa tuyên vô hiệu (s22–s23) | Luật HN&GĐ 2014 Điều 35 khoản 2; Nghị định 126/2014/NĐ-CP Điều 13 khoản 2 | [Thư Viện Pháp Luật](https://thuvienphapluat.vn/hoi-dap-phap-luat/chuyen-nhuong-bat-dong-san-sau-khi-ly-hon-292918.html), [Luật Minh Khuê](https://luatminhkhue.vn/nhung-giao-dich-dan-su-phai-co-su-dong-y-cua-ca-hai-vo-chong.aspx), [Hệ thống pháp luật](https://hethongphapluat.com/nghi-dinh-126-2014-nd-cp-huong-dan-thi-hanh-luat-hon-nhan-va-gia-dinh/khoan-2-dieu-13) |

**Về công chứng.** Luật Đất đai 2024 (Điều 27 khoản 3) bắt buộc công chứng hoặc chứng thực hợp đồng chuyển nhượng.
Năm 2026 luật này đang được sửa và chưa xác nhận được bản sửa đổi giữ hay bỏ quy định đó.
Vì vậy kịch bản chỉ **khuyên** ra công chứng và nói công chứng là "lớp bảo vệ cuối". Không câu nào khẳng định công chứng là bắt buộc.
Trước khi đăng, nên tra lại tình trạng luật sửa đổi.

## Chuyển động sau khi vẽ xong

Mỗi hình bắt đầu chuyển động khoảng 0,3 giây sau nét vẽ cuối, rồi lặp đến hết video, kể cả lúc camera lùi ra toàn cảnh.
Chữ đứng yên cho dễ đọc. Chỉ vài chữ nhấn mạnh có nhịp nhẹ.

| Khung | Hình | Chuyển động |
|---|---|---|
| A | Sổ đỏ | Bìa mở ra, lật một trang sang bản đồ thửa đất có dấu đỏ, rồi gập lại |
| A | Hai tờ tiền có cánh | Vỗ cánh, bay lên xuống; vệt gió bay theo |
| A | Ba dấu tick | Nảy lần lượt |
| A | "VÌ SAO?" | Lắc nhẹ |
| B | Thẻ giá | Đung đưa trên sợi dây |
| B | Đồng hồ báo thức | Rung từng hồi |
| B | "Cọc ngay hôm nay!" | Giật nhẹ từng lúc |
| B | Mũi tên, dấu "CÔNG CHỨNG", dấu "!" | Mũi tên đẩy tới, con dấu nhịp, dấu chấm than nảy |
| B | Tờ giấy bị gạch chéo | Dấu X nhịp |
| B | Ba khối 1, 2, 3 | Nhảy lần lượt theo thứ tự; mũi tên đỏ đẩy ngược lại |
| B | Số "4" | Nhịp |
| C, D, F, I | Huy hiệu số của tiêu đề | Nhịp |
| C | Điện thoại | Màn hình chớp sáng như đang chụp ảnh |
| C | Bản photo | Vệt sáng máy quét chạy dọc tờ giấy |
| C | Hai bong bóng tranh cãi | Phồng lên thay phiên |
| C | Văn phòng đăng ký đất đai | Cờ bay |
| C | Sổ "bản gốc" | Bồng bềnh |
| C | Kính lúp | Rà quanh thửa đất |
| D | Giấy cọc viết vội | Phất phơ |
| D | Bộ luật Dân sự | Nhún nhẹ |
| D | Hai cọc tiền phải trả | Nhảy lần lượt; "= 200 TRIỆU" nhịp theo |
| D | Danh sách "Cần ghi rõ" | Dấu tick nảy lần lượt |
| F | Người đứng tên, cặp vợ chồng | Chớp mắt, nghiêng đầu; hai vợ chồng nghiêng về phía nhau |
| F | Dấu ≠ | Gạch đỏ rung |
| F | Nhẫn cưới | Đung đưa, viên kim cương lấp lánh |
| F | Dấu "?" và dấu "VÔ HIỆU" | Nảy, nhịp |
| H | Con dấu | Nhấc lên rồi đóng xuống; dấu "CÔNG CHỨNG" nhịp đúng lúc đóng |
| H | Khiên | Nhịp |
| H | Ngôi nhà | Khói bốc từ ống khói, bóng người trong cửa sổ đi qua đi lại |
| H, I | Dấu tick, dấu X, con dấu | Nảy, nhịp |
| J | Cân | Cán cân lắc lư, bên "nhiều năm theo kiện" vẫn nặng hơn |
| K | Ô bình luận | Con trỏ nhấp nháy, chữ "CỌC" nhịp |
| K | Mũi tên đỏ, bảng kiểm nhỏ | Mũi tên đẩy tới, dấu tick nảy lần lượt |
| Giữa các khung | Mũi tên cam | Đẩy tới theo hướng chỉ |

## Âm thanh

- **Giọng đọc**: 38 câu đọc riêng rồi ghép theo thời điểm. Đã kiểm bằng máy nhận dạng giọng nói: cả 38 câu đọc đúng chữ.
  Có 8 câu đọc lại vì máy TTS nuốt phụ âm đầu.
- **Nhạc nền**: tự tổng hợp, không tải nhạc ngoài nên không vướng bản quyền. Vòng hợp âm Am–F–C–G, 84 nhịp/phút.
  Cảnh A là phần dạo, cảnh H là đoạn nghỉ, nhạc tắt dần ở cuối. Nhạc tự hạ khoảng 6 dB mỗi khi có lời đọc.
- **Tiếng động**:
  - tiếng gió lướt mỗi lần camera chuyển cảnh, thêm một tiếng dài khi lùi ra toàn cảnh;
  - tiếng đóng dấu, tiếng tick và tiếng "sai" khi gạch chéo.
  - Không có tiếng bút: đã bỏ theo góp ý ngày 16/12/2026.
- **Mức âm**: −15 LUFS, đỉnh thật −1,2 dBTP. Nhạc thấp hơn giọng khoảng 15 LU khi có lời.

## Phụ đề và chương YouTube

- `../giao-dich-bds-dat-coc-bam-net.srt` là phụ đề tiếng Việt:
  - 39 đoạn, mỗi đoạn tối đa 2 dòng, mỗi dòng tối đa 50 ký tự;
  - ngắt dòng ở dấu câu hoặc trước từ nối.

  Tải lên YouTube hoặc Facebook dưới dạng phụ đề rời để người xem tự bật hay tắt. Không in cứng vào hình, để khỏi che nét vẽ.
- `kich-ban/chuong-youtube.txt` là mốc chương, dán vào phần mô tả trên YouTube.

## Dựng lại từ đầu

Chạy trong thư mục dự án.
- Nội dung hình nằm trong `src/noi-dung.ts`: các khung, hình vẽ theo từng câu, mũi tên giữa các khung, lời miễn trừ.
- Nhịp vẽ và camera được tính trong `src/plan.ts`.

1. **Giọng đọc**
   - Khoá API nằm trong `.env.tts`. Tệp này không đưa vào git và không gửi kèm video.
   - Đọc từng câu: `python -I tools/tts_gen.py kich-ban/script.json kich-ban/voice`
   - Nghe lại bằng máy nhận dạng giọng nói: `python -I tools/asr_check.py kich-ban/script.json kich-ban/voice`
   - Câu nào bị nuốt phụ âm đầu thì đọc lại có từ mồi "Vâng." (công cụ tự cắt từ này đi):
     ```
     python -I tools/tts_gen.py kich-ban/script.json kich-ban/voice --chi s05,s06 --moi --lam-lai
     ```
   - Ghép các câu thành một tệp. Quãng nghỉ thêm trước một khung hay một câu ghi ở mục `nhip` trong `script.json`:
     ```
     python -I tools/voice_track.py kich-ban/script.json kich-ban/voice kich-ban/voice_track.wav src/data/voice.json
     ```
2. **Chữ vẽ tay**: `python -I tools/make_text.py src/data/textSpec.json src/data/text.json`. Công cụ tự tìm phông Oswald Bold và Caveat Bold theo tên.
3. **Âm thanh**
   - Xuất mốc thời gian:
     ```
     ./node_modules/.bin/esbuild tools/export-plan.ts --bundle --platform=node --format=cjs --outfile=<tmp>/export-plan.cjs
     node <tmp>/export-plan.cjs <tmp>/plan.json
     ```
   - Trộn âm:
     ```
     python -I tools/make_audio.py <tmp>/plan.json src/data/voice.json kich-ban/voice_track.wav public/mix.wav
     ```
4. **Xuất video**: `npx remotion render VideoVeTay ../giao-dich-bds-dat-coc-bam-net.mp4 --crf=18`
   - Nếu lệnh dừng với lỗi `spawn ... ENOENT`: chạy `python -I tools/browser_short.py` một lần rồi xuất lại.
5. **Bản nhẹ để xem trên điện thoại** (dưới 30 MB), chạy ở thư mục cha của dự án:
   ```
   ffmpeg -y -i giao-dich-bds-dat-coc-bam-net.mp4 -c:v libx264 -preset slow -b:v 1450k -pass 1 -pix_fmt yuv420p -an -f null -
   ffmpeg -y -i giao-dich-bds-dat-coc-bam-net.mp4 -c:v libx264 -preset slow -b:v 1450k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart giao-dich-bds-dat-coc-bam-net-nhe.mp4
   ```
6. **Phụ đề và chương**:
   ```
   python -I tools/make_srt.py kich-ban/script.json src/data/voice.json ../giao-dich-bds-dat-coc-bam-net.srt kich-ban/chuong-youtube.txt
   ```
7. **Kiểm thành phẩm**
   - Kiểm video gốc: `python -I tools/check_video.py <video> public/mix.wav <thư mục ảnh> --plan <tmp>/plan.json`
   - So bản nhẹ với bản gốc: `python -I tools/compare_light.py <gốc> <nhẹ> <ảnh.png> --khung 1962,3920`
