# Báo Cáo Rà Soát & Tối Ưu Mã Nguồn – QuietSky 360

- **Ngày thực hiện:** 30/12/2026
- **Môi trường benchmark:** Windows 11 (`win32 10.0.26300 x64`), CPU `11th Gen Intel(R) Core(TM) i5-11400H @ 2.70GHz (12 cores)`, Node.js `v26.13.0`, npm `11.20.0`
- **Kiểm tra bảo mật dependency:** `npm audit --omit=dev` → **0 lỗ hổng runtime** (không có thư viện runtime bên ngoài).

---

## 1. Các vấn đề phát hiện và giải pháp đã thực hiện

| # | Vấn đề phát hiện | Mức độ | File liên quan | Giải pháp đã thực hiện |
|---|---|---|---|---|
| 1 | `optimizeBudget()` gọi `simulateHome()` + `sortImplementationOrder()` ở **mỗi lá** và lưu **toàn bộ $O(2^N)$ `UpgradePlan`** vào RAM rồi mới sort | **Nghiêm trọng (Cao)** | `src/lib/quietsky/budget.ts` | Tính trước độ giảm năng lượng truyền âm $\Delta E(u) = S_c(\tau_{\text{before}} - \tau_{\text{after}})$ để đánh giá mỗi bước trong $O(1)$; áp dụng **Branch-and-Bound** với cận trên hợp lệ (`suffixMaxReduction`) và bộ đệm **Top-K ($K=4$)** siêu nhẹ; chỉ khởi tạo `UpgradePlan` đầy đủ cho tối đa 4 phương án dẫn đầu. |
| 2 | `getNoiseStatistics()` duyệt mảng nhiều lần (6+ lượt), gọi `Intl.DateTimeFormat.formatToParts()` trên từng mẫu, và dùng `Math.max(...arr)` có nguy cơ tràn ngăn xếp (`Maximum call stack size exceeded`) trên tập dữ liệu rất lớn | **Nghiêm trọng (Cao)** | `src/lib/quietsky/noise.ts` | Viết lại lõi **duyệt 1 lượt duy nhất** (`aggregateReadingsSinglePass`), thay `Math.max(...arr)` bằng biến tích lũy trong vòng lặp, tối ưu trích xuất giờ Việt Nam bằng offset cố định UTC+07:00 (Việt Nam không có DST), bổ sung phát hiện khoảng đo chồng lấn (`overlappingIntervalCount`) và thống kê theo tuần (`getWeeklyStatistics`). |
| 3 | `simulateHome()` gọi lặp lại `validateComponents` + `Math.pow` ở cả `calculateSoundReduction()` và `analyzeWeakPoints()`, đồng thời làm tròn sớm `compositeSoundReductionDb` trước khi trừ ra `estimatedIndoorNoiseDb` | **Trung bình** | `src/lib/quietsky/acoustics.ts` | Gom lõi tính toán thành hàm `computeAcousticMetrics()` chạy 1 lượt, giữ $R_{\text{total}}$ chưa làm tròn trong phép tính trung gian và chỉ làm tròn khi xuất hiển thị; thêm giới hạn an toàn `MAX_BUILDING_COMPONENTS = 500`. |
| 4 | Dữ liệu mô phỏng cố định ngày 25–31/12/2026 sẽ bị cũ khi web được mở trong tháng 01/2027 trở đi | **Trung bình** | `data/stations.ts`, `data/noise-readings.ts`, `data/flight-schedules.ts`, `noise.ts` | Giữ nguyên bộ dữ liệu cố định cho kiểm thử tái lập; bổ sung `generateSimulatedStations(iso)`, `generateSimulatedNoiseReadings(seed, { referenceEndDate, days })`, `generateSimulatedFlightSchedules(date)` và giữ trạng thái mô phỏng trong `getStationStatus()` khi không truyền đồng hồ tham chiếu. |
| 5 | Ví dụ tích hợp `useSolutionsFlow` trong `docs/INTEGRATION.md` dùng giá trị mặc định `predictedImprovementDb ?? 10` khi QuietBudget chưa có kết quả | **Trung bình** | `docs/INTEGRATION.md`, `src/lib/quietsky/verification.ts` | Cập nhật ví dụ tích hợp trả `null` (chưa hiển thị QuietVerify) khi chưa đủ dữ liệu; nhấn mạnh trong `QUIETVERIFY_DISCLAIMER_VI` rằng kịch bản mẫu là kịch bản minh họa độc lập. |
| 6 | Import từ `index.ts` dễ kéo theo dữ liệu lớn nếu bundler không nhận diện side-effect free | **Thấp** | `package.json`, `data/noise-readings.ts` | Thêm `"sideEffects": false` và subpath exports (`./acoustics`, `./budget`, `./verification`, `./noise`, `./flights`, `./recommendations`) trong `package.json`, bổ sung `getSimulatedNoiseReadings()` (lazy cache) và hướng dẫn import trực tiếp từng module cho Next.js. |

