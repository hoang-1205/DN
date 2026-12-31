# QuietSky 360 — phần việc của Hoàng

Đầu vào: `../Mota/QuietSky_360_Cap_nhat_Ke_hoach_31-12.pdf`, mục 15.3, trang 13; yêu cầu bàn giao trang 14. Nơi làm việc: `D:\DN\LamVc`. Repo người dùng cung cấp: https://github.com/hoang-1205/DN.git.

## Mở ngay bản xem thử (không cần tải gói)

```powershell
cd D:\DN\LamVc
node scripts/preview.mjs
```

Mở http://127.0.0.1:3000. Bản xem thử có 7 đường dẫn, sơ đồ minh họa, trạm mẫu, cảnh báo mất kết nối, xem dữ liệu hồ sơ và kiểm tra form phản ánh. Bản này **không đăng nhập thật, không gửi hoặc lưu phản ánh**. API backend dùng chung với Next.js, không phải server giả trả thành công. Các API cần tài khoản trả 401; chưa cấu hình dịch vụ trả 503. `Ctrl+C` để dừng.

## Chạy bản Next.js / Supabase

Yêu cầu Node.js 22+, npm và mạng tới npm, Supabase. Đã cài dependency, tạo lockfile và kiểm tra build Next.js trong đợt rà soát 31/12/2026. Xem `docs/KIEM_TRA_TICH_HOP.md` và `docs/TICH_HOP.md` để chạy kiểm thử adapter với source Trúc.

```powershell
npm ci
Copy-Item .env.example .env.local
# Điền URL và publishable key thật trong .env.local, không đưa secret/service_role key vào web.
npm run typecheck
npm test
npm run build
npm run dev
```

Trước khi dùng Auth, chạy migration SQL trên một Supabase project mới, cấu hình URL email và chạy bộ RLS test theo `docs/TRIEN_KHAI.md`. Dùng `npm ci` theo lockfile. Workflow ở `.github/workflows/quality.yml` tại gốc repo, các lệnh chạy trong `LamVc`; cấu hình Vercel Root Directory là `LamVc`.

## Nội dung bàn giao

| Đường dẫn | Nội dung |
|---|---|
| `src/core/` | API framework-independent, xác thực token qua Supabase Auth, kiểm tra đầu vào, REST database theo JWT người dùng, Open-Meteo |
| `src/app/`, `src/components/` | Khung Next.js 7 trang, form đăng ký/nhập/xuất, phản ánh, lưu hồ sơ |
| `supabase/migrations/001_quietsky.sql` | Bảng, RLS, trigger tạo profile, chống sửa người sở hữu, giới hạn 5/ngày nguyên tử, thống kê đã duyệt |
| `supabase/tests/rls.sql` | Kiểm thử phân quyền trên project test, rollback sau khi chạy |
| `src/shared/contracts.ts` | Kiểu dữ liệu công trình, vật liệu, số đo, kết quả 3 mô-đun |
| `src/lib/solution-flow.ts` | Adapter truyền kết quả giữa các hàm của Trúc, không giả lập kết quả tối ưu |
| `tests/` | Kiểm thử Node chạy không cần npm install |
| `docs/KHAO_SAT.md`, `docs/khao_sat.csv` | Form khảo sát và bảng trống; mục tiêu 30–50 người, chưa có phản hồi thực tế |
| `docs/TRIEN_KHAI.md`, `docs/TICH_HOP.md` | Cấu hình dịch vụ, ghép nhóm, hợp đồng API, nghiệm thu |
| `docs/BAN_GIAO.md` | Trạng thái từng đầu việc, giới hạn và bằng chứng kiểm thử |

## Kiểm thử local

```powershell
node --test tests/*.test.mjs
node scripts/summarize-survey.mjs docs/khao_sat.csv
```

Kiểm thử trình duyệt tùy chọn: cài Playwright khi có mạng, chạy preview rồi `node scripts/check-browser.cjs`. Script hỗ trợ biến `PLAYWRIGHT_MODULE` trỏ package sẵn có, `CHROME_PATH` trỏ Chrome/Edge. Không dùng profile trình duyệt cá nhân.

## Phạm vi và dữ liệu

Số liệu âm thanh là mô phỏng, tọa độ là đại diện minh họa. Không triển khai API thiết bị. Thời tiết có nguồn Open-Meteo, có thời điểm; nếu lỗi thì hiện chưa có dữ liệu, không bịa thời tiết. Phản ánh chủ quan không được gộp thành số đo âm học. Trạm đính kèm được chọn theo khu, không gọi là “gần nhà nhất” khi không có vị trí nhà. Snapshot lấy từ database, không tin số dB do client gửi.

Các bảng kết quả QuietBudget/QuietVerify chưa được lưu; chỉ lưu hồ sơ nhà. Adapter Hoàng đã được kiểm tra với source Trúc, chưa ghép giao diện chính thức vì nhánh Như chưa có mã. Không tự tạo công thức thay phần bàn giao của Trúc.
