# QuietSky 360 — phần việc của Hoàng

> **Cập nhật 01/01/2027:** `D:\DN\Lam\LamVc` đã ghép giao diện của Như, thuật toán của Trúc và backend của Hoàng, lấy từ `quietsky-360`. Những đoạn bên dưới ghi "chờ ghép", "3 khu mẫu" hoặc nhắc `Workspace.tsx`, `supabase-browser.ts` là trạng thái ngày 30/12/2026.
>
> - Giao diện: `src/app/`, `src/components/`, `src/styles/`; thuật toán và dữ liệu mô phỏng: `src/core/quietsky/`; cầu nối: `src/lib/quietsky-adapter.ts`, `src/lib/cach-am.ts`; API: `src/core/api.mjs`.
> - Chạy từ `D:\DN\Lam`: `npm --prefix LamVc run build`, rồi `npm --prefix LamVc run start -- --port 3211`.
> - `scripts/preview.mjs` vẫn là bản xem thử cũ, không có giao diện mới.
> - Bản trước khi ghép nằm trong `sao-luu-truoc-khi-noi.zip`.

Đầu vào: `../Mota/QuietSky_360_Cap_nhat_Ke_hoach_31-12.pdf`, mục 15.3, trang 13; yêu cầu bàn giao trang 14. Nơi làm việc: `D:\DN\LamVc`. Repo người dùng cung cấp: https://github.com/hoang-1205/DN.git.

## Mở ngay bản xem thử (không cần tải gói)

```powershell
cd D:\DN\LamVc
node scripts/preview.mjs
```

Mở http://127.0.0.1:3000. Bản xem thử có 7 đường dẫn, sơ đồ minh họa, trạm mẫu, cảnh báo mất kết nối, xem dữ liệu hồ sơ và kiểm tra form phản ánh. Bản này **không đăng nhập thật, không gửi hoặc lưu phản ánh**. API backend dùng chung với Next.js, không phải server giả trả thành công. Các API cần tài khoản trả 401; chưa cấu hình dịch vụ trả 503. `Ctrl+C` để dừng.

## Chạy bản Next.js / Supabase

Yêu cầu Node.js 22+, npm và mạng tới npm, Supabase. Bản hiện tại chưa được cài dependency hoặc build Next.js trong môi trường bàn giao do lỗi DNS. Không coi kết quả kiểm thử preview là kết quả build Next.js.

```powershell
npm install
Copy-Item .env.example .env.local
# Điền URL và publishable key thật trong .env.local, không đưa secret/service_role key vào web.
npm run typecheck
npm test
npm run build
npm run dev
```

Trước khi dùng Auth, chạy migration SQL trên một Supabase project mới, cấu hình URL email và chạy bộ RLS test theo `docs/TRIEN_KHAI.md`. Sau `npm install`, giữ `package-lock.json` trong repo; CI chỉ dùng `npm ci` sau khi đã có lockfile được kiểm tra. Không có lockfile giả trong bản bàn giao.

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

Các bảng kết quả QuietBudget/QuietVerify chưa được lưu; chỉ lưu hồ sơ nhà. Chờ code Như/Trúc trước khi ghép thuật toán và giao diện chính thức. Không tự tạo công thức thay phần bàn giao của Trúc.
