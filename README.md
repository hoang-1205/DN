# QuietSky 360 — develop tích hợp

Nhánh này gộp lịch sử `main`, `hoang`, `truc`, `nhu`. Ứng dụng chạy chính là **quietsky-360** (giao diện Như), gọi backend **LamVc** (Hoàng) và core **sangtaodongnai** (Trúc) trực tiếp từ source. Không cần chạy ba server, không đổi mã nhánh nguồn.

## Chạy

Yêu cầu Node.js 22+. Từ gốc repository:

```powershell
npm run install:all
Copy-Item quietsky-360/.env.example quietsky-360/.env.local
# Điền URL và publishable key Supabase nếu dùng tài khoản/lưu dữ liệu.
npm run dev
```

Mở http://localhost:3000. Không cấu hình Supabase vẫn xem bản đồ, theo dõi, lịch bay và giải pháp mô phỏng. Đăng nhập/lưu/phản ánh trả lỗi rõ ràng, không giả thành công. Không có tài khoản demo bỏ qua mật khẩu.

## Cấu hình dữ liệu thật

Trên Supabase project mới, chạy lần lượt:

1. `LamVc/supabase/migrations/001_quietsky.sql` — bảng, RLS, quota và Auth trigger.
2. `LamVc/supabase/migrations/002_integrated_demo.sql` — 4 trạm ST-LT, khu vực và snapshot thống nhất theo core. Project đã có 001 chỉ áp dụng 002.
3. Cấu hình URL chuyển hướng email tới `/dang-nhap` của ứng dụng; kiểm tra RLS bằng `LamVc/supabase/tests/rls.sql` trên project test.

Không đưa secret/service-role key vào frontend. SQL chưa được áp dụng vào dịch vụ thật trong lần tích hợp này vì chưa có project/kết nối được cung cấp. API kiểm tra danh tính bằng Supabase Auth, ghi DB bằng JWT người dùng, DB giữ quota 5 phản ánh/ngày. Tổng hợp chỉ hiện dữ liệu đã duyệt và đủ 3 người gửi.

## Các phần đã nối

- Giải pháp: input Như → hợp đồng Hoàng → `simulateHome`/`optimizeBudget`/`verifyImprovement` Trúc → kết quả hiển thị của Như. Giữ phân biệt mô phỏng/nhập tay, tính theo cùng hồ sơ/ngân sách.
- Auth: Supabase SDK, xác nhận email, không lưu tài khoản giả trong sessionStorage.
- Hồ sơ và phản ánh: API `/api/homes`, `/api/reflections`, `/api/reflections/summary`; trạng thái lỗi/tải/rỗng rõ ràng, không tự thêm số tổng hợp giả.
- Trạm/lịch bay/thống kê: dùng source Trúc, cùng mã ST-LT và ngày demo 31/12/2026. Không biến Long An thành Long Phước. Ngày và thời điểm mẫu được giữ nguyên, không có số đo trực tiếp giả chạy ngẫu nhiên.
- Thời tiết: UI → API Hoàng → Open-Meteo; lỗi không thay bằng thời tiết giả.
- Service worker không cache API hoặc trang có dữ liệu riêng tư.

## Kiểm tra

```powershell
npm test
npm run typecheck
npm run lint
npm run build
$env:QUIETSKY_CORE_DIR=(Resolve-Path sangtaodongnai).Path
npm --prefix LamVc run test:integration
```

Kiểm tra trình duyệt (cài gói LamVc trước): chạy `npm start`, rồi trong `quietsky-360`:

```powershell
$env:BROWSER_BASE_URL='http://127.0.0.1:3000'
$env:CHROME_PATH='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
$env:BROWSER_OUTPUT='D:/DN/artifacts/develop'
node scripts/check-browser.mjs
```

Script dùng profile tạm, kiểm tra 7 trang ở 375/768/1440px, luồng Giải pháp và lỗi đăng nhập khi thiếu cấu hình. Ca đăng nhập thiếu cấu hình dành cho bản build không có Supabase env.

## Bàn giao

- Kiểm thử: 9 ca frontend/tích hợp, 13 backend, 5 adapter với core thật, 37 core; typecheck/lint/build đạt.
- Đã kiểm tra 7 trang tại 375/768/1440px; không lỗi JavaScript hoặc tràn ngang, luồng giải pháp hoạt động.
- Chưa kiểm thử Auth/email/RLS trên Supabase thật; chưa deploy. Không coi mock API là bằng chứng DB production đã chạy.
- CI trong `.github/workflows/quality.yml` kiểm tra từng phần và ứng dụng tích hợp từ cùng commit.
- Nếu triển khai ứng dụng từ thư mục `quietsky-360`, môi trường build phải có cả hai thư mục sibling `LamVc` và `sangtaodongnai`. Next config đã đặt root/tracing lên gốc repo.
