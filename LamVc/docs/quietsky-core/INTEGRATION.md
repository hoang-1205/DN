# Hướng Dẫn Tích Hợp – Dành Cho Như (Frontend) và Hoàng (Backend)

Tài liệu này mô tả cách đưa module lõi `quietsky` vào dự án Next.js + TypeScript của nhóm **mà không cần chỉnh sửa thuật toán cốt lõi**.

---

## 1. Các file cần sao chép vào dự án Next.js

Chỉ cần sao chép nguyên thư mục `src/lib/quietsky/` vào đúng đường dẫn `src/lib/quietsky/` trong repository Next.js của nhóm:

```text
src/lib/quietsky/
├── index.ts
├── types.ts
├── acoustics.ts
├── budget.ts
├── verification.ts
├── noise.ts
├── flights.ts
├── recommendations.ts
└── data/
    ├── materials.ts
    ├── upgrades.ts
    ├── stations.ts
    ├── noise-readings.ts
    ├── flight-schedules.ts
    └── demo-scenarios.ts
```

Module **không phụ thuộc thư viện bên ngoài** ở runtime, không sử dụng API riêng của Node.js (`fs`, `path`, `crypto`, `Buffer`), tương thích 100% cả **Server Components** và **Client Components** của Next.js.

### Khuyến nghị import tối ưu cho Next.js (tránh tải dữ liệu lớn không cần thiết)

- Có thể import gộp từ `@/lib/quietsky` (đã khai báo `"sideEffects": false` hỗ trợ tree-shaking).
- Để tối ưu bundle size tốt nhất trên từng trang, khuyến nghị import trực tiếp từng module cần dùng:
  - Trang `/solutions`: import từ `@/lib/quietsky/acoustics`, `@/lib/quietsky/budget`, `@/lib/quietsky/verification`, `@/lib/quietsky/recommendations`.
  - Trang `/monitor`: import từ `@/lib/quietsky/noise` và `getSimulatedNoiseReadings` / `generateSimulatedNoiseReadings` từ `@/lib/quietsky/data/noise-readings`.
  - Trang `/flights`: import từ `@/lib/quietsky/flights` và `generateSimulatedFlightSchedules` từ `@/lib/quietsky/data/flight-schedules`.

### Sinh dữ liệu demo theo ngày chọn (tháng 01/2027 trở đi)

Để website không bị lỗi thời khi truy cập vào tháng 01/2027 mà vẫn minh bạch thời gian mô phỏng và không đổi ngày ngầm:

```ts
import {
  generateSimulatedStations,
  generateSimulatedNoiseReadings,
  generateSimulatedFlightSchedules
} from "@/lib/quietsky";

// Ví dụ người dùng chọn ngày demo 15/01/2027
const demoDate = "2027-01-15";
const stations = generateSimulatedStations(`${demoDate}T10:00:00+07:00`);
const readings = generateSimulatedNoiseReadings(20261231, {
  referenceEndDate: demoDate,
  days: 7
});
const flights = generateSimulatedFlightSchedules(demoDate);
```

---

## 2. Hợp đồng hàm bàn giao (API Contract)

Import thống nhất từ `@/lib/quietsky`:

```ts
import {
  // QuietTwin
  simulateHome,
  calculateSoundReduction,
  analyzeWeakPoints,
  // QuietBudget
  buildUpgrades,
  optimizeBudget,
  compareUpgradePlans,
  // QuietVerify
  verifyImprovement,
  compareBeforeAfter,
  // QuietMap / QuietLive / QuietTime
  calculateLAeq,
  getNoiseStatistics,
  getHourlyStatistics,
  getDailyStatistics,
  getNoiseLevel,
  getStationStatus,
  getQuietestHour,
  getNoisiestHour,
  getStationHistory,
  // QuietFlight
  getFlightsByArea,
  getFlightsByHour,
  getFlightStatistics,
  // Gợi ý & Dữ liệu mẫu
  getContextualRecommendations,
  getZeroBudgetRecommendations,
  ACOUSTIC_MATERIALS,
  SIMULATED_STATIONS,
  SIMULATED_NOISE_READINGS,
  SIMULATED_FLIGHT_SCHEDULES,
  DEMO_HOME_SCENARIOS,
  DEMO_VERIFICATION_SCENARIO
} from "@/lib/quietsky";
```

