# QuietSky 360 – Lõi Thuật Toán & Dữ Liệu Mô Phỏng

Module TypeScript độc lập do **Trúc** phụ trách trong dự án **QuietSky 360** (Cuộc thi *Sáng kiến sinh viên vì Đồng Nai* – Chủ đề phát triển đô thị sân bay Long Thành).

Module cung cấp toàn bộ thuật toán tính toán thuần (pure functions), kiểm tra đầu vào chặt chẽ, dữ liệu mô phỏng tái lập theo seed cố định và bộ kiểm thử tự động, sẵn sàng tích hợp trực tiếp vào dự án Next.js + TypeScript của nhóm (Như – Frontend, Hoàng – Backend).

> **Lưu ý quan trọng vòng sơ khảo:** Toàn bộ dữ liệu trạm đo, số đo tiếng ồn, lịch bay và đối chiếu kiểm chứng trong module này đều mang nhãn `simulated` (mô phỏng). Thiết bị đo tiếng ồn IoT **QuietBox** chỉ được triển khai sau khi qua vòng sơ khảo.

---

## 1. Cài đặt và chạy lệnh

Yêu cầu môi trường: **Node.js >= 20** (đã kiểm thử trên Node.js `v26.13.0`, npm `11.20.0`).

```powershell
# Cài đặt phụ thuộc phát triển (TypeScript, Vitest)
npm install

# Kiểm tra kiểu dữ liệu TypeScript (strict mode, không cho phép any)
npm run typecheck

# Biên dịch mã nguồn ra thư mục dist/
npm run build

# Chạy toàn bộ bộ kiểm thử tự động (37 trường hợp kiểm thử)
npm test

# Chạy benchmark hiệu năng QuietTwin, QuietBudget và thống kê tiếng ồn
npm run benchmark
```

---

## 2. Cấu trúc thư mục & Vai trò từng file

```text
sangtaodongnai/
├── src/
│   └── lib/
│       └── quietsky/
│           ├── types.ts              # Toàn bộ interface/type dùng chung cho nhóm
│           ├── index.ts              # Entry point export toàn bộ hàm, kiểu và dữ liệu
│           ├── acoustics.ts          # QuietTwin: tính R tổng hợp, điểm yếu, dữ liệu SVG 2D
│           ├── budget.ts             # QuietBudget: tối ưu tổ hợp giải pháp theo ngân sách
│           ├── verification.ts       # QuietVerify: đối chiếu chênh lệch trong/ngoài trước-sau
│           ├── noise.ts              # QuietMap/Live/Time: LAeq năng lượng, giờ ồn/yên, màu
│           ├── flights.ts            # QuietFlight: lọc & thống kê lịch bay theo giờ Việt Nam
│           ├── recommendations.ts    # Hệ thống gợi ý 7 nhóm (mái tôn, khe hở, trường học, 0đ...)
│           └── data/
│               ├── materials.ts      # Danh mục vật liệu âm học mẫu (giả định)
│               ├── upgrades.ts       # Danh mục giải pháp cải tạo mẫu & đơn giá giả định
│               ├── stations.ts       # 4 trạm đo mô phỏng quanh sân bay Long Thành
│               ├── noise-readings.ts # Bộ sinh 2.688 mẫu tiếng ồn (7 ngày, 15 phút/mẫu, seed cố định)
│               ├── flight-schedules.ts # 26 chuyến bay giả lập ngày 31/12/2026 (Hãng A/B)
│               └── demo-scenarios.ts # Kịch bản nhà ở, trường học và Verify mẫu để demo
├── tests/
│   ├── acoustics.test.ts             # Kiểm thử QuietTwin
│   ├── budget.test.ts                # Kiểm thử QuietBudget & hệ thống gợi ý
│   ├── verification.test.ts          # Kiểm thử QuietVerify
│   ├── noise.test.ts                 # Kiểm thử LAeq, cờ chất lượng, màu, trạm, múi giờ VN
│   └── flights.test.ts               # Kiểm thử QuietFlight & múi giờ VN
├── docs/
│   ├── ALGORITHMS.md                 # Cơ sở toán học, thuật toán & giới hạn khoa học
│   ├── DATA_SOURCES.md               # Phân loại dữ liệu giả định / có nguồn / cần khảo sát
│   ├── INTEGRATION.md                # Hướng dẫn tích hợp cho Như (Frontend) và Hoàng (Backend)
│   └── TEST_REPORT.md                # Báo cáo kết quả chạy kiểm thử thực tế
├── .gitignore
├── package.json
├── tsconfig.json                     # Cấu hình TypeScript strict mode (gồm cả src + tests)
├── tsconfig.build.json               # Cấu hình biên dịch riêng thư mục src/ ra dist/
└── README.md
```

