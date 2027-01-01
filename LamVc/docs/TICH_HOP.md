# Hợp đồng tích hợp v1

> **Cập nhật 01/01/2027:** `D:\DN\Lam\LamVc` đã ghép giao diện của Như, thuật toán của Trúc và backend của Hoàng, lấy từ `quietsky-360`. Những đoạn bên dưới ghi "chờ ghép", "3 khu mẫu" hoặc nhắc `Workspace.tsx`, `supabase-browser.ts` là trạng thái ngày 30/12/2026.
>
> - Giao diện: `src/app/`, `src/components/`, `src/styles/`; thuật toán và dữ liệu mô phỏng: `src/core/quietsky/`; cầu nối: `src/lib/quietsky-adapter.ts`, `src/lib/cach-am.ts`; API: `src/core/api.mjs`.
> - Chạy từ `D:\DN\Lam`: `npm --prefix LamVc run build`, rồi `npm --prefix LamVc run start -- --port 3211`.
> - `scripts/preview.mjs` vẫn là bản xem thử cũ, không có giao diện mới.
> - Bản trước khi ghép nằm trong `sao-luu-truoc-khi-noi.zip`.

## API

JSON trả `{data: ...}`; lỗi `{error:{code,message}}`. Riêng health trả đối tượng trạng thái. API riêng tư cần `Authorization: Bearer <Supabase access_token>`. Không gửi secret key. Không cache phản hồi riêng tư.

| API | Quyền | Dữ liệu / ý nghĩa |
|---|---|---|
| GET `/api/health` | Công khai | Kiểm tra tiến trình, cờ có cấu hình (không probe DB) |
| GET `/api/areas` | Công khai | 3 khu mẫu |
| GET `/api/stations` | Công khai | Trạm mô phỏng; 1 trạm cố ý offline; chưa nối dữ liệu Trúc |
| GET `/api/weather?areaId=binh-son` | Công khai | Open-Meteo, cache RAM 10 phút mỗi instance, timeout 6s, lỗi 503 |
| GET `/api/reflections/summary` | Công khai | Chỉ tổng hợp đã duyệt, nhóm đủ 3 người |
| GET `/api/me` | Đăng nhập | Profile của chủ token |
| GET `/api/reflections` | Đăng nhập | 50 phản ánh mới nhất của chủ token |
| POST `/api/reflections` | Đăng nhập | `areaId, occurredAt (ISO có múi giờ), annoyance (1–5), content (10–1000), attachContext` |
| GET `/api/homes` | Đăng nhập | Tối đa 30 hồ sơ mới nhất |
| POST `/api/homes` | Đăng nhập | `name, areaId, home` theo `HomeInput` |
| DELETE `/api/homes?id=<uuid>` | Đăng nhập | Xóa hồ sơ của mình; không tác động hồ sơ người khác |

Thời gian phản ánh: 30 ngày gần nhất, tối đa 1 phút trong tương lai để chịu lệch đồng hồ. Body tối đa 24 KB. Server bỏ qua owner/status/snapshot do client đưa vào. Hạn mức không đặt ở RAM/JavaScript; DB kiểm soát cả đường gọi trực tiếp Supabase.

Danh sách giới hạn mới nhất chưa có phân trang; thêm cursor nếu cần xem nhiều hơn. Weather có thể gọi công khai nhưng chỉ nhận areaId whitelist, không nhận URL tùy ý. Khi triển khai đông người, bổ sung rate limiting công khai tại nền tảng/edge; cache hiện tại không chia sẻ giữa các instance.

## Như ghép frontend

Giữ 5 trang chính + 2 trang tài khoản. Có thể thay toàn bộ `Workspace.tsx` bằng UI Như; giữ `supabase-browser.ts`, API và contracts. Dùng `privateApi` cho yêu cầu có token. Đăng ký metadata chỉ gồm display_name, area_id, account_type (resident/school). Không có lựa chọn manager. Nội dung phản ánh hiển thị dưới dạng text React, không `dangerouslySetInnerHTML`.

Giữ trạng thái tải/rỗng/lỗi, vô hiệu nút lúc gửi, hiện lỗi 401/429/503. Không thông báo thành công trước khi server xác nhận. Nhãn nguồn đi cùng số liệu; weather source là mô hình thời tiết, âm thanh source là simulation. Mưa >0 mm hoặc gió >=20 km/h chỉ là cảnh báo nội bộ.

## Trúc ghép logic

Nguồn chuẩn: `src/shared/contracts.ts`. Trúc cung cấp `simulateHome`, `optimizeBudget`, `compareVerification` khớp `SolutionEngine`. Hoàng đã tạo `runSolution(engine,state)` và `verifySolution(engine,state,input)` để truyền cùng hồ sơ/kết quả. Khi thay vật liệu/ngân sách, chạy lại sẽ bỏ kết quả Verify cũ. Đổi nguồn hoặc điều kiện so sánh phải hiện rõ; manual chưa đồng nghĩa với measurement đã kiểm chứng.

```ts
const engine = { simulateHome, optimizeBudget, compareVerification };
const next = runSolution(engine, state);
const verified = verifySolution(engine, next, verificationInput);
```

Không có module engine mẫu tự tính thay Trúc. UI bản khung hiển thị “chờ ghép”, không số tối ưu giả. `defaultHome` chỉ là fixture đúng ví dụ trong kế hoạch. Cần đối chiếu tên trường khi nhận code thực tế; chưa thể xác nhận tương thích với code chưa bàn giao.

## Trạm / số đo

API `/api/stations` hiện là fixture động giúp kiểm tra mất kết nối. SQL seed là snapshot tại lúc chạy migration, vì vậy có thể cũ hơn 5 phút; phải giữ timestamp gốc, không thay bằng giờ gửi phản ánh. Sau khi nhận dataset Trúc, chọn một repository dữ liệu thống nhất cho màn hình và snapshot, thay fixture route và seed cùng lúc. Không lấy giá trị mới giả từ timestamp cũ để che mất kết nối.

Snapshot phản ánh được DB chọn từ trạm **đại diện khu vực**, không thu địa chỉ nhà để tìm khoảng cách. Có source, quality, timestamp, status; khi cũ vẫn ghi rõ offline. Không lưu thời tiết vào phản ánh ở bản này; ô thời tiết chỉ hiển thị độc lập từ API. Không gọi số mẫu là “đã đo”, không trộn measurement vào biểu đồ mẫu.
