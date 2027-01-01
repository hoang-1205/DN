# Sơ đồ dự án QuietSky 360

`quietsky-360` là web Next.js có đủ giao diện, API và thuật toán trong một thư mục. Xem [README.md](README.md) để chạy và cấu hình Supabase.

| Thành phần | Vị trí | Vai trò |
|---|---|---|
| Frontend | `app/`, `components/`, `styles/`, `public/` | Bảy trang, bản đồ, biểu đồ, form và tài sản hiển thị |
| Dữ liệu giao diện | `data/`, `lib/`, `types/` | Chuyển đổi mô hình, trạng thái, gọi API và nguồn mô phỏng |
| Thuật toán của Trúc | `core/quietsky/` | QuietTwin, QuietBudget, QuietVerify, thống kê tiếng ồn và lịch bay |
| Backend của Hoàng | `backend/core/`, `backend/shared/`, `backend/lib/` | API, xác thực Supabase, kiểm tra dữ liệu và adapter thuật toán |
| Route API | `app/api/[...path]/route.ts` | Đưa request Next.js vào backend chung |
| Database | `supabase/migrations/`, `supabase/tests/` | Schema, quyền RLS và seed trạm mô phỏng |
| Kiểm thử | `tests/` | Tích hợp route, dữ liệu và các luồng tính toán |

Alias `@quietsky/*` và `@backend/*` trong `tsconfig.json` trỏ vào mã nguồn bên trong dự án. Khi deploy chọn `quietsky-360` làm Root Directory.
