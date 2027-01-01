import os from "node:os";
import { performance } from "node:perf_hooks";
import {
  METAL_ROOF_HOME_SCENARIO,
  SIMULATED_NOISE_READINGS,
  calculateLAeq,
  getDailyStatistics,
  getHourlyStatistics,
  getNoiseStatistics,
  optimizeBudget,
  simulateHome
} from "../src/lib/quietsky";
import type { BuildingComponent, HomeModel, NoiseReading, UpgradeOption } from "../src/lib/quietsky";

function formatMs(ms: number): string {
  return `${ms.toFixed(2)} ms`;
}

/** Tạo bài toán QuietBudget tổng hợp với đúng `candidateCount` ứng viên (nhóm 2 phương án/cấu kiện) */
function createSyntheticBudgetProblem(candidateCount: number): {
  home: HomeModel;
  upgrades: UpgradeOption[];
  budgetVnd: number;
} {
  const componentCount = Math.ceil(candidateCount / 2);
  const components: BuildingComponent[] = [];
  const upgrades: UpgradeOption[] = [];

  for (let i = 0; i < componentCount; i++) {
    const compId = `bench-comp-${i + 1}`;
    const isGap = i === 0;
    const areaSqm = isGap ? 0.015 : 2 + (i % 5) * 1.5;
    const baseR = isGap ? 0 : 20 + (i % 4) * 5;

    components.push({
      id: compId,
      type: isGap ? "gap" : i % 2 === 0 ? "window" : "wall",
      label: `Cấu kiện mẫu ${i + 1}`,
      areaSqm,
      soundReductionDb: baseR
    });

    // Gói cơ bản
    upgrades.push({
      id: `bench-upg-basic-${i + 1}`,
      name: `Cải tạo cơ bản ${i + 1}`,
      description: "Gói cơ bản phục vụ benchmark",
      targetComponentType: isGap ? "gap" : i % 2 === 0 ? "window" : "wall",
      targetComponentId: compId,
      conflictGroup: `${compId}::group`,
      pricingMode: "fixed",
      unitCostVnd: 250_000 + i * 150_000,
      afterSoundReductionDb: baseR + 8,
      implementationDifficulty: "easy",
      isAssumed: true,
      priceSourceNote: "Benchmark",
      acousticSourceNote: "Benchmark"
    });

    // Gói nâng cao (nếu chưa đủ số lượng ứng viên)
    if (upgrades.length < candidateCount) {
      upgrades.push({
        id: `bench-upg-pro-${i + 1}`,
        name: `Cải tạo nâng cao ${i + 1}`,
        description: "Gói nâng cao phục vụ benchmark",
        targetComponentType: isGap ? "gap" : i % 2 === 0 ? "window" : "wall",
        targetComponentId: compId,
        conflictGroup: `${compId}::group`,
        pricingMode: "fixed",
        unitCostVnd: 600_000 + i * 350_000,
        afterSoundReductionDb: baseR + 16,
        implementationDifficulty: "medium",
        isAssumed: true,
        priceSourceNote: "Benchmark",
        acousticSourceNote: "Benchmark"
      });
    }
  }

  const totalBasicCost = upgrades
    .filter((u) => u.id.includes("basic"))
    .reduce((sum, u) => sum + u.unitCostVnd, 0);

  return {
    home: {
      id: `bench-home-${candidateCount}`,
      name: `Benchmark ${candidateCount} ứng viên`,
      buildingType: "residential",
      outdoorNoiseDb: 75,
      components,
      dataSource: "simulated"
    },
    upgrades,
    // Ngân sách khoảng 1.4x tổng gói cơ bản để buộc thuật toán phải cân nhắc nhiều tổ hợp
    budgetVnd: Math.round(totalBasicCost * 1.4)
  };
}

