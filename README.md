# Tiến độ Team Hoa

Trang theo dõi công việc và báo cáo của Team Hoa, đồng bộ theo thời gian thực: https://erikhenry98-beep.github.io/tien-do-team-hoa/

- Ai có link cũng xem và sửa được.
- Dữ liệu nằm ở nhánh `/tiendo` (`tasks` là công việc, `photos` là ảnh đã thu nhỏ) của Firebase Realtime Database, địa chỉ là `DB` trong `index.html`.
- Muốn đổi tên người, công đoạn hoặc nhóm: sửa `TEAM`, `STEPS`, `GROUP`, `KINDS`, `BATCHES` trong `index.html`.
- Thông báo đẩy: `bao.js` (dùng chung), `sw.js` (chạy nền trên điện thoại) và `may-gui/` (máy gửi, chạy trên Cloudflare Workers gói miễn phí). Giờ nhắc nằm ở `crons` trong `may-gui/wrangler.jsonc`, tính theo giờ UTC. Địa chỉ máy gửi ở nhánh `/tiendo/maygui`.
