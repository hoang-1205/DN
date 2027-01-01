# Sơ đồ dự án QuietSky 360

`quietsky-360` là frontend chính; backend nằm ở `../LamVc`, thuật toán nằm ở `../QuietSky-Truc`. Xem [README.md](README.md) để chạy và cấu hình Supabase.

| Thành phần | Vị trí | Vai trò |
|---|---|---|
| Frontend | `app/`, `components/`, `styles/`, `public/` | Bảy trang, bản đồ, biểu đồ, form và tài sản hiển thị |
| Dữ liệu giao diện | `data/`, `lib/`, `types/` | Chuyển đổi mô hình, trạng thái, gọi API và nguồn mô phỏng |
| Thuật toán của Trúc | `../QuietSky-Truc/src/lib/quietsky/` | QuietTwin, QuietBudget, QuietVerify, thống kê tiếng ồn và lịch bay |
| Backend của Hoàng | `../LamVc/src/core/`, `../LamVc/src/shared/`, `../LamVc/src/lib/` | API, xác thực Supabase, kiểm tra dữ liệu và adapter thuật toán |
| Route API | `app/api/[...path]/route.ts` | Đưa request Next.js vào backend chung |
| Database | `supabase/migrations/`, `supabase/tests/` | Schema, quyền RLS và seed trạm mô phỏng |
| Kiểm thử | `tests/` | Tích hợp route, dữ liệu và các luồng tính toán |

Trong `tsconfig.json`, `@quietsky/*` trỏ vào `../QuietSky-Truc/src/lib/quietsky` và `@backend/*` trỏ vào `../LamVc/src`. Khi deploy chọn `quietsky-360` làm Root Directory và bật tùy chọn dùng file ngoài Root Directory, vì cần `LamVc` và `QuietSky-Truc`. Hai thư mục `backend/` và `core/` ở đây là bản cũ, web không dùng.
