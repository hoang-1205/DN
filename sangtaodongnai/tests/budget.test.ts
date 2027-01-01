import { describe, expect, it } from "vitest";
import {
  BENCHMARK_HOME_SCENARIO,
  BENCHMARK_UPGRADE_CATALOG,
  DEFAULT_UPGRADE_CATALOG,
  METAL_ROOF_HOME_SCENARIO,
  RECOMMENDATIONS_CATALOG,
  SCHOOL_CLASSROOM_SCENARIO,
  buildUpgrades,
  compareUpgradePlans,
  getContextualRecommendations,
  optimizeBudget
} from "../src/lib/quietsky";
import type { UpgradeOption } from "../src/lib/quietsky";

describe("QuietBudget - Tối ưu giải pháp cách âm theo ngân sách (budget)", () => {
  it("xử lý ngân sách 0 đồng: không vượt ngân sách và trả về mẹo sinh hoạt miễn phí", () => {
    const result = optimizeBudget(BENCHMARK_HOME_SCENARIO, 0);

    expect(result.bestPlan.totalCostVnd).toBe(0);
    expect(result.bestPlan.remainingBudgetVnd).toBe(0);
    expect(result.bestPlan.selectedUpgrades).toHaveLength(0);
    expect(result.bestPlan.improvementDb).toBe(0);
    expect(result.zeroBudgetTips.length).toBeGreaterThan(0);
    expect(result.zeroBudgetTips[0].safetyWarningVi).toContain("KHÔNG bịt kín");
  });

  it("chọn giải pháp xử lý khe hở khi ngân sách thấp (200.000đ)", () => {
    const result = optimizeBudget(BENCHMARK_HOME_SCENARIO, 200_000);

    expect(result.bestPlan.totalCostVnd).toBeLessThanOrEqual(200_000);
    expect(result.bestPlan.selectedUpgrades).toHaveLength(1);
    expect(result.bestPlan.selectedUpgrades[0].targetComponentType).toBe("gap");
    // Bịt khe trên kịch bản chuẩn tăng R từ ~28.58 dB lên ~32.57 dB (+~4.0 dB)
    expect(result.bestPlan.improvementDb).toBeCloseTo(3.99, 1);
  });

  it("chọn đúng tổ hợp bịt khe + kính hộp cho kịch bản chuẩn với ngân sách 5 triệu đồng", () => {
    // Dùng tập giải pháp đúng theo kịch bản chuẩn (150k bịt khe + 1.75M/m² kính hộp)
    const upgrades = buildUpgrades(BENCHMARK_HOME_SCENARIO).filter(
      (u) =>
        u.id.startsWith("upg_gap_seal_basic") ||
        u.id.startsWith("upg_window_double_glazed") ||
        u.id.startsWith("upg_window_seal_curtain")
    );
    const result = optimizeBudget(BENCHMARK_HOME_SCENARIO, 5_000_000, upgrades);

    expect(result.bestPlan.totalCostVnd).toBe(3_650_000);
    expect(result.bestPlan.remainingBudgetVnd).toBe(1_350_000);
    expect(result.bestPlan.afterSoundReductionDb).toBeCloseTo(41.02, 1);
    expect(result.bestPlan.improvementDb).toBeCloseTo(12.44, 1);
    expect(result.alternativePlans.length).toBeGreaterThan(0);
    expect(result.alternativePlans.length).toBeLessThanOrEqual(3);
  });

  it("không bao giờ chọn đồng thời hai giải pháp xung đột hoặc trùng cùng một bộ phận", () => {
    const result = optimizeBudget(METAL_ROOF_HOME_SCENARIO, 100_000_000);

    const allPlans = [result.bestPlan, ...result.alternativePlans];
    for (const plan of allPlans) {
      expect(plan.totalCostVnd).toBeLessThanOrEqual(100_000_000);

      const usedGroups = new Set<string>();
      const usedComponents = new Set<string>();
      for (const upg of plan.selectedUpgrades) {
        expect(usedGroups.has(upg.conflictGroup)).toBe(false);
        usedGroups.add(upg.conflictGroup);

        if (upg.targetComponentId) {
          expect(usedComponents.has(upg.targetComponentId)).toBe(false);
          usedComponents.add(upg.targetComponentId);
        }
      }
    }
  });

  it("khi hai phương án có hiệu quả cải thiện bằng nhau, ưu tiên phương án ít tốn tiền hơn", () => {
    const tiedUpgrades: UpgradeOption[] = [
      {
        id: "gap-expensive",
        name: "Bịt khe gói đắt",
        description: "Phương án đắt hơn nhưng cùng R sau cải tạo",
        targetComponentType: "gap",
        targetComponentId: "gap-1",
        conflictGroup: "gap-1::gap",
        pricingMode: "fixed",
        unitCostVnd: 500_000,
        afterSoundReductionDb: 45,
        implementationDifficulty: "easy",
        isAssumed: true,
        priceSourceNote: "Giả định test",
        acousticSourceNote: "Giả định test"
      },
      {
        id: "gap-cheap",
        name: "Bịt khe gói tiết kiệm",
        description: "Phương án rẻ hơn với cùng R sau cải tạo",
        targetComponentType: "gap",
        targetComponentId: "gap-1",
        conflictGroup: "gap-1::gap",
        pricingMode: "fixed",
        unitCostVnd: 150_000,
        afterSoundReductionDb: 45,
        implementationDifficulty: "easy",
        isAssumed: true,
        priceSourceNote: "Giả định test",
        acousticSourceNote: "Giả định test"
      }
    ];

    const result = optimizeBudget(BENCHMARK_HOME_SCENARIO, 1_000_000, tiedUpgrades);
    expect(result.bestPlan.selectedUpgrades[0].id).toBe("gap-cheap");
    expect(result.bestPlan.totalCostVnd).toBe(150_000);
  });

  it("hiệu quả tối ưu không giảm khi tăng ngân sách với cùng tập ứng viên (tính đơn điệu)", () => {
    const candidates = buildUpgrades(METAL_ROOF_HOME_SCENARIO);
    const budgets = [0, 150_000, 500_000, 1_500_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000];

    let previousImprovement = -1;
    for (const budget of budgets) {
      const result = optimizeBudget(METAL_ROOF_HOME_SCENARIO, budget, candidates);
      expect(result.bestPlan.totalCostVnd).toBeLessThanOrEqual(budget);
      expect(result.bestPlan.improvementDb).toBeGreaterThanOrEqual(previousImprovement);
      previousImprovement = result.bestPlan.improvementDb;
    }
  });

  it("so sánh trực tiếp hai phương án cải tạo và báo lỗi với ngân sách không hợp lệ", () => {
    const result = optimizeBudget(BENCHMARK_HOME_SCENARIO, 5_000_000);
    expect(result.alternativePlans.length).toBeGreaterThan(0);

    const comparison = compareUpgradePlans(result.bestPlan, result.alternativePlans[0]);
    expect(comparison.improvementDiffDb).toBeGreaterThanOrEqual(0);
    expect(comparison.summaryVi).toContain("So sánh");

    expect(() => optimizeBudget(BENCHMARK_HOME_SCENARIO, -100_000)).toThrow(RangeError);
    expect(() => optimizeBudget(BENCHMARK_HOME_SCENARIO, Number.NaN)).toThrow(RangeError);
    expect(() => optimizeBudget(BENCHMARK_HOME_SCENARIO, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it("cung cấp đủ 7 nhóm gợi ý thực tế và luôn có cảnh báo an toàn thông gió / khí gas", () => {
    const categories = new Set(RECOMMENDATIONS_CATALOG.map((r) => r.category));
    expect(categories.size).toBe(7);
    expect(
      RECOMMENDATIONS_CATALOG.every((r) => r.safetyWarningVi.includes("KHÔNG bịt kín"))
    ).toBe(true);

    const metalRoofRecs = getContextualRecommendations(METAL_ROOF_HOME_SCENARIO, 500_000);
    expect(metalRoofRecs.some((r) => r.category === "metal_roof")).toBe(true);
    expect(metalRoofRecs.some((r) => r.category === "low_budget")).toBe(true);

    const schoolRecs = getContextualRecommendations(SCHOOL_CLASSROOM_SCENARIO, 0);
    expect(schoolRecs.some((r) => r.category === "school")).toBe(true);
    expect(schoolRecs.some((r) => r.category === "zero_budget")).toBe(true);
  });

  it("Branch-and-Bound cho kết quả khớp tuyệt đối với duyệt toàn bộ (brute-force) trên tập ứng viên nhỏ và không đột biến đầu vào", () => {
    const candidates = buildUpgrades(METAL_ROOF_HOME_SCENARIO);
    const budgetVnd = 4_500_000;
    const homeSnapshot = JSON.stringify(METAL_ROOF_HOME_SCENARIO);
    const candidatesSnapshot = JSON.stringify(candidates);

    const optResult = optimizeBudget(METAL_ROOF_HOME_SCENARIO, budgetVnd, candidates);

    // Duyệt toàn bộ 2^N tập con độc lập bằng công thức chưa làm tròn để kiểm chứng chéo tính tối ưu tuyệt đối
    const n = candidates.length;
    const rawCompositeR = (comps: typeof METAL_ROOF_HOME_SCENARIO.components): number => {
      const totalS = comps.reduce((s, c) => s + c.areaSqm, 0);
      const totalE = comps.reduce(
        (e, c) => e + c.areaSqm * Math.pow(10, -c.soundReductionDb / 10),
        0
      );
      return -10 * Math.log10(totalE / totalS);
    };
    const baseR = rawCompositeR(METAL_ROOF_HOME_SCENARIO.components);
    let bruteBestImprovement = 0;
    let bruteBestCost = 0;

    for (let mask = 0; mask < 1 << n; mask++) {
      let cost = 0;
      const usedGroups = new Set<string>();
      const usedComps = new Set<string>();
      const selected: UpgradeOption[] = [];
      let valid = true;

      for (let i = 0; i < n; i++) {
        if ((mask & (1 << i)) === 0) continue;
        const upg = candidates[i];
        cost += upg.estimatedCostVnd ?? upg.unitCostVnd;
        if (cost > budgetVnd || usedGroups.has(upg.conflictGroup)) {
          valid = false;
          break;
        }
        if (upg.targetComponentId && usedComps.has(upg.targetComponentId)) {
          valid = false;
          break;
        }
        usedGroups.add(upg.conflictGroup);
        if (upg.targetComponentId) usedComps.add(upg.targetComponentId);
        selected.push(upg);
      }

      if (!valid) continue;

      const updatedComponents = METAL_ROOF_HOME_SCENARIO.components.map((c) => {
        const applied = selected.find((u) => u.targetComponentId === c.id);
        return applied ? { ...c, soundReductionDb: applied.afterSoundReductionDb } : c;
      });
      const gain = rawCompositeR(updatedComponents) - baseR;

      if (
        gain > bruteBestImprovement + 1e-12 ||
        (Math.abs(gain - bruteBestImprovement) <= 1e-12 && cost < bruteBestCost)
      ) {
        bruteBestImprovement = gain;
        bruteBestCost = cost;
      }
    }

    expect(optResult.bestPlan.improvementDb).toBeCloseTo(bruteBestImprovement, 2);
    expect(optResult.bestPlan.totalCostVnd).toBe(bruteBestCost);
    expect(JSON.stringify(METAL_ROOF_HOME_SCENARIO)).toBe(homeSnapshot);
    expect(JSON.stringify(candidates)).toBe(candidatesSnapshot);
  });

  it("gắn cờ wasCandidateCapped và báo rõ giới hạn xấp xỉ khi vượt maxCandidates", () => {
    const candidates = buildUpgrades(METAL_ROOF_HOME_SCENARIO);
    const capped = optimizeBudget(METAL_ROOF_HOME_SCENARIO, 50_000_000, candidates, {
      maxCandidates: 2
    });

    expect(capped.wasCandidateCapped).toBe(true);
    expect(capped.disclaimerVi).toContain("xấp xỉ an toàn");
    expect(() =>
      optimizeBudget(METAL_ROOF_HOME_SCENARIO, 1_000_000, candidates, { maxCandidates: 0 })
    ).toThrow(RangeError);
  });

  it("tách biệt danh mục kịch bản chuẩn (BENCHMARK_UPGRADE_CATALOG) với danh mục mở rộng và kiểm thử đủ các mức ngân sách", () => {
    expect(BENCHMARK_UPGRADE_CATALOG).toHaveLength(2);
    expect(DEFAULT_UPGRADE_CATALOG.length).toBeGreaterThan(BENCHMARK_UPGRADE_CATALOG.length);

    const benchmarkUpgrades = buildUpgrades(BENCHMARK_HOME_SCENARIO, BENCHMARK_UPGRADE_CATALOG);
    const benchmarkResult = optimizeBudget(BENCHMARK_HOME_SCENARIO, 5_000_000, benchmarkUpgrades);
    expect(benchmarkResult.bestPlan.totalCostVnd).toBe(3_650_000);
    expect(benchmarkResult.bestPlan.remainingBudgetVnd).toBe(1_350_000);
    expect(benchmarkResult.bestPlan.improvementDb).toBeCloseTo(12.44, 2);

    // Kiểm tra đầy đủ 7 mốc ngân sách cho nhà ở, trường học và nhà mái tôn
    const budgets = [0, 150_000, 500_000, 1_000_000, 5_000_000, 10_000_000, 50_000_000];
    for (const scenario of [BENCHMARK_HOME_SCENARIO, SCHOOL_CLASSROOM_SCENARIO, METAL_ROOF_HOME_SCENARIO]) {
      let prevGain = -1;
      for (const budget of budgets) {
        const res = optimizeBudget(scenario, budget);
        expect(res.bestPlan.totalCostVnd).toBeLessThanOrEqual(budget);
        expect(res.bestPlan.remainingBudgetVnd).toBe(budget - res.bestPlan.totalCostVnd);
        expect(res.bestPlan.improvementDb).toBeGreaterThanOrEqual(prevGain);
        if (budget === 0) {
          expect(res.bestPlan.selectedUpgrades).toHaveLength(0);
          expect(res.zeroBudgetTips.length).toBeGreaterThan(0);
        }
        prevGain = res.bestPlan.improvementDb;
      }
    }
  });
});
