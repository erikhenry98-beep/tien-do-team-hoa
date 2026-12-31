# Tiến độ Team Hoa

Trang theo dõi công việc và báo cáo của Team Hoa, đồng bộ theo thời gian thực: https://erikhenry98-beep.github.io/tien-do-team-hoa/

- Ai có link cũng xem và sửa được.
- Dữ liệu nằm ở nhánh `/tiendo` (`tasks` là công việc, `photos` là ảnh đã thu nhỏ, mỗi điện thoại giữ lại ảnh đã tải nên mỗi ảnh chỉ tải một lần) của Firebase Realtime Database, địa chỉ là `DB` trong `index.html`.
- Muốn đổi tên người, công đoạn hoặc nhóm: sửa `TEAM`, `STEPS`, `GROUP`, `KINDS`, `BATCHES` trong `index.html`.
- Thông báo đẩy: `bao.js` (dùng chung), `sw.js` (chạy nền trên điện thoại) và `may-gui/` (máy gửi, chạy trên Cloudflare Workers gói miễn phí). Giờ nhắc nằm ở `crons` trong `wrangler.jsonc`, tính theo giờ UTC. Địa chỉ máy gửi ở nhánh `/tiendo/maygui`.

## Giao diện theo mùa

`mua.js` tự đổi theo giờ Việt Nam: Noel đến hết 27/12/2026, Tết đến hết 19/02/2027, từ 20/02/2027 trở lại bình thường. `bay.js` (Noel) và `dinh.js` cùng `dinh-may.js` (Tết, chạy trong Web Worker, kèm hình khối `de.bin.gz`) là hoạt ảnh 3D 3 giây khi vào trang (WebGL, tự viết). Công cụ nặn con dê nằm trong `cong-cu/`. Xem trước bằng `?mua=noel`, `?mua=tet`, `?mua=thuong`.

Xem phim Tết chạy bao nhiêu hình mỗi giây trên một máy: mở trang với `?mua=tet&do`. Phim có 5 mức nét, tự chọn mức cao nhất còn kịp nhịp màn hình (60, 90 hay 120 Hz).

Bấm vào các số liệu ở đầu trang để xem bảng chi tiết (`INFO` trong `index.html`). Giờ truyền In từng size lưu ở `lots/<lô>/at/<size>` = `{t, by}`; dữ liệu cũ chưa có thì suy từ nhật ký.

Cách đếm file: size đã chọn chỉ tính là đang làm khi mã ở trạng thái Đang làm hoặc Đang vướng; mã Chưa làm, hoặc Xong mà chưa truyền In, thì size đó nằm trong phần còn lại. Một size có nhiều file thì thêm chữ cái (`100#A`, `100#B`), mỗi chữ là một file.

Một mã có thể có nhiều phân loại: `kind` là một chuỗi, cách nhau bằng dấu phẩy (`RS, EVA`). Thêm mã trùng tên thì phân loại mới được cộng vào mã đã có.

Mã có từ 2 phân loại: `who/<phân loại>` ghi ai làm loại nào (`owner` vẫn là tất cả mọi người của mã), và mỗi size ghi thêm phân loại ở đầu (`RS 220#`, `EVA 220#` là 2 file). Size không có phân loại ở đầu là size chưa chia.

Ghi chú: mỗi lần lưu là một mục mới trong `log` (trường `n`), không đè ghi chú cũ. Ghi chú đã xác nhận có `ok: {t, by}` và hiện tick xanh. Danh sách hiện tối đa 3 ghi chú, chưa ok đứng trước.

Lấy chữ từ ảnh: hàm `reader` trong `index.html` dùng chung cho Tên việc (`DocChu.read`, tìm dòng tô sáng) và Ghi chú (`DocChu.text`, đọc cả đoạn). Cả hai thử `picked` trước: nếu trong ảnh có một hay nhiều dòng file đang chọn (có đuôi file hoặc cột ngày) thì lấy tên từng file; Ghi chú kèm thêm ngày giờ, Tên việc thì không. Ảnh được đọc ngay trên máy, không gửi và không lưu.

Sắp xếp ưu tiên: nhấn giữ (hoặc chạm) nút hai gạch mở khung `#xep` liệt kê gọn mọi mã chưa xong, kéo trong khung, thả tay là ghi `rank`. Khung không theo bộ lọc đang bật.

Tiến độ %: trang tự tính (`pctOf`), không kéo tay. Mỗi file: chưa bắt đầu 0%, Chỉnh lý 3D hoặc chưa chọn công đoạn 40%, Đang dán hoa 70%, đã truyền In 100%; mã là trung bình các file, chỉ mã Xong mới 100%. Số `progress` lưu trong dữ liệu chỉ để tham khảo, trang luôn tính lại.