---

## 2. Độ phức tạp thuật toán trước và sau tối ưu

| Module | Trước tối ưu | Sau tối ưu |
|---|---|---|
| **QuietTwin (`simulateHome`)** | Thời gian $O(3C)$ (3 lượt duyệt + lặp `Math.pow`), bộ nhớ $O(C)$ | Thời gian $O(C)$ (1 lượt duyệt tính toán), bộ nhớ $O(C)$ |
| **QuietBudget (`optimizeBudget`)** | Thời gian $O(2^N \cdot C)$ (gọi `simulateHome` + `sortImplementationOrder` tại mỗi lá), bộ nhớ $O(2^N)$ | Thời gian trường hợp xấu nhất $O(2^N)$ nhưng thực tế cắt nhánh mạnh nhờ **Branch-and-Bound** ($O(1)$/nút), bộ nhớ **$O(N + K)$** với $K=4$ |
| **Noise Statistics (`getNoiseStatistics`)** | Thời gian $O(6N + 24N)$ (gọi lặp lại bộ lọc & `Intl.DateTimeFormat`), nguy cơ tràn stack ở `Math.max(...arr)` | Thời gian **$O(N)$** một lượt (thêm $O(M \log M)$ chỉ khi dữ liệu trạm chưa sắp theo thời gian để kiểm tra chồng lấn), bộ nhớ $O(N)$ an toàn cho >100.000 mẫu |

---

## 3. Kết quả Benchmark thực tế (Trước vs. Sau)

Tất cả số liệu đo trực tiếp bằng lệnh `npm run benchmark` (`scripts/benchmark.ts`) trên cùng máy và môi trường:

### 3.1. QuietBudget (`optimizeBudget`, `maxCandidates = 20`)

| Số ứng viên ($n$) | Thời gian TRƯỚC | Thời gian SAU | Mức cải thiện | Tổ hợp duyệt TRƯỚC → SAU | Kết quả tối ưu |
|---:|---:|---:|---:|---:|---|
| 5 ứng viên | 4,47 ms | 14,95 ms *(JIT warmup lần đầu)* | ~tương đương | 16 → 6 | +10,26 dB (1.550.000đ) – khớp 100% |
| 10 ứng viên | 8,75 ms | **0,51 ms** | **17,2× nhanh hơn** | 175 → 6 | +12,09 dB (3.550.000đ) – khớp |
| 15 ứng viên | 203,36 ms | **0,41 ms** | **496× nhanh hơn** | 3.879 → 13 | +13,48 dB (8.250.000đ) – khớp 100% |
| 20 ứng viên | **2.550,67 ms** | **0,37 ms** | **6.893× nhanh hơn** | 47.099 → 11 | +12,57 dB (12.700.000đ) – khớp 100% |

### 3.2. Thống kê tiếng ồn (`calculateLAeq`, `getNoiseStatistics`, `getHourlyStatistics`, `getDailyStatistics`)

