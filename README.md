# QuietSky 360 — thư mục Lam

Web demo tiếng ồn quanh sân bay Long Thành. **Frontend là `quietsky-360`, backend là `LamVc`, thuật toán là `QuietSky-Truc`.** Frontend dùng thẳng mã của hai thư mục kia, nên chỉ cần chạy một server.

| Mục | Vai trò |
|---|---|
| `quietsky-360/` | Frontend: trang, bản đồ, biểu đồ, form, và cổng vào API `/api/...` |
| `LamVc/` | Backend: API, xác thực, truy cập Supabase, thời tiết, SQL |
| `QuietSky-Truc/` | Thuật toán và dữ liệu mô phỏng của Trúc, trong `src/lib/quietsky/` |
| `package.json` | Để chạy các lệnh `npm` ngay tại thư mục này |
| `SaoLuu/` | Các bản sao lưu dạng zip; web không dùng |

`quietsky-360` cần `LamVc` và `QuietSky-Truc` nằm cạnh nó khi build và chạy. Hai đường nối `@backend/*` và `@quietsky/*` khai báo trong `quietsky-360/tsconfig.json`. Sửa backend trong `LamVc/src/`, sửa thuật toán trong `QuietSky-Truc/src/lib/quietsky/`; hai thư mục `quietsky-360/backend/` và `quietsky-360/core/` là bản cũ, web không dùng nữa.

## Chạy web

Cần Node.js 22 trở lên. Mở PowerShell tại `D:\DN\Lam`:

```powershell
npm install
npm run dev
```

Mở <http://localhost:3211>. Nhấn `Ctrl+C` để dừng. `npm install` ở đây tự cài gói cho cả ba thư mục.

Để chạy bản production:

```powershell
npm run build
npm start
```

`npm run dev` và `npm start` dùng chung cổng 3211, nên dừng lệnh này trước khi chạy lệnh kia.

## Cấu hình Supabase

Không có Supabase vẫn xem được bản đồ, theo dõi, lịch bay và giải pháp. Đăng ký, đăng nhập, phản ánh và lưu hồ sơ nhà thì cần; khi thiếu cấu hình, web báo lỗi chứ không giả thành công.

1. Nếu **chưa có** `quietsky-360/.env.local`, tạo file từ mẫu. Lệnh này không ghi đè file đã có:

   ```powershell
   if (-not (Test-Path quietsky-360/.env.local)) { Copy-Item quietsky-360/.env.example quietsky-360/.env.local }
   ```

2. Điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Không đưa secret key hoặc `service_role` key vào web. Nếu dùng `npm start`, chạy lại `npm run build` sau khi đổi.
3. Trên project Supabase mới, chạy lần lượt `LamVc/supabase/migrations/001_quietsky.sql` rồi `LamVc/supabase/migrations/002_demo_stations.sql`. Project đã có 001 thì chỉ chạy 002.
4. Trong phần Auth của Supabase, thêm `http://localhost:3211/dang-nhap` vào Redirect URLs.
5. Kiểm tra phân quyền bằng `LamVc/supabase/tests/rls.sql`, chỉ trên project test.

## Các phần đã nối

- **Giải pháp:** dữ liệu nhập → thuật toán của Trúc (`simulateHome`, `optimizeBudget`, `verifyImprovement`) → kết quả trên trang. Có phân biệt số mô phỏng và số nhập tay.
- **Tài khoản:** Supabase Auth, có xác nhận email.
- **Hồ sơ nhà và phản ánh:** `/api/homes`, `/api/reflections`, `/api/reflections/summary`. Database giới hạn 5 phản ánh/ngày. Tổng hợp chỉ hiện khu có phản ánh đã duyệt từ ít nhất 3 người.
- **Trạm, lịch bay, thống kê:** dữ liệu mô phỏng của Trúc, 4 trạm `ST-LT`, ngày mẫu 31/12/2026. Đây không phải số đo thật.
- **Thời tiết:** Open-Meteo qua API của Hoàng. Khi lỗi, web báo chưa có dữ liệu.

## Kiểm tra

```powershell
npm run typecheck
npm test
npm run lint
npm run build
```

Ngày 02/01/2027: 89/89 bài test đạt (33 bài ở `quietsky-360`, 12 bài ở `LamVc`, 44 bài ở `QuietSky-Truc`); kiểm tra kiểu, lint và build đạt; 7 trang mở được ở chiều rộng 375 và 1440px, không tràn ngang hoặc lỗi JavaScript.

## Chưa kiểm chứng

- Đăng ký, xác nhận email, gửi phản ánh và lưu hồ sơ với Supabase thật; mới thử với máy chủ giả lập.
- Phân quyền RLS giữa hai tài khoản thật.
- Triển khai lên mạng.
