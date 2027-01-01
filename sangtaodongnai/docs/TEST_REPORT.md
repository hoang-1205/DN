# Báo Cáo Kiểm Thử Thực Tế – QuietSky 360 (Nhánh `truc`)

- **Ngày cập nhật:** 01/01/2027
- **Nhánh làm việc:** `truc` (đồng bộ fast-forward từ `origin/nhu` tại commit `68f3b3e`)
- **Môi trường:** Windows, PowerShell, Node.js `v26.13.0`, TypeScript `5.7.3`, Vitest `3.2.7`, Next.js `16.5.3`
- **Người phụ trách:** Trúc (Thuật toán, dữ liệu mô phỏng và kiểm thử)

---

## 1. Tổng hợp kết quả các lệnh kiểm tra

| Lệnh | Mục đích | Kết quả | Chi tiết |
|---|---|---|---|
| `npm test` | Kiểm thử toàn bộ 3 gói (`quietsky-360`, `LamVc`, `sangtaodongnai`) | **PASS (77/77)** | 20 frontend/tích hợp + 13 backend + 44 core |
| `QUIETSKY_CORE_DIR=... npm --prefix LamVc run test:integration` | Kiểm thử tích hợp hợp đồng adapter Hoàng ↔ core Trúc thật | **PASS (5/5)** | Tổng cộng **82/82** ca kiểm thử tự động đạt |
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc --noEmit`) trên cả 3 gói | **PASS (Exit 0)** | 0 lỗi kiểu trên `quietsky-360`, `LamVc`, `sangtaodongnai` |
| `npm run lint` | Kiểm tra ESLint trên `quietsky-360` | **PASS (Exit 0)** | 0 cảnh báo, 0 lỗi |
| `npm run build` | Dựng bản production Next.js (`next build`) | **PASS (Exit 0)** | Biên dịch và dựng tĩnh/động thành công 12/12 route |
| `npm --prefix sangtaodongnai run benchmark` | Đo hiệu năng QuietTwin, QuietBudget và thống kê 2.688–100.000 mẫu | **PASS (Exit 0)** | QuietTwin 0,023 ms/lần; QuietBudget 20 ứng viên 2,27 ms; 100.000 mẫu ~506 ms |
| `npm audit` | Kiểm tra cảnh báo bảo mật (không chạy `--force`) | **BÁO CÁO** | `quietsky-360`: 0; `LamVc`: 0; `sangtaodongnai`: 3 dev-only (`vitest`/`@vitest/mocker`/`tinypool`), 0 production |
| Kiểm thử trình duyệt Playwright/Edge (`check-browser.mjs`) | Mở 7 trang × 3 độ rộng (375/768/1440px) | **BLOCKED (Sandbox)** | Edge Crashpad pipe bị chặn trong môi trường sandbox Windows (`TransactNamedPipe 0x6D`); cần chạy lại ngoài sandbox trên máy thật |
| Kiểm thử Auth/RLS Supabase thật (mục 15–18) | Đăng ký, xác nhận email, RLS 2 tài khoản, quota 5 lần/ngày | **BLOCKED (Chưa có dự án Supabase thật)** | Thuộc phạm vi cấu hình & nghiệm thu thật của Hoàng |

---

## 2. Bảng chi tiết ca kiểm thử theo mục nghiệm thu

| Mã | Module / Phạm vi | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|
| TC-01 | QuietFlight – Xếp giờ theo LAeq (Bình Sơn) | `ST-LT-01`, ngày `2026-12-31`, 06:00 (1 chuyến, 58,16 dBA) vs 09:00 (0 chuyến, 69,09 dBA) | 06:00 xếp yên hơn 09:00; giữ riêng số chuyến, cất/hạ cánh, chuyến tiếp theo | `analyzeQuietFlightHours` và `xepGioTheoLaeq` đều trả 06:00 (58,16 dBA, 1 chuyến) yên hơn 09:00 (69,09 dBA, 0 chuyến) | **PASS** |
| TC-02 | QuietFlight – Người dân vs Trường học & thiếu dữ liệu | `ST-LT-02` (`school`: 07–17h), `ST-LT-01` (`residential`: 06–22h), mảng toàn mẫu `weather_affected` | Gợi ý khác nhau theo đối tượng; khi thiếu dữ liệu trả `status: "insufficient_data"` | Đúng khung giờ, tiêu đề gợi ý riêng, và `insufficient_data` không trả 0 dB | **PASS** |
| TC-03 | QuietFlight – Lọc lịch bay theo ngày | `getFlightsByDate` với `2026-12-31`, `2027-01-01`, `2027-01-02`, mốc UTC qua giao thừa `2026-12-31T17:15:00Z` | Lọc đúng 26 chuyến/ngày theo `Asia/Ho_Chi_Minh`; ngày không có trả `[]` | Đúng 26/26/0 chuyến; mốc UTC `17:15Z` gán đúng sang `2027-01-01` | **PASS** |
| TC-04 | QuietTime / QuietLive – Mẫu biên đúng 65 dBA | Bình Sơn `11:00`, Lộc An `17:45`, Cẩm Đường `19:45` (đều đúng `65,0 dBA`) | Được đếm `>= 65 dBA` ở mọi chế độ xem (60p, 24h, 7 ngày, 30 ngày) và khớp giữa core/frontend | Cả 3 mẫu có `laeqDb === 65`, `exceedanceCount === 1`, tổng giờ khớp tổng ngày/tuần | **PASS** |
| TC-05 | QuietTime – LAeq có trọng số & múi giờ VN | 60/70 dB (900s/300s), ranh giới giao thừa `16:59:59Z` vs `17:00:00Z`, lọc `date`/`startDate`/`endDate` | `65,12 dBA` (không dùng trung bình cộng); tách đúng 2 ngày `2026-12-31` & `2027-01-01` | `65.12 dBA`; ngày tách chính xác theo UTC+7 độc lập múi giờ máy | **PASS** |
| TC-06 | QuietLive – Trạng thái kết nối 5 phút & đồng hồ mô phỏng | `stationRows()` khi đồng hồ hệ thống sang `01/01/2027`; ngắt kết nối 6 phút | Không báo 4 trạm mẫu đồng loạt `offline`; quá 5 phút theo đồng hồ mô phỏng báo `offline` | 3 trạm `online`, 1 trạm `weather_warning`; 5 phút còn `hoat-dong`, 6 phút `mat-ket-noi` | **PASS** |
| TC-07 | QuietTwin – Kịch bản chuẩn & kiểm tra đầu vào | Tường 10 m²/45 dB, cửa sổ 2 m²/25 dB, khe 0,01 m²/0 dB; đầu vào trùng ID, âm, 0, NaN, Infinity, quá lớn | $R_{\text{total}} \approx 28{,}58\ \text{dB}$, khe hở yếu nhất; từ chối mọi đầu vào không hợp lệ | `28.58 dB`, khe hở ~60,09% năng lượng; tất cả đầu vào sai ném `RangeError` | **PASS** |
| TC-08 | QuietBudget – Đồng bộ vật liệu, tách kịch bản chuẩn & 7 mốc ngân sách | `BENCHMARK_UPGRADE_CATALOG` vs `DEFAULT_UPGRADE_CATALOG`; ngân sách 0, 150k, 500k, 1M, 5M, 10M, 50M | Kịch bản chuẩn 5M → 3.650.000đ, dư 1.350.000đ, +12,44 dB; 0đ chỉ mẹo sinh hoạt; không vượt ngân sách; frontend khớp 100% core | Khớp chính xác 3.650.000đ / 1.350.000đ / +12,44 dB; mọi mốc ngân sách đơn điệu, `VAT_LIEU` & `PHUONG_AN` khớp core | **PASS** |
| TC-09 | QuietVerify – Kịch bản độc lập & đổi hồ sơ | Ngoài 75/trong 53 → ngoài 75/trong 45 (dự tính 10 dB); trường hợp xấu đi (-5 dB) và không đổi (0 dB); đổi hồ sơ | Cải thiện 8 dB, lệch 2 dB; không che dấu kết quả âm; đổi hồ sơ phải tính lại, không giữ kết quả cũ | Khớp 8 dB / lệch 2 dB; âm -5 dB / lệch 15 dB; `unchanged` 0 dB; `<QuietVerify key={...}>` tự reset khi đổi hồ sơ | **PASS** |
| TC-10 | Mục 21 – Đồng bộ ngày & trạm từ Theo dõi sang Giải pháp | Đổi ngày trong `useNgay()` (`2026-12-31` → ngày khác trong 30 ngày), đổi trạm, tự nhập `72 dBA`, ngày không có dữ liệu (`2027-01-05`, `2026-12-01`, `""`) | Trang Giải pháp lấy mức ồn đỉnh đúng theo `(trạm, ngày)` đã chọn; không ghi đè số tự nhập; ngày không có dữ liệu trả `null` và báo lỗi rõ ràng | `mucOnNhatNgay(stationId, ngay)` và `mucOnNgoaiGiaiPhap` hoạt động chính xác; regression test `21` đạt | **PASS** |

---

## 3. Lỗi đã phát hiện và hướng xử lý

1. **`quietsky-360/lib/demo-data.ts` (dòng 17):** `stationRows()` gọi `getStationStatus(station, new Date().toISOString())` khiến toàn bộ 4 trạm mẫu báo `offline` khi đồng hồ hệ thống sang năm 2027. **Đã sửa:** dùng `DEMO_END` làm đồng hồ mô phỏng tham chiếu.
2. **`quietsky-360/lib/thong-ke.ts` (`mucOnNhatNgay`) & `TrangGiaiPhap.tsx` (Mục 21):** `mucOnNhatNgay(stationId)` luôn lấy ngày mặc định `31/12/2026` và trả `-Infinity` nếu ngày không có dữ liệu; `TrangGiaiPhap.tsx` chưa đọc `useNgay()`. **Đã sửa:** bổ sung tham số `ngay = DEMO_DATE` và trả `number | null`, thêm hàm thuần `mucOnNgoaiGiaiPhap(stationId, ngay, tuNhap)`, nối `useNgay()` vào `TrangGiaiPhap.tsx`, giữ nguyên mức ồn tự nhập khi đổi ngày, hiển thị thông báo rõ khi ngày chưa có dữ liệu.
3. **`sangtaodongnai/src/lib/quietsky/flights.ts`:** Thiếu hàm lọc lịch bay theo ngày (`getFlightsByDate`) và hàm xếp giờ yên/ồn dựa trên LAeq mô phỏng (`analyzeQuietFlightHours`). **Đã bổ sung** kèm phân biệt người dân/trường học và xử lý `insufficient_data`.
4. **`quietsky-360/data/vat-lieu.ts` & `sangtaodongnai/src/lib/quietsky/data/materials.ts`:** Vật liệu `ngoi` ("Mái ngói có trần", R = 35 dB) còn khai báo riêng ở frontend. **Đã đồng bộ** về `roof_tile_ceiling` trong core và tách riêng `BENCHMARK_UPGRADE_CATALOG` trong `upgrades.ts`.
5. **`sangtaodongnai/src/lib/quietsky/acoustics.ts`:** `validateComponents` chưa chặn trùng mã cấu kiện (`comp.id`) và giá trị diện tích/R/mức ồn vượt ngưỡng phi lý. **Đã bổ sung** kiểm tra trùng ID và giới hạn biên an toàn.
6. **`quietsky-360/lib/thong-ke.ts` & `lich-bay.ts`:** Lọc ngày/giờ dùng `.startsWith()` và `.slice(14, 16)` phụ thuộc định dạng chuỗi `+07:00`. **Đã chuẩn hóa** dùng `getVietnamDateTimeParts` (bổ sung trường `minute`) và lọc thêm `!r.isRainingOrWindy` ở chế độ xem `60 phút`.

---

## 4. Phần chưa thể kiểm chứng tự động tại phiên này

- **Kiểm thử trình duyệt thực tế (7 trang × 375/768/1440px):** `msedge.exe` gặp lỗi Crashpad pipe trong sandbox Windows; cần chạy `node quietsky-360/scripts/check-browser.mjs` trực tiếp ngoài sandbox sau khi bật `npm start`.
- **Supabase thật (mục 15–18):** Đăng ký, xác nhận email, đăng nhập, lưu hồ sơ, gửi phản ánh, quota 5 lần/ngày và kiểm tra RLS giữa 2 tài khoản thật cần dự án Supabase đã áp dụng migration `001` và `002`.