### Bảng tóm tắt hàm chính

| Module | Tên hàm | Tham số đầu vào | Kiểu trả về |
|---|---|---|---|
| QuietTwin | `simulateHome(home)` | `home: HomeModel` | `TwinResult` (gồm `compositeSoundReductionDb`, `estimatedIndoorNoiseDb`, `weakestComponent`, `visualModel`, `explanationVi`, `disclaimerVi`) |
| QuietTwin | `calculateSoundReduction(components)` | `components: BuildingComponent[]` | `number` ($R_{\text{total}}$, dB) |
| QuietTwin | `analyzeWeakPoints(components)` | `components: BuildingComponent[]` | `ComponentTransmissionAnalysis[]` |
| QuietBudget | `buildUpgrades(home, catalog?)` | `home: HomeModel`, `catalog?: UpgradeOption[]` | `UpgradeOption[]` |
| QuietBudget | `optimizeBudget(home, budgetVnd, options?)` | `home: HomeModel`, `budgetVnd: number`, `options?: UpgradeOption[]` | `BudgetResult` (gồm `bestPlan`, `alternativePlans` tối đa 3, `zeroBudgetTips`) |
| QuietBudget | `compareUpgradePlans(planA, planB)` | `planA: UpgradePlan`, `planB: UpgradePlan` | `PlanComparisonResult` |
| QuietVerify | `verifyImprovement(input)` | `input: VerificationInput` | `VerificationResult` (gồm `attenuationBeforeDb`, `attenuationAfterDb`, `actualImprovementDb`, `absoluteErrorDb`, `chartData`, `dataSourceLabelVi`) |
| QuietVerify | `compareBeforeAfter(before, after, predicted, source?)` | `{ outdoorDb, indoorDb }`, `{ outdoorDb, indoorDb }`, `number`, `DataSource` | `VerificationResult` |
| QuietMap/Live/Time | `calculateLAeq(readings, options?)` | `readings: NoiseReading[]` | `number \| null` (`null` khi thiếu dữ liệu) |
| QuietMap/Live/Time | `getNoiseStatistics(readings, options?)` | `readings: NoiseReading[]`, `options?: NoiseStatisticsOptions` | `NoiseStatistics` |
| QuietMap/Live/Time | `getHourlyStatistics(readings, options?)` | `readings: NoiseReading[]` | `HourlyNoiseStat[]` (24 phần tử 00:00–23:00 giờ VN) |
| QuietMap/Live/Time | `getDailyStatistics(readings, options?)` | `readings: NoiseReading[]` | `DailyNoiseStat[]` |
| QuietMap/Live/Time | `getNoiseLevel(laeqDb)` | `laeqDb: number` | `NoiseLevelInfo` (`color`, `colorHex`, `labelVi`, `disclaimerVi`) |
| QuietMap/Live/Time | `getStationStatus(station, refIso?, thresholdMin?)` | `station: NoiseStation`, `refIso?: string` | `"online" \| "offline" \| "weather_warning"` |
| QuietMap/Live/Time | `getNoisiestHour(readings)` / `getQuietestHour(readings)` | `readings: NoiseReading[]` | `HourlyNoiseStat \| null` |
| QuietFlight | `getFlightsByArea(flights, areaQuery)` | `flights: FlightSchedule[]`, `areaQuery: string` | `FlightSchedule[]` |
| QuietFlight | `getFlightsByHour(flights, startHour, endHour?)` | `flights: FlightSchedule[]`, `number`, `number?` | `FlightSchedule[]` |
| QuietFlight | `getFlightStatistics(flights)` | `flights: FlightSchedule[]` | `FlightStatistics` |

---

## 3. Ví dụ tích hợp cho Như (Frontend Next.js)

### Luồng 3 bước trên trang `/solutions` (dùng chung state `home`)