| Quy mô mẫu | Hàm | TRƯỚC | SAU | Mức cải thiện |
|---|---|---:|---:|---:|
| **2.688 mẫu** (mặc định) | `calculateLAeq` | 12,80 ms | **5,23 ms** | 2,4× nhanh hơn |
| **2.688 mẫu** (mặc định) | `getNoiseStatistics` | 85,64 ms | **4,31 ms** | **19,9× nhanh hơn** |
| **2.688 mẫu** (mặc định) | `getHourlyStatistics` | 30,84 ms | **3,55 ms** | **8,7× nhanh hơn** |
| **2.688 mẫu** (mặc định) | `getDailyStatistics` | 28,41 ms | **3,58 ms** | **7,9× nhanh hơn** |
| **10.000 mẫu** | `getNoiseStatistics` | 263,89 ms | **12,09 ms** | **21,8× nhanh hơn** |
| **100.000 mẫu** | `calculateLAeq` | 364,93 ms | **89,95 ms** | **4,1× nhanh hơn** |
| **100.000 mẫu** | `getNoiseStatistics` | **2.731,96 ms** | **99,72 ms** | **27,4× nhanh hơn** |
| **100.000 mẫu** | `getHourlyStatistics` | 990,89 ms | **105,82 ms** | **9,4× nhanh hơn** |
| **100.000 mẫu** | `getDailyStatistics` | 1.000,25 ms | **91,86 ms** | **10,9× nhanh hơn** |

### 3.3. QuietTwin (`simulateHome` × 1.000 lần)
- Trước: `4,82 ms` (`0,0048 ms/lần`) → Sau: `4,80 ms` (`0,0048 ms/lần`), đã loại bỏ tính toán lặp lại và lỗi làm tròn sớm.

---

## 4. Kết quả kiểm thử sau tối ưu

- `npm run typecheck`: **ĐẠT (0 lỗi)**
- `npm run build`: **ĐẠT (0 lỗi)**
- `npm test`: **37/37 bài kiểm thử đạt (0 thất bại)** trên 5 file test (giữ nguyên toàn bộ 30 bài kiểm thử cũ và bổ sung 7 bài kiểm thử mới, bao gồm kiểm chứng chéo Branch-and-Bound với brute-force, tính bất biến đầu vào, dữ liệu lớn 20.000 mẫu, ngày tháng 01/2027 và ranh giới múi giờ giao thừa).

---

## 5. Giới hạn còn tồn tại

- Nếu danh mục ứng viên đầu vào lớn hơn `maxCandidates` (mặc định 20), hệ thống vẫn áp dụng rút gọn ứng viên theo tỷ lệ giảm năng lượng trên chi phí (`wasCandidateCapped: true`) và ghi rõ trong `disclaimerVi` rằng kết quả là xấp xỉ an toàn, không phải tối ưu tuyệt đối trên toàn bộ tập gốc.
- Các giới hạn khoa học của mô hình âm học giản lược (chưa xét phổ tần số, thể tích phòng, hấp thụ âm, truyền âm gián tiếp) và tình trạng dữ liệu giả định ở vòng sơ khảo vẫn được giữ nguyên cảnh báo rõ ràng.

---

## 6. Ảnh hưởng tới Như (Frontend) và Hoàng (Backend)

- **Không có thay đổi phá vỡ tương thích (0 breaking changes):** Toàn bộ tên hàm export, tham số và kiểu dữ liệu cũ đều giữ nguyên.
- **Tính năng mới tùy chọn cho Như:**
  - Có thể import riêng từng module (`@/lib/quietsky/acoustics`, `@/lib/quietsky/budget`, ...) để giảm bundle size Next.js.
  - Có thể dùng `generateSimulatedNoiseReadings(20261231, { referenceEndDate: "2027-01-15" })`, `generateSimulatedFlightSchedules("2027-01-15")` và `generateSimulatedStations("2027-01-15T10:00:00+07:00")` khi demo trong tháng 01/2027 trở đi.
  - Trên trang `/solutions`, chỉ render kết quả QuietVerify khi QuietBudget đã có `predictedImprovementDb` hợp lệ (không mặc định `10 dB`).
- **Tính năng mới tùy chọn cho Hoàng:** `NoiseStatistics` có thêm trường tùy chọn `overlappingIntervalCount` và hàm `getWeeklyStatistics()` sẵn sàng phục vụ thống kê tuần.
