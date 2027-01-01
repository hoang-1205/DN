# QuietSky 360

Web demo xem mức ồn quanh sân bay Long Thành và chọn cách giảm ồn theo số tiền có. Số đo và lịch bay đều là dữ liệu mô phỏng.

## Chạy thử

Cần Node.js 22 trở lên.

    npm install
    npm run dev

Mở http://localhost:3000. Bản `develop` đã bỏ đăng nhập giả. Cấu hình Supabase theo [hướng dẫn gốc](../README.md) để đăng ký/đăng nhập và lưu dữ liệu. Không có tài khoản demo tự tạo hoặc mật khẩu bỏ qua xác thực.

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

## Điểm nối trên develop

Giao diện gọi source dùng chung qua alias TypeScript; không chép lại thuật toán.

- Trúc: `@quietsky/*` trỏ sang `../sangtaodongnai/src/lib/quietsky`. Các hàm tính, lịch bay, trạm và thống kê đã dùng lõi thật. R và giá trong `data/vat-lieu.ts` vẫn là giả định minh họa của danh mục giao diện.
- Hoàng: `@backend/*` trỏ sang `../LamVc/src`. API dùng `handleApi`, giải pháp dùng adapter, Auth dùng SDK Supabase; dữ liệu riêng tư không dùng kho giả trong trình duyệt.
- Bộ dữ liệu chung cố định ngày 31/12/2026, 4 trạm ST-LT. Migration 002 đồng bộ các trạm với snapshot DB; đọc hướng dẫn gốc trước khi cấu hình dịch vụ.

## Lưu ý

- Không đưa mật khẩu, khóa bí mật Supabase lên GitHub. Khóa để trong `.env.local` và phần cài đặt của Vercel.
- Ảnh chụp lấy từ Wikimedia Commons, phải giữ mục "Nguồn ảnh" ở chân trang. Thay ảnh thì sửa `data/anh.ts`.
- Hiệu ứng khi lướt và vòng tròn chờ: `components/HieuUng.tsx`. Muốn khung nào có hiệu ứng thì thêm `data-hien`.
- Cài lên điện thoại, máy tính: `app/manifest.ts`, `public/sw.js`, `components/CaiDat.tsx`. Chỉ chạy ở bản build (`npm run build` rồi `npm start`). Cache v2 loại API, đăng nhập/đăng ký, phản ánh và giải pháp khỏi lưu offline.
- Bản đồ dùng OpenStreetMap, phải giữ dòng ghi nguồn ở góc bản đồ. Ảnh `public/ban-do-long-thanh.jpg` là nền dự phòng khi mất mạng.
- Bốn trạm và tọa độ theo kịch bản Trúc, chưa có trạm đo thật.
- Có dùng AI (Claude) để dựng khung giao diện, dữ liệu mẫu và bản tạm của các hàm tính. Ghi lại phần nhóm tự sửa để khai trong hồ sơ.