```tsx
"use client";

import { useMemo, useState } from "react";
import {
  BENCHMARK_HOME_SCENARIO,
  DEMO_VERIFICATION_SCENARIO,
  simulateHome,
  optimizeBudget,
  verifyImprovement,
  getContextualRecommendations
} from "@/lib/quietsky";
import type { HomeModel } from "@/lib/quietsky";

export function useSolutionsFlow() {
  const [home, setHome] = useState<HomeModel>(BENCHMARK_HOME_SCENARIO);
  const [budgetVnd, setBudgetVnd] = useState<number>(5_000_000);

  // Bước 1: QuietTwin (tự bắt lỗi RangeError khi người dùng nhập số âm/0/NaN)
  const twinState = useMemo(() => {
    try {
      return { result: simulateHome(home), error: null as string | null };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : "Dữ liệu không hợp lệ" };
    }
  }, [home]);

  // Bước 2: QuietBudget (dùng chung hồ sơ nhà từ Bước 1)
  const budgetState = useMemo(() => {
    if (!twinState.result) return { result: null, error: twinState.error };
    try {
      return { result: optimizeBudget(home, budgetVnd), error: null as string | null };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : "Ngân sách không hợp lệ" };
    }
  }, [home, budgetVnd, twinState]);

  // Bước 3: QuietVerify — CHỈ tính khi QuietBudget đã có kết quả hợp lệ (KHÔNG mặc định 10 dB)
  // Lưu ý: DEMO_VERIFICATION_SCENARIO là kịch bản minh họa độc lập, KHÔNG phải kết quả đo thực tế của phương án vừa chọn.
  const verifyResult = useMemo(() => {
    if (!budgetState.result) {
      return null;
    }
    const predicted = budgetState.result.bestPlan.improvementDb;
    return verifyImprovement({
      ...DEMO_VERIFICATION_SCENARIO,
      predictedImprovementDb: predicted
    });
  }, [budgetState]);

  const tips = useMemo(() => getContextualRecommendations(home, budgetVnd), [home, budgetVnd]);

  return { home, setHome, budgetVnd, setBudgetVnd, twinState, budgetState, verifyResult, tips };
}
```

### Lưu ý hiển thị UI cho Như
- Luôn hiển thị `result.disclaimerVi` và nhãn `"Dữ liệu mô phỏng"` / `"Ước tính"` cạnh kết quả.
- Trên SVG 2D của QuietTwin, dùng trực tiếp mảng `twinResult.visualModel` (`materialColorHex`, `highlightColorHex`, `energySharePercent`, `isPrimaryWeakPoint`, `arrowIntensity`).
- Trên trang `/monitor`, khi `stats.status === "insufficient_data"` hoặc `stats.laeqDb === null`, hiển thị `"Chưa có dữ liệu"` (tuyệt đối không hiển thị `0 dB`).

---

## 4. Cấu trúc dữ liệu chuẩn bị cho Hoàng (Backend / Supabase)

Các kiểu trong `types.ts` đã chuẩn bị sẵn trường `dataSource: DataSource` (`"simulated" | "experimental" | "official"`) và trường `deviceId` / `measuredAtBefore` / `measuredAtAfter` để Hoàng thiết kế bảng Supabase mà không cần sửa thuật toán:

1. **Bảng `home_profiles` (nếu triển khai lưu hồ sơ nhà):**
   - `id` (uuid), `user_id` (uuid, RLS chỉ chủ sở hữu đọc/ghi), `name` (text), `building_type` (`'residential' | 'school'`), `outdoor_noise_db` (numeric), `components` (jsonb – lưu đúng mảng `BuildingComponent[]`), `has_metal_roof` (boolean), `created_at` (timestamptz).
2. **Bảng `verification_records` (giai đoạn sau kết nối QuietBox):**
   - `id` (uuid), `user_id` (uuid), `outdoor_before_db`, `indoor_before_db`, `outdoor_after_db`, `indoor_after_db`, `predicted_improvement_db` (numeric), `data_source` (`'simulated' | 'experimental' | 'official'`), `device_id` (text nullable), `measured_at_before`, `measured_at_after` (timestamptz).
3. **Bảng `noise_feedbacks` (QuietVoice):**
   - Tách riêng hoàn toàn khỏi `NoiseReading`; trang công khai chỉ trả về thống kê gom theo `area_id` / `station_id`, không trả `email`, `full_name` hay địa chỉ chi tiết.
