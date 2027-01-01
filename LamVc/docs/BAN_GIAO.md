# Bàn giao phần Hoàng — 30/12/2026

> **Cập nhật 01/01/2027:** `D:\DN\Lam\LamVc` đã ghép giao diện của Như, thuật toán của Trúc và backend của Hoàng, lấy từ `quietsky-360`. Những đoạn bên dưới ghi "chờ ghép", "3 khu mẫu" hoặc nhắc `Workspace.tsx`, `supabase-browser.ts` là trạng thái ngày 30/12/2026.
>
> - Giao diện: `src/app/`, `src/components/`, `src/styles/`; thuật toán và dữ liệu mô phỏng: `src/core/quietsky/`; cầu nối: `src/lib/quietsky-adapter.ts`, `src/lib/cach-am.ts`; API: `src/core/api.mjs`.
> - Chạy từ `D:\DN\Lam`: `npm --prefix LamVc run build`, rồi `npm --prefix LamVc run start -- --port 3211`.
> - `scripts/preview.mjs` vẫn là bản xem thử cũ, không có giao diện mới.
> - Bản trước khi ghép nằm trong `sao-luu-truoc-khi-noi.zip`.

Đã viết mã và tài liệu trong `D:\DN\LamVc`. Đây là phần backend và bộ khung tích hợp, **chưa phải website cả nhóm đã hoàn thành hoặc đã triển khai online**.

## Đối chiếu 11 đầu việc (PDF trang 13)

| # | Phần được giao | Kết quả hiện tại | Còn phụ thuộc |
|---|---|---|---|
| 1 | Supabase: bảng, RLS | Đã có migration, bảng profiles/homes/reflections và bảng liên quan; chính sách owner; test SQL | Chưa có project Supabase để áp dụng và chạy test thật |
| 2 | Đăng ký/nhập/xuất, lỗi, tài khoản demo | Đã viết form Next.js và SDK Supabase, API xác minh token | Chưa kiểm thử Auth thật; tài khoản demo chưa tạo |
| 3 | Ghép nhóm và Vercel | Khung 7 trang, route API, cấu hình Vercel, workflow CI | Chưa có code Như/Trúc, chưa truy cập được repo do DNS, chưa deploy |
| 4 | Phản ánh, xem lại, tổng hợp | API + UI + SQL; snapshot trạm đại diện khu; tổng hợp chỉ sau duyệt | Chưa test DB thật; chưa kèm weather snapshot; chưa phân trang ngoài 50 bản mới |
| 5 | Open-Meteo và cảnh báo | Adapter, cache, timeout, kiểm tra dữ liệu, cảnh báo mưa/gió, test mock đạt | Chưa xác nhận kết nối Open-Meteo thật trong môi trường này |
| 6 | Bộ ba Giải pháp, source, đo trước/sau | Contracts TypeScript, adapter luồng, mẫu hồ sơ, source/method/timestamp | Chờ Trúc/Như xác nhận và bàn giao; chưa lưu kết quả Verify |
| 7 | Form khảo sát 30–50 người | Form HTML offline, nội dung form, CSV trống, script tổng hợp + test | Chưa phát khảo sát hoặc có người tham gia |
| 8 | Quay/dựng video dự phòng | Kịch bản 50 giây và script ghi video silent bằng Playwright | Chưa có video thực tế: browser automation không khởi động được; cần chạy lại trên máy phù hợp |
| 9 | GitHub, mời Như/Trúc | Ghi đúng repo đã cung cấp, hướng dẫn nhánh/PR, workflow CI | Chưa clone/push, chưa biết username và chưa gửi lời mời |
| 10 | Giới hạn 5 phản ánh/ngày | Trigger quota nguyên tử, ngày Việt Nam, map lỗi 429; test API đạt | Chưa kiểm chứng concurrency trên PostgreSQL thật |
| 11 | Trả lời Facebook, ghi góp ý | Mẫu trả lời và bảng CSV ghi góp ý | Chưa có bài/bình luận thực tế, chưa gửi thông điệp nào |

## Bằng chứng kiểm thử đã chạy

- `node --test tests/*.test.mjs`: **12/12 ca đạt**, không có ca bỏ qua. Kiểm tra validator, quyền API khi thiếu/hết token, owner do server xác thực, lỗi 429, body quá lớn, thời tiết lỗi/mưa/gió bằng mock, dữ liệu trạm offline, HTTP 7 trang, CSV khảo sát.
- HTTP server preview khởi động được trên `127.0.0.1:3000`; các đường dẫn trả HTML, API mẫu trả JSON. Đây là kiểm thử HTTP, chưa phải xác nhận hiển thị bằng trình duyệt.
- Tổng hợp CSV trống trả 0 người và mean/percent null; không tạo phản hồi giả.
- Không có test thuật toán QuietTwin/QuietBudget vì chưa nhận mã của Trúc.

## Những kiểm tra chưa chạy được

- `npm view`/cài gói: lỗi `ENOTFOUND registry.npmjs.org`. Chưa có dependency/lockfile, chưa chạy được `tsc` hoặc `next build`; không cam kết mã Next đã build thành công.
- `git ls-remote https://github.com/hoang-1205/DN.git`: lỗi không phân giải được github.com. Kênh đọc web cũng không mở được repo. Chưa biết repo có những file/nhánh gì.
- Playwright thử mở Edge headless: trình duyệt đóng khi khởi động trong sandbox. Trình duyệt tích hợp thử mở localhost: timeout. Vì vậy chưa xác minh giao diện desktop/mobile và chưa ghi video. Script kiểm thử giao diện có sẵn, chưa được tính là đạt.
- Chưa có thông tin project Supabase/Vercel; test SQL RLS, gửi song song, email confirmation và liên kết online chưa thực hiện.

## Thứ tự tiếp tục

1. Có mạng npm/GitHub: đọc repo thật, ghép trên nhánh hoang; không ghi đè main hay code thành viên khác. Nếu giữ trong LamVc, chỉnh workflow về root repo và `working-directory: LamVc`.
2. Cài gói, chạy typecheck/build, commit lockfile. Áp dụng SQL trên project test mới; chạy RLS test và hai tài khoản A/B.
3. Nhận code Như/Trúc, ghép contracts/dataset thống nhất. Màn hình và snapshot trạm hiện có hai fixture riêng, cần đồng bộ khi nhận dữ liệu thật của nhóm.
4. Test end-to-end và responsive, deploy Vercel, cấu hình URL email, xác minh link public.
5. Chạy `node scripts/record-demo.cjs` sau khi có Playwright/browser, xem lại video trước khi dùng. Phát khảo sát bản hoàn chỉnh, tổng hợp phản hồi thật.

## Ghi nhận dùng AI

AI hỗ trợ đọc kế hoạch, soạn mã backend/SQL/UI khung, hợp đồng dữ liệu, kiểm thử và tài liệu. Nhóm cần rà soát, xác nhận công thức do Trúc bàn giao, kiểm thử dịch vụ thật và khai phạm vi hỗ trợ theo thể lệ. Không ghi AI đã hoàn thành đo thực nghiệm, khảo sát người dân, triển khai dịch vụ hoặc kiểm thử chưa thực hiện.
