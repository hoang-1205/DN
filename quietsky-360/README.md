# QuietSky 360

Web demo tiếng ồn quanh sân bay Long Thành. Số đo, lịch bay, bốn trạm và thiết bị QuietBox đều là dữ liệu mô phỏng, không phải quan trắc thực tế.

## Cấu trúc tích hợp

Đây là frontend chính. Giao diện trong `app/`, `components/`, `styles/`. Backend lấy từ `../LamVc/src/` qua `@backend/*`, thuật toán của Trúc lấy từ `../QuietSky-Truc/src/lib/quietsky/` qua `@quietsky/*` (khai báo trong `tsconfig.json`), nên khi build và triển khai phải có cả hai thư mục. Hai thư mục `backend/` và `core/` ở đây là bản cũ, web không dùng.

## Chạy và kiểm tra

Cần Node.js 22 trở lên. Từ thư mục `quietsky-360`:

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

Mở `http://localhost:3000`. Khi phát triển dùng `npm run dev`. Trang chủ, theo dõi, lịch bay và giải pháp chạy với dữ liệu mô phỏng cố định. API công khai gồm `/api/health`, `/api/areas`, `/api/stations` và `/api/weather` (weather cần mạng tới Open-Meteo).

## Bật đăng nhập và lưu dữ liệu

Tạo một Supabase project; chạy lần lượt `supabase/migrations/001_quietsky.sql` và `supabase/migrations/002_demo_stations.sql` trên project mới. Sao chép `.env.example` sang `.env.local` rồi điền URL và publishable key của project. Trên host, cấu hình các biến môi trường tương ứng. Đặt URL xác nhận email trong Supabase Auth theo domain triển khai. Không đưa service role key hoặc mật khẩu vào frontend hay GitHub.

Đăng ký, đăng nhập, hồ sơ nhà, phản ánh và thống kê phản ánh chỉ hoạt động thật sau khi Supabase đã cấu hình và migration chạy thành công. API `/api/health` chỉ xác nhận biến môi trường tồn tại; `databaseChecked: false` nghĩa là chưa thử kết nối database.

Migration 002 đồng bộ trạm/khu vực và snapshot với bộ mô phỏng ngày 31/12/2026. Khi thay đổi nguồn dữ liệu, dùng `npm run seed:sql` để tạo lại migration từ `../QuietSky-Truc/src/lib/quietsky/`. Không gán snapshot cũ thành số đo trực tiếp.

## Chỉnh sửa

| Phần | Đường dẫn |
|---|---|
| Trang chủ, bản đồ | `app/page.tsx`, `components/BanDo.tsx` |
| Theo dõi, lịch bay | `components/TrangTheoDoi.tsx`, `components/TrangLichBay.tsx` |
| Giải pháp và kiểm chứng | `components/TrangGiaiPhap.tsx`, `lib/cach-am.ts`, `../LamVc/src/lib/quietsky-adapter.ts` |
| Phản ánh, tài khoản | `components/TrangPhanAnh.tsx`, `lib/auth.ts`, `../LamVc/src/core/api.mjs` |
| Thuật toán, dữ liệu mô phỏng | `../QuietSky-Truc/src/lib/quietsky/` |
| Giao diện, hình ảnh | `styles/`, `public/anh/`, `data/anh.ts` |

Hình từ Wikimedia Commons cần giữ mục nguồn ảnh ở chân trang. Bản đồ dùng OpenStreetMap và giữ ghi nguồn trên bản đồ; ảnh nền dự phòng trong `public/ban-do-long-thanh.jpg`.
