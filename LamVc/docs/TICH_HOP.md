# Hợp đồng tích hợp v1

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

Đã đối chiếu nhánh `truc` tại commit `03230b8a6cc3ab73ac6f08bd42b0f1e7b65d1788`. Giữ nguyên API và thuật toán của Trúc. `src/shared/contracts.ts` là hợp đồng lưu trữ/luồng v1 của Hoàng; không yêu cầu Trúc đổi sang hợp đồng này. `src/lib/quietsky-adapter.ts` chuyển đổi giữa hai phía bằng `createQuietSkyEngine(core)`, `toCoreHome(home)` và `fromCoreHome(coreHome)`.

Sau khi nhóm đưa module nguồn `quietsky` vào ứng dụng, truyền các export nguồn trực tiếp (không dùng bản `dist` đang lỗi import ESM của nhánh Trúc):

```ts
import * as core from '@/lib/quietsky'; // Module của Trúc khi ghép vào ứng dụng
import {createQuietSkyEngine, fromCoreHome, toCoreHome} from '@/lib/quietsky-adapter';
import {runSolution, verifySolution} from '@/lib/solution-flow';

const engine = createQuietSkyEngine(core);
const next = runSolution(engine, state);
const verified = verifySolution(engine, next, verificationInput);

// Như dùng native result của Trúc cho SVG, không cần đổi giao diện sang kết quả rút gọn v1.
const nativeTwin = core.simulateHome(toCoreHome(state.home));
// Lưu model của frontend qua API Hoàng, areaId chọn từ GET /api/areas.
await privateApi('/api/homes', {method:'POST', body:JSON.stringify({
  name:'Hồ sơ của tôi', areaId:'binh-son', home:fromCoreHome(frontendHome)
})});
```

| Hoàng v1 | Trúc | Quy tắc |
|---|---|---|
| `kind: home` | `buildingType: residential` | `school` giữ nguyên |
| `outdoorDb`, `areaM2`, `reductionDb` | `outdoorNoiseDb`, `areaSqm`, `soundReductionDb` | Giữ nguyên đơn vị |
| `kind`, `material` | `type`, `materialName` | Hỗ trợ cả `door`; giữ label, materialId, colorHex |
| `hasMetalRoof`, `roomPurpose` | Cùng tên | Giữ thông tin dùng cho gợi ý |
| `contributions.share` | `energySharePercent` | Chia 100 thành tỷ lệ 0–1 |
| `BudgetResult` | `bestPlan`, `alternativePlans` | Giữ chi phí, phần dư, mức cải thiện và cảnh báo |
| `compareVerification` | `verifyImprovement` | Dùng chênh lệch trong/ngoài; độ lệch tuyệt đối |

`options` bỏ trống dùng danh mục mặc định của Trúc; `options: []` cố ý không có giải pháp. `UpgradeOption.reductionDb` của Hoàng là R **sau cải tạo**, không phải lượng tăng R; `costVnd` là tổng chi phí cố định cho cấu kiện. Adapter gán conflictGroup theo componentId và từ chối mã trùng hoặc bộ phận không tồn tại.

`runSolution` bỏ Verify cũ khi chạy lại, lưu hồ sơ đã chuẩn hóa. UI phải chạy lại khi đổi nhà/vật liệu/ngân sách và không cho xác minh kết quả cũ. Verify luôn lấy dự tính từ kết quả Budget, không tin `expectedImprovementDb` do form gửi.

Nguồn `manual` là nhập tay, không tự đổi thành `experimental` hoặc `official`. Mô hình dự đoán luôn là mô phỏng. Với Verify nhập tay, adapter chỉ lấy số tính toán của core và trả lại nhãn `manual`, không trả nhãn đo thực nghiệm của core. Hai lần Verify khác nguồn bị từ chối. `fromCoreHome` chỉ nhận core model mô phỏng (hoặc chưa khai báo nguồn); từ chối model `experimental`/`official` thay vì hạ nhãn âm thầm.

API v1 giữ giới hạn 1–20 cấu kiện, ID tối đa 40 ký tự, diện tích <=10000 m², R <=100 dB, ngoài nhà <=140 dB. Core Trúc cho phép phạm vi lớn hơn; vượt giới hạn lưu trữ phải hiển thị lỗi, không cắt bớt dữ liệu. ID/name của hồ sơ được quản lý qua trường ngoài `home`; dữ liệu JSON v1 không đòi đổi migration SQL.

Không chép hay sửa thuật toán Trúc trong nhánh Hoàng. UI khung vẫn cần ghép module vào ứng dụng và UI Như; adapter đã được kiểm tra độc lập với source Trúc thật. Nhánh `nhu` hiện trùng `main` và chỉ có README, nên chưa thể kiểm chứng UI của Như. Các đường dẫn đang có là `/theo-doi`, `/lich-bay`, `/giai-phap` (tương ứng `/monitor`, `/flights`, `/solutions` trong ví dụ tài liệu Trúc).

## Chạy kiểm thử tương thích

```powershell
npm ci
npm test
npm run test:adapter
$env:QUIETSKY_CORE_DIR='D:\DN\branches\truc\sangtaodongnai'
npm run test:integration
npm run typecheck
npm run build
```

`test:integration` bắt buộc đường dẫn source thật; kiểm tra kiểu trực tiếp với exports của Trúc, sau đó chạy các ca chuyển đổi và luồng thật. Loader TypeScript chỉ transpile trong RAM, không ghi file hoặc cài gói vào nhánh Trúc. CI của Hoàng checkout riêng commit Trúc đã đối chiếu để tái lập kết quả. Khi Trúc bàn giao commit mới, kiểm tra lại rồi cập nhật ref trong workflow.

## Trạm / số đo

API `/api/stations` hiện là fixture động giúp kiểm tra mất kết nối. SQL seed là snapshot tại lúc chạy migration, vì vậy có thể cũ hơn 5 phút; phải giữ timestamp gốc, không thay bằng giờ gửi phản ánh. Dataset Trúc đã có 4 trạm `ST-LT-*`, khác 3 trạm `demo-*` của Hoàng và có khu Long An/Cẩm Đường thay vì Long Phước. Không ghép theo chỉ số mảng, không coi Long An là Long Phước, không gán trạm không rõ khu vào snapshot. Màn hình dùng dataset Trúc phải giữ ID, timestamp, durationSeconds và nhãn nguồn gốc; API phản ánh vẫn lấy snapshot bộ dữ liệu Hoàng từ DB. Muốn thống nhất cần chốt ánh xạ khu/trạm rồi thêm migration seed của Hoàng và đổi nguồn route cùng lúc. Chưa có ánh xạ được xác nhận nên chưa tuyên bố hai bộ dữ liệu là một.

Snapshot phản ánh được DB chọn từ trạm **đại diện khu vực**, không thu địa chỉ nhà để tìm khoảng cách. Có source, quality, timestamp, status; khi cũ vẫn ghi rõ offline. Không lưu thời tiết vào phản ánh ở bản này; ô thời tiết chỉ hiển thị độc lập từ API. Không gọi số mẫu là “đã đo”, không trộn measurement vào biểu đồ mẫu.