*Ghi chú cấu trúc:* Có bổ sung thêm file `tsconfig.build.json` (kế thừa từ `tsconfig.json`) để lệnh `npm run build` chỉ biên dịch `src/` ra `dist/` mà không lẫn file `tests/`, trong khi `npm run typecheck` vẫn kiểm tra toàn bộ cả `src/` và `tests/`.

---

## 3. Ví dụ sử dụng từng chức năng

Khi tích hợp vào dự án Next.js, có thể import trực tiếp từ `@/lib/quietsky`:

```ts
import {
  BENCHMARK_HOME_SCENARIO,
  DEMO_VERIFICATION_SCENARIO,
  SIMULATED_NOISE_READINGS,
  SIMULATED_FLIGHT_SCHEDULES,
  simulateHome,
  optimizeBudget,
  verifyImprovement,
  calculateLAeq,
  getNoiseStatistics,
  getFlightStatistics
} from "@/lib/quietsky";

// 1. QuietTwin – Mô phỏng âm học số căn nhà
const twin = simulateHome(BENCHMARK_HOME_SCENARIO);
// Kết quả:
// twin.compositeSoundReductionDb ≈ 28.58 dB
// twin.estimatedIndoorNoiseDb    ≈ 46.42 dB (khi ngoài nhà 75 dB)
// twin.weakestComponent.label    = "Khe hở quanh khung cửa" (~60.09% năng lượng truyền âm)

// 2. QuietBudget – Tối ưu cải tạo với ngân sách 5.000.000đ
const budgetResult = optimizeBudget(BENCHMARK_HOME_SCENARIO, 5_000_000);
// Kết quả:
// budgetResult.bestPlan.totalCostVnd       = 3_650_000 (hoặc 3_750_000 nếu chọn gioăng EPDM 250k)
// budgetResult.bestPlan.improvementDb      ≈ +12.44 dB (từ 28.58 dB lên ~41.02 dB)
// budgetResult.alternativePlans            = tối đa 3 phương án thay thế tốt nhất

// 3. QuietVerify – Đối chiếu trước và sau cải tạo (nhãn simulated)
const verify = verifyImprovement(DEMO_VERIFICATION_SCENARIO);
// Kết quả:
// verify.attenuationBeforeDb = 22 dB (75 - 53)
// verify.attenuationAfterDb  = 30 dB (75 - 45)
// verify.actualImprovementDb = 8 dB
// verify.absoluteErrorDb     = 2 dB (so với dự tính 10 dB)

// 4. QuietLive / QuietTime – Tính LAeq trung bình năng lượng
const st1Readings = SIMULATED_NOISE_READINGS.filter((r) => r.stationId === "ST-LT-01");
const laeq = calculateLAeq(st1Readings);
const stats = getNoiseStatistics(st1Readings);
// stats.status = "ok", tự động loại mẫu mưa gió/bất thường/trùng lặp

// 5. QuietFlight – Thống kê lịch bay mô phỏng theo múi giờ Việt Nam
const flightStats = getFlightStatistics(SIMULATED_FLIGHT_SCHEDULES);
// flightStats.totalFlights = 26, timezone = "Asia/Ho_Chi_Minh"
```

---

## 4. Tài liệu bàn giao chi tiết

- [docs/SCIENTIFIC_BASIS.md](docs/SCIENTIFIC_BASIS.md): Cơ sở khoa học, đối chiếu 5 tài liệu chuyên ngành, kế hoạch kiểm chứng QuietBox và câu hỏi phản biện.
- [docs/ALGORITHMS.md](docs/ALGORITHMS.md): Công thức, thuật toán và giới hạn khoa học.
- [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md): Minh bạch nguồn dữ liệu giả định và dữ liệu cần khảo sát thêm.
- [docs/INTEGRATION.md](docs/INTEGRATION.md): Hợp đồng API/hàm bàn giao cho Như và Hoàng.
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md): Kết quả kiểm thử thực tế (37/37 đạt).
- [docs/OPTIMIZATION_REPORT.md](docs/OPTIMIZATION_REPORT.md): Báo cáo rà soát mã nguồn và benchmark trước/sau tối ưu.
