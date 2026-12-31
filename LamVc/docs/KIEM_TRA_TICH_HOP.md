# Kiểm tra tích hợp phần Hoàng — 31/12/2026

Phạm vi ghi file: nhánh `hoang` tại `D:\DN\branches\hoang`. Giữ nguyên `D:\DN\LamVc` ban đầu. Không sửa mã Trúc, Như hoặc main; không commit/push/deploy.

## Các nhánh đã đối chiếu

| Nhánh | Commit | Nội dung |
|---|---|---|
| hoang | `7751727` + bản vá local | Backend, API, Supabase, khung Next.js |
| truc | `03230b8a6cc3ab73ac6f08bd42b0f1e7b65d1788` | Core thuật toán, mẫu dữ liệu, hợp đồng native |
| nhu | `743b42b` | Chỉ README, chưa có UI để kiểm tra |
| main | `743b42b` | Chỉ README |

## Bản vá của Hoàng

- Thêm `src/lib/quietsky-adapter.ts`: chuyển HomeInput/CoreHome hai chiều, đổi kết quả QuietTwin/QuietBudget/QuietVerify sang hợp đồng v1; gọi nguyên hàm của Trúc, không tính lại thuật toán.
- Giữ metadata vật liệu, mái tôn, mục đích phòng; validator và API lưu được cấu kiện `door`. Kiểm tra trường bổ sung trước khi lưu.
- Phân biệt danh mục mặc định (`options` bỏ trống) và danh mục rỗng (`[]`); chặn option trùng mã, tham chiếu sai cấu kiện, chi phí âm.
- Giữ nhãn nhập tay; không biến dữ liệu nhập tay thành phép đo thực nghiệm. Từ chối Verify khác nguồn và lưu model native đo thật vào hợp đồng v1 chưa hỗ trợ.
- Luồng dùng cùng hồ sơ đã chuẩn hóa và bỏ Verify cũ khi chạy lại.
- Sửa POST `/api/homes` với JSON null/mảng/chuỗi: trả 400 thay vì 500.
- Đưa workflow lên `.github/workflows/quality.yml` ở gốc repo, đặt working-directory `LamVc`, dùng lockfile; thêm kiểm thử adapter và job tích hợp với commit Trúc cố định.
- Bổ sung loader kiểm thử TypeScript trong RAM và kiểm tra kiểu trực tiếp với exports thật của Trúc. Không tạo build hoặc file trong nhánh Trúc.

## Kết quả đã chạy local

| Kiểm tra | Kết quả |
|---|---|
| `npm test` | 13/13 đạt, không skip |
| `npm run test:integration` với source Trúc bên trên | 5/5 đạt, không skip; type contract đạt |
| `npm run typecheck` | Đạt |
| `npm run build` | Đạt, Next.js production build |

Kiểm thử tích hợp gồm chuyển đổi hồ sơ có cửa/mái tôn/phòng học, bảo toàn nhãn nguồn, POST hồ sơ qua API với Auth/DB giả lập, options riêng/mặc định/rỗng/ngân sách 0, chi phí và phần dư, kết quả thay thế, truyền dự tính Budget sang Verify, bỏ kết quả cũ, không biến đổi đầu vào, đối chiếu các hồ sơ demo Trúc. Test TypeScript đối chiếu API nguồn thật, không chỉ dùng mock.

## Giới hạn còn lại

- UI Như chưa có mã. Adapter sẵn sàng để ghép; trang Giải pháp khung chưa được biến thành UI hoàn chỉnh và chưa nhúng module Trúc vào nhánh Hoàng.
- Trạm `ST-LT-*` và khu vực Trúc không trùng trạm `demo-*`/khu vực DB Hoàng. Chưa có ánh xạ được xác nhận; không gán Long An thành Long Phước hoặc dùng snapshot khác nguồn làm dữ liệu của trạm đang xem.
- Package build Trúc có import ESM thiếu đuôi; không sửa nhánh đó. Đợt này kiểm tra source TypeScript qua loader, không chứng nhận bản dist Trúc chạy được bằng Node thuần.
- Supabase/Auth/RLS/email và quyền truy cập DB thật chưa kiểm thử do chưa có cấu hình dịch vụ. Test API dùng mock không thay thế test SQL trong `supabase/tests/rls.sql`.
- CI mới được cấu hình, chưa chạy trên GitHub; chưa deploy Vercel. Khi triển khai đặt Root Directory là `LamVc`.

Lệnh chạy lại và ví dụ ghép frontend nằm trong [TICH_HOP.md](TICH_HOP.md).
