# QuietSky 360

Web demo xem mức ồn quanh sân bay Long Thành và chọn cách giảm ồn theo số tiền có. Số đo và lịch bay đều là dữ liệu mô phỏng.

## Chạy thử

Cần Node.js 22 trở lên.

    npm install
    npm run dev

Mở http://localhost:3000. Đăng nhập demo: `demo@example.com`, mật khẩu gõ 8 ký tự bất kỳ.

## Sửa trang nào thì vào đâu

| Trang | Nội dung |
|---|---|
| Trang chủ | `app/page.tsx`, bản đồ ở `components/BanDo.tsx` |
| Theo dõi | `components/TrangTheoDoi.tsx` |
| Lịch bay | `components/TrangLichBay.tsx` |
| Giải pháp | `components/TrangGiaiPhap.tsx`, `NgoiNha.tsx`, `QuietVerify.tsx` |
| Phản ánh | `components/TrangPhanAnh.tsx` |
| Đăng nhập, đăng ký | `components/TrangDangNhap.tsx`, `TrangDangKy.tsx` |
| Ảnh | `public/anh/`, tên và nguồn ở `data/anh.ts` |
| Mục máy đo QuietBox (IoT) | `components/QuietBox.tsx`, `data/thiet-bi.ts` |
| Màu, cỡ chữ | `styles/_variables.scss` |

## Phần đang để tạm

Giữ nguyên tên hàm thì giao diện không phải sửa.

- Trúc: `lib/cach-am.ts` (3 hàm tính), `data/vat-lieu.ts` (R và giá, đang là số giả định, cần thay bằng số có nguồn), `data/tram.ts`, `lib/lich-bay.ts`, `lib/thong-ke.ts`.
- Hoàng: `lib/auth.ts` (đổi sang Supabase Auth), `lib/nha.ts` (lưu hồ sơ nhà), `lib/phan-anh.ts` (đổi sang bảng Supabase, bật RLS, giới hạn 5 lần/ngày phải kiểm tra ở server).

## Lưu ý

- Không đưa mật khẩu, khóa bí mật Supabase lên GitHub. Khóa để trong `.env.local` và phần cài đặt của Vercel.
- Ảnh chụp lấy từ Wikimedia Commons, phải giữ mục "Nguồn ảnh" ở chân trang. Thay ảnh thì sửa `data/anh.ts`.
- Hiệu ứng khi lướt và vòng tròn chờ: `components/HieuUng.tsx`. Muốn khung nào có hiệu ứng thì thêm `data-hien`.
- Cài lên điện thoại, máy tính: `app/manifest.ts`, `public/sw.js`, `components/CaiDat.tsx`. Chỉ chạy ở bản build (`npm run build` rồi `npm start`) hoặc trên Vercel. Sửa `sw.js` thì đổi số ở `quietsky-v1`.
- Bản đồ dùng OpenStreetMap, phải giữ dòng ghi nguồn ở góc bản đồ. Ảnh `public/ban-do-long-thanh.jpg` là nền dự phòng khi mất mạng.
- Khu dân cư đặt theo tên trên bản đồ, 2 trường học là mẫu, chưa có trạm đo thật.
- Có dùng AI (Claude) để dựng khung giao diện, dữ liệu mẫu và bản tạm của các hàm tính. Ghi lại phần nhóm tự sửa để khai trong hồ sơ.