Xác nhận đã truyền In: mọi chỗ bấm "Đã truyền In" đi qua `needProof`, phải có ảnh chụp mà `DocChu.sent` đọc thấy thư mục đang mở nằm trong ổ 3D-PRINTER (trước hết là dòng 3D-PRINTER đang tô sáng ở cột trái, không thấy thì xem thanh đường dẫn) thì nút Xác nhận mới bấm được. Trong hộp cập nhật, chạm size chỉ để chọn (`L[lô].ch`, không ghi vào dữ liệu); bấm Đã truyền In mới mở bước ảnh, một ảnh cho mọi size đang chọn của lô đó. Lô còn từ 2 file mà chưa chọn gì thì trang nhắc chọn trước; bấm Lưu khi còn size đang chọn thì trang hỏi lại. Ảnh lưu trong `photos/<mã>/<ảnh>` kèm `x` (tên file) và `z` (lô|size), còn `pics/<ảnh>` của mã chỉ đánh dấu là có ảnh (ảnh cũ có thể ghi tên lô). Ảnh đạt nhờ cột trái được `essence` trong `doc-chu.js` cắt còn thanh đường dẫn, danh sách file và dòng 3D-PRINTER (không chắc thì giữ cả ảnh; chạm ảnh để đổi). Kiểm tra chạy trên điện thoại, không phải ở máy chủ.

Đối chiếu ảnh mới với ảnh cũ: mã đã có ảnh xác nhận trong ngày thì ảnh vừa chụp được so với từng ảnh của ngày đó (`doiChieu` trong `index.html`, phần tính ở `doi-chieu.js`, chạy trong luồng riêng). Cùng thư mục và ảnh mới còn đủ mọi file của ảnh cũ thì ảnh mới thay ảnh cũ, nhận luôn các size của nó (`z`), ảnh cũ bị xóa khi bấm Lưu. Khác thư mục, thiếu file, file đã đổi hoặc không so được rõ thì giữ cả hai; người dùng vẫn tự chọn thay được. `doi-chieu.js` không đọc chữ: nó tìm thanh đường dẫn, tiêu đề cột và các dòng file, duỗi thẳng từng dòng, so thanh đường dẫn của hai ảnh, rồi tìm từng dòng cũ trong ảnh mới (mỗi dòng mới chỉ nhận một dòng cũ). Mức chấp nhận nằm ở `NG`, `NT`, `NS`. Hai thư mục chỉ khác nhau một chữ số trong tên và có danh sách file giống hệt nhau thì có thể bị nhận nhầm là một. Mã đang giữ nhiều ảnh thì `donAnh()` so chúng với nhau khi mở mã và đề nghị bỏ các ảnh cũ nằm gọn trong ảnh mới hơn; không tự xóa. Ảnh đã lưu không bao giờ sửa tại chỗ (điện thoại giữ bản đã tải), cần đổi thì ghi thành ảnh mới.

Ảnh theo ngày: ngày tính theo giờ Việt Nam, đổi lúc 0h, lấy theo lúc chụp hoặc chọn ảnh (`t`), không theo lúc bấm Lưu (`ngay`, `homNay`, `anhNgay`). Việc thay ảnh và nút "Chỉ giữ ảnh mới nhất" chỉ đụng tới ảnh của hôm nay. Ảnh của ngày cũ không bao giờ bị thay; chỉ bỏ được bằng tay khi không file nào của nó còn dấu Đã truyền In (`canGiu`). Mã có ảnh của từ hai ngày trở lên thì `paintPics` vẽ mọi ảnh của mã, cả ảnh thường, thành một chồng (`.ch`), chữ trên chồng là tổng số file đã xác nhận của mọi ngày. Chạm vào chồng thì `moChong` mở khung `#chong`, mỗi ngày một nhóm, ngày mới nhất ở trên, và `bung` cho từng ảnh bay từ chồng ra chỗ của nó (chỉ dùng transform và opacity; máy tắt hiệu ứng chuyển động thì hiện ngay).

Khóa file đã truyền In: mọi thao tác trong hộp chạy qua `khoa()`; thao tác nào làm mất dấu đã truyền In, hoặc làm một lô đã truyền đủ bị thiếu, thì được trả lại và hỏi trước (`#mo`). Mở lại mã đã truyền In từ danh sách và xóa mã có file đã truyền cũng hỏi. Khóa chỉ để tránh chạm nhầm, không phải phân quyền.

Ghi âm cho ghi chú: `ghi-am.js` dùng bộ nhận giọng nói của trình duyệt (`vi-VN`; Chrome gửi tiếng nói tới Google để đổi thành chữ, trang không lưu âm thanh). `GhiAm.fix` sửa size, #, RS, EVA và tên mã đang có trên trang. Trình duyệt không hỗ trợ (ví dụ Firefox) thì ẩn nút. Đổi `ghi-am.js` thì tăng `?v=` trong index.html.

Nền sáng và nền tối: trong `light-dark(sáng,tối)`, vế tối là giao diện đã được duyệt, không đổi khi chưa được yêu cầu. Nền sáng phải nhìn giống nền tối và đọc rõ: mọi chữ ở nền sáng đạt tương phản từ 4,5, kể cả khi máy tắt hiệu ứng làm mờ. Mùa Tết có nền đầu trang màu đỏ và chữ vàng, nên khung số liệu ở nền sáng dùng kính đỏ sẫm giống nền tối. Máy cũ chưa hiểu `light-dark()` thì đoạn mã nhỏ ở cuối `<head>` tự thay bằng màu sáng hoặc tối, nên trong `light-dark()` chỉ ghi mã màu dạng `#`. Popup dạng lưới phải có `align-content:start`, nếu không Safari kéo cao hết màn hình.
