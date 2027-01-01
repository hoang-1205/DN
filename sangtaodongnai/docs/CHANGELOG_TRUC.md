# CHANGELOG – Nhánh `truc` (01/01/2027)

- **Nhánh gốc đồng bộ:** fast-forward từ `b04a324` lên `68f3b3e` (`origin/nhu` – *Sua theo danh sach chinh sua*).
- **Phạm vi:** Thuật toán lõi (`sangtaodongnai`), hàm kết nối dữ liệu/thống kê (`quietsky-360/lib`, `data`), đồng bộ ngày tối thiểu ở `TrangGiaiPhap.tsx` & `TrangLichBay.tsx`, và kiểm thử tự động. Không thay đổi giao diện, màu sắc, bố cục của Như hay backend/Supabase/RLS của Hoàng.

## 1. Danh sách file đã thay đổi

### Lõi thuật toán và dữ liệu (`sangtaodongnai/`)
1. `sangtaodongnai/src/lib/quietsky/types.ts`
   - Bổ sung kiểu dữ liệu cho phân tích QuietFlight theo LAeq: `QuietFlightAudience`, `HourlyFlightNoiseEntry`, `QuietFlightAnalysisOptions`, `QuietFlightAnalysisResult`.
2. `sangtaodongnai/src/lib/quietsky/noise.ts`
   - Bổ sung `minute` vào kết quả trả về của `getVietnamDateTimeParts` (tương thích ngược).
   - Bổ sung tùy chọn lọc `date`, `startDate`, `endDate` (theo `Asia/Ho_Chi_Minh`) vào `NoiseStatisticsOptions` và `aggregateReadingsSinglePass`.
3. `sangtaodongnai/src/lib/quietsky/flights.ts`
   - Thêm `getFlightsByDate(flights, dateStr)` lọc lịch bay theo ngày giờ Việt Nam.
   - Thêm `analyzeQuietFlightHours(readings, flights, options)` xếp giờ yên/ồn theo LAeq của đúng trạm (không suy từ số chuyến), tách riêng số chuyến/cất cánh/hạ cánh/chuyến tiếp theo, phân biệt người dân và trường học, xử lý `insufficient_data`.
4. `sangtaodongnai/src/lib/quietsky/data/materials.ts`
   - Bổ sung `roof_tile_ceiling` ("Mái ngói có trần", R = 35 dB, giả định) để dùng chung duy nhất 1 nguồn giữa core và frontend.
5. `sangtaodongnai/src/lib/quietsky/data/upgrades.ts`
   - Xuất thêm `BENCHMARK_UPGRADE_CATALOG` (tham chiếu trực tiếp `upg_gap_seal_basic` và `upg_window_double_glazed` từ `DEFAULT_UPGRADE_CATALOG`), tách bạch kịch bản chuẩn và danh mục mở rộng mà không khai báo trùng giá.
6. `sangtaodongnai/src/lib/quietsky/acoustics.ts`
   - Bổ sung kiểm tra trùng `comp.id` (chống cộng trùng diện tích) và giới hạn biên hợp lý (`MAX_COMPONENT_AREA_SQM`, `MAX_SOUND_REDUCTION_DB`, `MAX_OUTDOOR_NOISE_DB`).
7. `sangtaodongnai/src/lib/quietsky/index.ts`
   - Xuất thêm các kiểu và hàm mới (`getFlightsByDate`, `analyzeQuietFlightHours`, `BENCHMARK_UPGRADE_CATALOG`).

### Kết nối dữ liệu & sửa lỗi tích hợp (`quietsky-360/`)
8. `quietsky-360/lib/demo-data.ts`
   - Sửa lỗi `stationRows()` gọi `getStationStatus(station, new Date().toISOString())` làm 4 trạm đồng loạt báo `offline` khi sang năm 2027 → đổi sang tham chiếu `DEMO_END`.
9. `quietsky-360/lib/thong-ke.ts`
   - Chuyển lọc ngày/giờ sang `getVietnamDateTimeParts` và lọc thêm `!r.isRainingOrWindy` ở chế độ xem `60 phút`.
   - Sửa `mucOnNhatNgay(stationId, ngay = DEMO_DATE)` trả về `number | null` theo đúng ngày chọn (không khóa cứng `31/12/2026`, không trả `-Infinity` khi thiếu dữ liệu).
   - Thêm hàm thuần `mucOnNgoaiGiaiPhap(stationId, ngay, tuNhap)` ưu tiên giá trị người dùng tự nhập và đồng bộ theo `(trạm, ngày)` khi dùng dữ liệu mô phỏng.
10. `quietsky-360/lib/lich-bay.ts`
    - Dùng `time.minute` từ `getVietnamDateTimeParts` thay cho cắt chuỗi `.slice(14, 16)`.
11. `quietsky-360/data/vat-lieu.ts`
    - Đồng bộ vật liệu `ngoi` sang `r("roof_tile_ceiling")` từ core, loại bỏ giá trị R khai báo cứng còn sót lại.
12. `quietsky-360/components/TrangGiaiPhap.tsx`
    - Đọc `useNgay()` để đồng bộ ngày với trang Theo dõi và Lịch bay; dùng `mucOnNgoaiGiaiPhap(khu, ngay, tuNhap)`; không ghi đè mức ồn tự nhập; báo rõ khi ngày chưa có dữ liệu mô phỏng.
13. `quietsky-360/components/TrangLichBay.tsx`
    - Xử lý hiển thị an toàn khi `ds.length === 0` (chưa đủ mẫu LAeq hợp lệ).

### Kiểm thử & Tài liệu
14. `sangtaodongnai/tests/flights.test.ts`, `noise.test.ts`, `acoustics.test.ts`, `budget.test.ts`, `verification.test.ts`
    - Tăng từ 37 lên **44** ca kiểm thử core.
15. `quietsky-360/tests/integration.test.ts`, `quietsky-360/tests/danh-sach-sua.test.ts`
    - Tăng từ 18 lên **20** ca kiểm thử frontend/tích hợp (bao gồm regression test mục 21).
16. `sangtaodongnai/docs/TEST_REPORT.md` & `sangtaodongnai/docs/CHANGELOG_TRUC.md`
    - Cập nhật báo cáo kiểm thử và nhật ký bàn giao.

## 2. Ảnh hưởng đến Frontend (Như) và Backend (Hoàng)
- **Không có thay đổi phá vỡ hợp đồng (breaking change):** `LamVc` adapter và `check-integration.mjs` đạt 5/5.
- **Không thay đổi giao diện, CSS/SCSS hay bố cục của Như.**
- **Cần phối hợp tiếp:**
  - **Hoàng:** Chạy nghiệm thu thật trên Supabase (mục 15–18: Auth, xác nhận email, lưu hồ sơ, phản ánh, quota 5 lần/ngày, RLS 2 tài khoản) và triển khai Vercel (mục 22) sau khi nhóm chốt.
  - **Như:** Kiểm tra trực quan 7 trang ở 375/768/1440px trên máy thật (hoặc chạy `node quietsky-360/scripts/check-browser.mjs` ngoài sandbox).