/** Tạo tập mẫu tiếng ồn tổng hợp theo số lượng yêu cầu để đo hiệu năng thống kê */
function createSyntheticNoiseReadings(count: number): NoiseReading[] {
  const readings: NoiseReading[] = new Array(count);
  const startMs = Date.parse("2026-12-25T00:00:00+07:00");
  const stationIds = ["ST-LT-01", "ST-LT-02", "ST-LT-03", "ST-LT-04"];

  for (let i = 0; i < count; i++) {
    const stationIdx = i % 4;
    const step = Math.floor(i / 4);
    const tsMs = startMs + step * 900_000;
    const iso = new Date(tsMs).toISOString();
    const laeqDb = 50 + ((i * 7) % 30);
    readings[i] = {
      id: `bench-r-${i}`,
      stationId: stationIds[stationIdx],
      timestamp: iso,
      laeqDb,
      lmaxDb: laeqDb + 6,
      durationSeconds: 900,
      isRainingOrWindy: i % 50 === 0,
      qualityFlag: i % 50 === 0 ? "weather_affected" : "valid",
      dataSource: "simulated"
    };
  }

  return readings;
}

function runBenchmarks(): void {
  const cpus = os.cpus();
  console.log("=== QUIETSKY 360 PERFORMANCE BENCHMARK ===");
  console.log(`Node.js : ${process.version}`);
  console.log(`OS      : ${os.platform()} ${os.release()} (${os.arch()})`);
  console.log(`CPU     : ${cpus[0]?.model ?? "Unknown"} (${cpus.length} cores)`);
  console.log("");

  // 1. QuietTwin benchmark
  console.log("--- 1. QuietTwin (simulateHome x 1,000 lần) ---");
  const twinStart = performance.now();
  let lastR = 0;
  for (let i = 0; i < 1000; i++) {
    lastR = simulateHome(METAL_ROOF_HOME_SCENARIO).compositeSoundReductionDb;
  }
  const twinElapsed = performance.now() - twinStart;
  console.log(
    `1,000 runs: ${formatMs(twinElapsed)} (${(twinElapsed / 1000).toFixed(4)} ms/run, R=${lastR} dB)`
  );
  console.log("");

  // 2. QuietBudget benchmark (5, 10, 15, 20 ứng viên)
  console.log("--- 2. QuietBudget (optimizeBudget: 5, 10, 15, 20 ứng viên) ---");
  for (const candidateCount of [5, 10, 15, 20]) {
    const { home, upgrades, budgetVnd } = createSyntheticBudgetProblem(candidateCount);
    const start = performance.now();
    const res = optimizeBudget(home, budgetVnd, upgrades, { maxCandidates: 20 });
    const elapsed = performance.now() - start;
    console.log(
      `n=${String(candidateCount).padStart(2, " ")} ứng viên | time=${formatMs(elapsed).padStart(10, " ")} | evaluated=${String(res.evaluatedCombinationCount).padStart(6, " ")} | +${res.bestPlan.improvementDb} dB | cost=${res.bestPlan.totalCostVnd.toLocaleString("vi-VN")}đ`
    );
  }
  console.log("");

  // 3. Noise statistics benchmark (2.688, 10.000, 100.000 mẫu)
  console.log("--- 3. Noise Statistics (2.688, 10.000, 100.000 mẫu) ---");
  const datasets: Array<{ label: string; data: readonly NoiseReading[] }> = [
    { label: "2,688 mẫu (mặc định)", data: SIMULATED_NOISE_READINGS },
    { label: "10,000 mẫu", data: createSyntheticNoiseReadings(10_000) },
    { label: "100,000 mẫu", data: createSyntheticNoiseReadings(100_000) }
  ];

  for (const { label, data } of datasets) {
    try {
      const t0 = performance.now();
      const laeq = calculateLAeq(data);
      const t1 = performance.now();
      const stats = getNoiseStatistics(data);
      const t2 = performance.now();
      const hourly = getHourlyStatistics(data);
      const t3 = performance.now();
      const daily = getDailyStatistics(data);
      const t4 = performance.now();

      console.log(
        `${label.padEnd(22, " ")} | LAeq=${formatMs(t1 - t0).padStart(9, " ")} | stats=${formatMs(t2 - t1).padStart(9, " ")} | hourly=${formatMs(t3 - t2).padStart(9, " ")} | daily=${formatMs(t4 - t3).padStart(9, " ")} | valid=${stats.validSampleCount}, LAeq=${laeq} dB, h=${hourly.length}, d=${daily.length}`
      );
    } catch (err) {
      console.log(
        `${label.padEnd(22, " ")} | LỖI: ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`
      );
    }
  }
}

runBenchmarks();
