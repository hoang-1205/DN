# QuietSky 360 — backend (LamVc)

Backend chính của web, do Hoàng phụ trách. Frontend chính là `../quietsky-360`, dùng thẳng mã trong `src/` nên không cần chạy server riêng cho thư mục này. Cách chạy web và cấu hình Supabase: xem [README ở thư mục Lam](../README.md).

Repo nhóm: <https://github.com/hoang-1205/DN.git>

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/core/api.mjs` | Xử lý toàn bộ `/api/...` |
| `src/core/supabase.mjs` | Xác thực người dùng và gọi database bằng quyền của họ |
| `src/core/validation.mjs`, `data.mjs`, `weather.mjs` | Kiểm tra đầu vào, danh sách khu, thời tiết Open-Meteo |
| `src/lib/quietsky-adapter.ts` | Nối thuật toán trong `../QuietSky-Truc` với kiểu dữ liệu chung |
| `src/lib/solution-flow.ts` | Hàm từ bản khung cũ, frontend không dùng |
| `src/shared/contracts.ts` | Kiểu dữ liệu chung giữa frontend và backend |
| `src/app/api/`, `src/lib/demo-data.ts` | Cổng vào API nếu cần chạy backend riêng |
| `supabase/migrations/` | 001: bảng, phân quyền, giới hạn 5 phản ánh/ngày. 002: 5 khu và 4 trạm mô phỏng |
| `supabase/tests/rls.sql` | Kiểm thử phân quyền, chỉ chạy trên project test |
| `docs/` | Triển khai, hợp đồng API, khảo sát, bàn giao |

Khi đổi tên hoặc kiểu dữ liệu trong `src/`, chạy `npm run typecheck` và `npm test` từ `D:\DN\Lam` để kiểm tra cả frontend.

## Kiểm tra riêng backend

Từ thư mục `LamVc`:

```powershell
node --test tests/*.test.mjs
npm run typecheck
node scripts/summarize-survey.mjs docs/khao_sat.csv
```

## Bản xem thử cũ

`npm run preview`, `scripts/check-browser.cjs` và `scripts/record-demo.cjs` chỉ dùng cho bản khung cũ ở cổng 3000, không phải web chính.

## Bản sao lưu

- `../SaoLuu/LamVc_truoc-khi-noi_01-01-2027.zip`: LamVc với giao diện khung cũ.
- `../SaoLuu/LamVc_ban-co-giao-dien_02-01-2027.zip`: LamVc khi còn chứa cả giao diện.

## Phạm vi dữ liệu

- Số đo, trạm và lịch bay là mô phỏng. Chưa có API nhận dữ liệu từ thiết bị.
- Khi Open-Meteo lỗi, API báo chưa có dữ liệu, không thay bằng số giả.
- Tổng hợp phản ánh chỉ tính phản ánh đã duyệt và ẩn khu có dưới 3 người gửi.
- Số đo kèm phản ánh do database lấy, không nhận số do trình duyệt gửi.
