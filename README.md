# Tiến độ Team Hoa

Trang theo dõi công việc và báo cáo của Team Hoa, đồng bộ theo thời gian thực: https://erikhenry98-beep.github.io/tien-do-team-hoa/

- Ai có link cũng xem và sửa được.
- Dữ liệu nằm ở nhánh `/tiendo` (`tasks` là công việc, `photos` là ảnh đã thu nhỏ) của Firebase Realtime Database, địa chỉ là `DB` trong `index.html`.
- Muốn đổi tên người, công đoạn hoặc nhóm: sửa `TEAM`, `STEPS`, `GROUP`, `KINDS`, `BATCHES` trong `index.html`.
- Thông báo đẩy: `bao.js` (dùng chung) và `sw.js` (chạy nền), chuyển qua dịch vụ miễn phí ntfy.sh. Giờ nhắc nằm ở `HOURS` trong `bao.js`; chỗ hẹn giờ ở nhánh `/tiendo/nhac`.
