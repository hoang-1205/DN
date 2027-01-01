import { simulateHome } from "./acoustics";
import { DEFAULT_UPGRADE_CATALOG } from "./data/upgrades";
import { getZeroBudgetRecommendations } from "./recommendations";
import type {
  BudgetResult,
  HomeModel,
  UpgradeOption,
  UpgradePlan
} from "./types";

export const QUIETBUDGET_DISCLAIMER_VI =
  "Lưu ý: Chi phí vật liệu và chỉ số cản âm sau cải tạo là DỮ LIỆU GIẢ ĐỊNH dùng để minh họa thuật toán tối ưu ngân sách ở vòng sơ khảo. " +
  "Hiệu quả thực tế phụ thuộc vào chất lượng thi công, kết cấu công trình và phổ tần tiếng ồn. " +
  "Cần khảo sát thực tế và tuyệt đối không bịt kín lỗ thông gió bắt buộc hoặc lối thoát hiểm.";

/** Giới hạn mặc định số ứng viên an toàn cho thuật toán chính xác Branch-and-Bound */
const DEFAULT_MAX_CANDIDATES = 20;

/** Số phương án tốt nhất cần giữ lại (1 phương án tối ưu + tối đa 3 phương án thay thế) */
const MAX_TOP_PLANS = 4;

/** Sai số dấu phẩy động khi so sánh hai mức giảm năng lượng âm hoặc mức cải thiện dB */
const IMPROVEMENT_EPSILON = 1e-6;
const ENERGY_EPSILON = 1e-12;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Xây dựng danh sách giải pháp cải tạo cụ thể cho từng cấu kiện của căn nhà
 * từ danh mục giải pháp mẫu (hoặc danh mục tùy chỉnh).
 */
export function buildUpgrades(
  home: HomeModel,
  catalog: readonly UpgradeOption[] = DEFAULT_UPGRADE_CATALOG
): UpgradeOption[] {
  simulateHome(home);

  const builtUpgrades: UpgradeOption[] = [];

  for (const component of home.components) {
    for (const template of catalog) {
      if (template.targetComponentType !== component.type) {
        continue;
      }

      // Bỏ qua giải pháp không giúp tăng chỉ số cản âm so với hiện trạng
      if (template.afterSoundReductionDb <= component.soundReductionDb) {
        continue;
      }

      if (!Number.isFinite(template.unitCostVnd) || template.unitCostVnd < 0) {
        throw new RangeError(
          `Đơn giá của giải pháp "${template.name}" không hợp lệ: ${template.unitCostVnd}.`
        );
      }

      const estimatedCostVnd =
        template.pricingMode === "per_sqm"
          ? Math.round(template.unitCostVnd * component.areaSqm)
          : Math.round(template.unitCostVnd);

      builtUpgrades.push({
        ...template,
        id: `${template.id}__${component.id}`,
        targetComponentId: component.id,
        conflictGroup: `${component.id}::${template.conflictGroup}`,
        appliedAreaSqm: component.areaSqm,
        beforeSoundReductionDb: component.soundReductionDb,
        estimatedCostVnd
      });
    }
  }

  return builtUpgrades;
}

/** Ứng viên đã tính trước chi phí và độ giảm năng lượng truyền âm ΔE = S * (tau_before - tau_after) */
interface PrecomputedCandidate {
  option: UpgradeOption;
  costVnd: number;
  componentIndex: number;
  /** Mức giảm năng lượng truyền âm tuyệt đối (> 0); có tính cộng tuyến tính trên các cấu kiện khác nhau */
  energyReduction: number;
}

/** Bản ghi siêu nhẹ lưu Top-K phương án trong lúc duyệt, tránh cấp phát UpgradePlan cho toàn bộ cây */
interface LightweightCandidatePlan {
  energyReduction: number;
  totalCostVnd: number;
  upgradeCount: number;
  selected: PrecomputedCandidate[];
}

/** Chuẩn hóa và tính trước hệ số truyền âm cho danh sách ứng viên */
function prepareCandidates(
  home: HomeModel,
  options: readonly UpgradeOption[],
  budgetVnd: number
): PrecomputedCandidate[] {
  const componentIndexById = new Map<string, number>();
  const firstComponentIndexByType = new Map<string, number>();
  const baseTauByIndex = new Float64Array(home.components.length);

  for (let i = 0; i < home.components.length; i++) {
    const comp = home.components[i];
    componentIndexById.set(comp.id, i);
    if (!firstComponentIndexByType.has(comp.type)) {
      firstComponentIndexByType.set(comp.type, i);
    }
    baseTauByIndex[i] = Math.pow(10, -comp.soundReductionDb / 10);
  }

  const prepared: PrecomputedCandidate[] = [];

  for (const opt of options) {
    if (!Number.isFinite(opt.afterSoundReductionDb) || opt.afterSoundReductionDb < 0) {
      throw new RangeError(
        `Chỉ số cản âm sau cải tạo của giải pháp "${opt.name}" không hợp lệ.`
      );
    }

    const compIndex = opt.targetComponentId
      ? componentIndexById.get(opt.targetComponentId)
      : firstComponentIndexByType.get(opt.targetComponentType);

    if (compIndex === undefined) {
      continue;
    }

    const targetComp = home.components[compIndex];
    if (opt.afterSoundReductionDb <= targetComp.soundReductionDb) {
      continue;
    }

    const costVnd =
      typeof opt.estimatedCostVnd === "number"
        ? opt.estimatedCostVnd
        : opt.pricingMode === "per_sqm"
          ? Math.round(opt.unitCostVnd * targetComp.areaSqm)
          : Math.round(opt.unitCostVnd);

    if (!Number.isFinite(costVnd) || costVnd < 0) {
      throw new RangeError(
        `Chi phí ước tính của giải pháp "${opt.name}" không hợp lệ: ${costVnd}.`
      );
    }

    if (costVnd > budgetVnd) {
      continue;
    }

    const afterTau = Math.pow(10, -opt.afterSoundReductionDb / 10);
    const energyReduction = targetComp.areaSqm * (baseTauByIndex[compIndex] - afterTau);

    if (energyReduction <= 0) {
      continue;
    }

    prepared.push({
      option: {
        ...opt,
        targetComponentId: targetComp.id,
        appliedAreaSqm: opt.appliedAreaSqm ?? targetComp.areaSqm,
        beforeSoundReductionDb: opt.beforeSoundReductionDb ?? targetComp.soundReductionDb,
        estimatedCostVnd: costVnd,
        conflictGroup: opt.conflictGroup || targetComp.id
      },
      costVnd,
      componentIndex: compIndex,
      energyReduction
    });
  }

  return prepared;
}

/** Áp dụng tổ hợp giải pháp vào bản sao HomeModel (không làm đột biến đầu vào) */
function applyUpgradesToHome(
  home: HomeModel,
  selectedUpgrades: readonly UpgradeOption[]
): HomeModel {
  const upgradeByComponentId = new Map<string, UpgradeOption>();
  for (const upgrade of selectedUpgrades) {
    if (upgrade.targetComponentId) {
      upgradeByComponentId.set(upgrade.targetComponentId, upgrade);
    }
  }

  return {
    ...home,
    components: home.components.map((comp) => {
      const applied = upgradeByComponentId.get(comp.id);
      if (!applied) return { ...comp };
      return {
        ...comp,
        soundReductionDb: applied.afterSoundReductionDb,
        materialName: `${comp.materialName ?? comp.label} → ${applied.name}`
      };
    })
  };
}

/**
 * Sắp xếp thứ tự ưu tiên thi công trong O(k log k) dùng trực tiếp `energyReduction` đã tính trước,
 * không cần gọi lại `simulateHome()` cho từng hạng mục.
 */
function sortImplementationOrder(
  baseTotalArea: number,
  baseTotalEnergy: number,
  rawBaseR: number,
  selected: readonly PrecomputedCandidate[]
): UpgradeOption[] {
  const difficultyRank: Readonly<Record<"easy" | "medium" | "hard", number>> = {
    easy: 1,
    medium: 2,
    hard: 3
  };

  const scored = selected.map((item) => {
    const afterEnergy = Math.max(1e-18, baseTotalEnergy - item.energyReduction);
    const soloR = -10 * Math.log10(afterEnergy / baseTotalArea);
    const soloGain = Math.max(0, soloR - rawBaseR);
    const score = item.costVnd > 0 ? soloGain / (item.costVnd / 1_000_000) : soloGain * 1000;
    return {
      option: item.option,
      score,
      difficulty: difficultyRank[item.option.implementationDifficulty]
    };
  });

  scored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
    return a.difficulty - b.difficulty;
  });

  return scored.map((entry) => entry.option);
}

/** So sánh hai phương án nhẹ: ưu tiên giảm năng lượng âm lớn hơn (tức R_total cao hơn), bằng nhau thì rẻ hơn */
function compareLightweightPlans(
  a: LightweightCandidatePlan,
  b: LightweightCandidatePlan
): number {
  if (Math.abs(b.energyReduction - a.energyReduction) > ENERGY_EPSILON) {
    return b.energyReduction - a.energyReduction;
  }
  if (a.totalCostVnd !== b.totalCostVnd) {
    return a.totalCostVnd - b.totalCostVnd;
  }
  return a.upgradeCount - b.upgradeCount;
}

/** Chèn một phương án hợp lệ vào danh sách Top-K (kích thước tối đa MAX_TOP_PLANS = 4) */
function insertTopPlan(
  topPlans: LightweightCandidatePlan[],
  candidate: LightweightCandidatePlan
): void {
  let insertIdx = topPlans.length;
  for (let i = 0; i < topPlans.length; i++) {
    if (compareLightweightPlans(candidate, topPlans[i]) < 0) {
      insertIdx = i;
      break;
    }
  }

  if (insertIdx < MAX_TOP_PLANS) {
    topPlans.splice(insertIdx, 0, candidate);
    if (topPlans.length > MAX_TOP_PLANS) {
      topPlans.pop();
    }
  }
}

/** Khởi tạo đối tượng UpgradePlan hoàn chỉnh (chỉ gọi cho tối đa 4 phương án tốt nhất) */
function materializeUpgradePlan(
  planId: string,
  home: HomeModel,
  baselineTwin: ReturnType<typeof simulateHome>,
  baseTotalArea: number,
  baseTotalEnergy: number,
  rawBaseR: number,
  budgetVnd: number,
  selected: readonly PrecomputedCandidate[],
  wasCandidateCapped: boolean
): UpgradePlan {
  const selectedUpgrades = selected.map((s) => s.option);
  const totalCostVnd = selected.reduce((sum, item) => sum + item.costVnd, 0);
  const remainingBudgetVnd = Math.max(0, Math.round(budgetVnd - totalCostVnd));

  const simulatedAfterHome = applyUpgradesToHome(home, selectedUpgrades);
  const afterTwin = simulateHome(simulatedAfterHome);

  const beforeR = baselineTwin.compositeSoundReductionDb;
  const afterR = afterTwin.compositeSoundReductionDb;
  // Tính mức cải thiện từ năng lượng chưa làm tròn để tránh sai số làm tròn kép
  const totalReduction = selected.reduce((sum, item) => sum + item.energyReduction, 0);
  const rawAfterEnergy = Math.max(1e-18, baseTotalEnergy - totalReduction);
  const rawAfterR = -10 * Math.log10(rawAfterEnergy / baseTotalArea);
  const improvementDb = round2(Math.max(0, rawAfterR - rawBaseR));

  const efficiencyDbPerMillionVnd =
    totalCostVnd > 0 ? round2(improvementDb / (totalCostVnd / 1_000_000)) : 0;

  const implementationOrder = sortImplementationOrder(
    baseTotalArea,
    baseTotalEnergy,
    rawBaseR,
    selected
  );

  let rationaleVi: string;
  if (selectedUpgrades.length === 0) {
    rationaleVi =
      budgetVnd === 0
        ? "Ngân sách hiện tại là 0 đồng. Hệ thống đề xuất áp dụng các biện pháp sinh hoạt và bố trí không gian miễn phí trước khi đầu tư vật liệu."
        : `Ngân sách ${budgetVnd.toLocaleString("vi-VN")} đồng chưa đủ cho giải pháp cải tạo vật lý phù hợp nào trong danh mục hiện tại. Nên áp dụng tạm các gợi ý 0 đồng và tích lũy cho hạng mục xử lý khe hở trước.`;
  } else {
    const names = implementationOrder.map((u) => u.name).join(" → ");
    const capNote = wasCandidateCapped
      ? " (Lưu ý: danh mục đầu vào lớn nên kết quả là phương án tối ưu trên tập ứng viên đã rút gọn an toàn)."
      : "";
    rationaleVi =
      `Phương án này giúp khả năng cản âm tổng hợp tăng từ ${beforeR} dB lên ${afterR} dB (+${improvementDb} dB ước tính) ` +
      `với tổng chi phí ${totalCostVnd.toLocaleString("vi-VN")} đồng (còn dư ${remainingBudgetVnd.toLocaleString("vi-VN")} đồng), ` +
      `đạt hiệu quả ${efficiencyDbPerMillionVnd} dB/triệu đồng. Thứ tự ưu tiên: ${names}.${capNote}`;
  }

  return {
    id: planId,
    selectedUpgrades,
    totalCostVnd,
    remainingBudgetVnd,
    beforeSoundReductionDb: beforeR,
    afterSoundReductionDb: afterR,
    improvementDb,
    beforeIndoorNoiseDb: baselineTwin.estimatedIndoorNoiseDb,
    afterIndoorNoiseDb: afterTwin.estimatedIndoorNoiseDb,
    efficiencyDbPerMillionVnd,
    implementationOrder,
    rationaleVi,
    simulatedAfterHome
  };
}

/**
 * Hàm chính QuietBudget: tìm tổ hợp giải pháp cải tạo cách âm tối ưu trong giới hạn ngân sách.
 *
 * Thuật toán tối ưu chính xác (Exact Branch-and-Bound + Top-K Buffer):
 * 1. Tận dụng tính chất vật lý: với tổng diện tích vỏ bao che không đổi, tối đa hóa
 *    R_total = -10 * log10(E_total / S_total) tương đương tối đa hóa tổng độ giảm năng lượng
 *    truyền âm Σ ΔE(u_i) trên các cấu kiện độc lập.
 * 2. Tính trước chi phí và ΔE(u_i) cho từng ứng viên -> mỗi bước duyệt chỉ tốn O(1) phép cộng/trừ.
 * 3. Cắt nhánh hợp lệ (admissible upper bound): nếu ngay cả khi lấy tối đa ΔE của tất cả các nhóm
 *    còn lại vẫn không thể chạm tới ngưỡng của phương án đứng thứ K (K = 4), cắt toàn bộ nhánh con.
 * 4. Bộ nhớ O(N + K) thay vì O(2^N): chỉ khởi tạo đối tượng UpgradePlan đầy đủ cho Top-4 cuối cùng.
 */
export function optimizeBudget(
  home: HomeModel,
  budgetVnd: number,
  options?: readonly UpgradeOption[],
  config?: { maxCandidates?: number }
): BudgetResult {
  if (typeof budgetVnd !== "number" || !Number.isFinite(budgetVnd) || budgetVnd < 0) {
    throw new RangeError(
      `Ngân sách cải tạo không hợp lệ: phải là số hữu hạn >= 0 (nhận được: ${budgetVnd}).`
    );
  }

  const maxCandidates = config?.maxCandidates ?? DEFAULT_MAX_CANDIDATES;
  if (!Number.isInteger(maxCandidates) || maxCandidates <= 0) {
    throw new RangeError(
      `Giới hạn ứng viên maxCandidates phải là số nguyên dương (nhận được: ${maxCandidates}).`
    );
  }

  const baselineTwin = simulateHome(home);
  const zeroBudgetTips = getZeroBudgetRecommendations();

  // Tính tổng diện tích và năng lượng nền chưa làm tròn
  let baseTotalArea = 0;
  let baseTotalEnergy = 0;
  for (const comp of home.components) {
    baseTotalArea += comp.areaSqm;
    baseTotalEnergy += comp.areaSqm * Math.pow(10, -comp.soundReductionDb / 10);
  }
  const rawBaseR = -10 * Math.log10(baseTotalEnergy / baseTotalArea);

  if (budgetVnd === 0) {
    const zeroPlan = materializeUpgradePlan(
      "plan-zero-budget",
      home,
      baselineTwin,
      baseTotalArea,
      baseTotalEnergy,
      rawBaseR,
      0,
      [],
      false
    );
    return {
      budgetVnd: 0,
      baselineTwin,
      bestPlan: zeroPlan,
      alternativePlans: [],
      zeroBudgetTips,
      evaluatedCombinationCount: 1,
      wasCandidateCapped: false,
      disclaimerVi: QUIETBUDGET_DISCLAIMER_VI,
      dataSource: home.dataSource ?? "simulated"
    };
  }

  const sourceOptions = options ?? buildUpgrades(home);
  let candidates = prepareCandidates(home, sourceOptions, budgetVnd);

  let wasCandidateCapped = false;
  if (candidates.length > maxCandidates) {
    wasCandidateCapped = true;
    // Khi vượt ngưỡng an toàn, rút gọn theo hiệu quả giảm năng lượng trên mỗi đồng
    candidates = [...candidates]
      .sort((a, b) => {
        const ratioA = a.costVnd > 0 ? a.energyReduction / a.costVnd : a.energyReduction * 1e12;
        const ratioB = b.costVnd > 0 ? b.energyReduction / b.costVnd : b.energyReduction * 1e12;
        return ratioB - ratioA;
      })
      .slice(0, maxCandidates);
  }

  // Nhóm ứng viên theo conflictGroup (mỗi nhóm chọn tối đa 1 phương án)
  const groupMap = new Map<string, PrecomputedCandidate[]>();
  for (const candidate of candidates) {
    const key = candidate.option.conflictGroup;
    const existing = groupMap.get(key);
    if (existing) {
      existing.push(candidate);
    } else {
      groupMap.set(key, [candidate]);
    }
  }

  // Sắp xếp nội bộ từng nhóm giảm dần theo energyReduction, rồi sắp xếp nhóm giảm dần theo maxReduction
  // để tìm thấy phương án tốt sớm nhất, giúp Branch-and-Bound cắt nhánh mạnh hơn
  const groups: PrecomputedCandidate[][] = Array.from(groupMap.values()).map((group) =>
    group.sort((a, b) => {
      if (Math.abs(b.energyReduction - a.energyReduction) > ENERGY_EPSILON) {
        return b.energyReduction - a.energyReduction;
      }
      return a.costVnd - b.costVnd;
    })
  );
  groups.sort((a, b) => b[0].energyReduction - a[0].energyReduction);

  // Tính cận trên hợp lệ (admissible upper bound) cho phần đuôi từ nhóm g trở đi
  const groupCount = groups.length;
  const suffixMaxReduction = new Float64Array(groupCount + 1);
  for (let g = groupCount - 1; g >= 0; g--) {
    suffixMaxReduction[g] = suffixMaxReduction[g + 1] + groups[g][0].energyReduction;
  }

  const topPlans: LightweightCandidatePlan[] = [];
  const chosen: PrecomputedCandidate[] = [];
  const usedComponents = new Uint8Array(home.components.length);
  let evaluatedCombinationCount = 0;

  function search(
    groupIndex: number,
    currentCost: number,
    currentReduction: number
  ): void {
    // Cắt nhánh Branch-and-Bound hợp lệ: không bao giờ loại nhầm phương án tối ưu hay top 3 thay thế
    if (topPlans.length >= MAX_TOP_PLANS) {
      const cutoff = topPlans[MAX_TOP_PLANS - 1];
      const maxPossibleReduction = currentReduction + suffixMaxReduction[groupIndex];
      if (maxPossibleReduction < cutoff.energyReduction - ENERGY_EPSILON) {
        return;
      }
      if (
        Math.abs(maxPossibleReduction - cutoff.energyReduction) <= ENERGY_EPSILON &&
        currentCost >= cutoff.totalCostVnd
      ) {
        return;
      }
    }

    if (groupIndex === groupCount) {
      evaluatedCombinationCount += 1;
      if (chosen.length > 0) {
        insertTopPlan(topPlans, {
          energyReduction: currentReduction,
          totalCostVnd: currentCost,
          upgradeCount: chosen.length,
          selected: chosen.slice()
        });
      }
      return;
    }

    // Thử chọn từng giải pháp trong nhóm trước (từ giảm năng lượng lớn nhất) để sớm nâng ngưỡng cắt nhánh
    const groupOptions = groups[groupIndex];
    for (let i = 0; i < groupOptions.length; i++) {
      const candidate = groupOptions[i];
      const nextCost = currentCost + candidate.costVnd;
      if (nextCost > budgetVnd) {
        continue;
      }
      if (usedComponents[candidate.componentIndex] !== 0) {
        continue;
      }

      usedComponents[candidate.componentIndex] = 1;
      chosen.push(candidate);
      search(
        groupIndex + 1,
        nextCost,
        currentReduction + candidate.energyReduction
      );
      chosen.pop();
      usedComponents[candidate.componentIndex] = 0;
    }

    // Nhánh không chọn giải pháp nào trong nhóm này
    search(groupIndex + 1, currentCost, currentReduction);
  }

  search(0, 0, 0);

  if (topPlans.length === 0) {
    const emptyPlan = materializeUpgradePlan(
      "plan-empty",
      home,
      baselineTwin,
      baseTotalArea,
      baseTotalEnergy,
      rawBaseR,
      budgetVnd,
      [],
      wasCandidateCapped
    );
    return {
      budgetVnd,
      baselineTwin,
      bestPlan: emptyPlan,
      alternativePlans: [],
      zeroBudgetTips,
      evaluatedCombinationCount,
      wasCandidateCapped,
      disclaimerVi: QUIETBUDGET_DISCLAIMER_VI,
      dataSource: home.dataSource ?? "simulated"
    };
  }

  const materializedPlans = topPlans.map((plan, index) =>
    materializeUpgradePlan(
      index === 0 ? "plan-best" : `plan-alt-${index}`,
      home,
      baselineTwin,
      baseTotalArea,
      baseTotalEnergy,
      rawBaseR,
      budgetVnd,
      plan.selected,
      wasCandidateCapped
    )
  );

  const disclaimerVi = wasCandidateCapped
    ? `${QUIETBUDGET_DISCLAIMER_VI} Lưu ý bổ sung: Số lượng ứng viên đầu vào vượt quá giới hạn ${maxCandidates} nên thuật toán đã rút gọn tập ứng viên trước khi tối ưu (kết quả là xấp xỉ an toàn, không phải tối ưu tuyệt đối trên toàn bộ tập gốc).`
    : QUIETBUDGET_DISCLAIMER_VI;

  return {
    budgetVnd,
    baselineTwin,
    bestPlan: materializedPlans[0],
    alternativePlans: materializedPlans.slice(1, 4),
    zeroBudgetTips,
    evaluatedCombinationCount,
    wasCandidateCapped,
    disclaimerVi,
    dataSource: home.dataSource ?? "simulated"
  };
}

/** Kết quả so sánh giữa hai phương án cải tạo */
export interface PlanComparisonResult {
  improvementDiffDb: number;
  costDiffVnd: number;
  betterAcousticPlanId: string | "tie";
  cheaperPlanId: string | "tie";
  summaryVi: string;
}

/**
 * So sánh trực tiếp hai phương án cải tạo (ví dụ: phương án tối ưu và phương án thay thế).
 */
export function compareUpgradePlans(
  planA: UpgradePlan,
  planB: UpgradePlan
): PlanComparisonResult {
  const improvementDiffDb = round2(planA.improvementDb - planB.improvementDb);
  const costDiffVnd = planA.totalCostVnd - planB.totalCostVnd;

  let betterAcousticPlanId: string | "tie" = "tie";
  if (improvementDiffDb > IMPROVEMENT_EPSILON) {
    betterAcousticPlanId = planA.id;
  } else if (improvementDiffDb < -IMPROVEMENT_EPSILON) {
    betterAcousticPlanId = planB.id;
  }

  let cheaperPlanId: string | "tie" = "tie";
  if (costDiffVnd < 0) {
    cheaperPlanId = planA.id;
  } else if (costDiffVnd > 0) {
    cheaperPlanId = planB.id;
  }

  const summaryVi =
    `So sánh ${planA.id} (+${planA.improvementDb} dB, ${planA.totalCostVnd.toLocaleString("vi-VN")}đ) ` +
    `với ${planB.id} (+${planB.improvementDb} dB, ${planB.totalCostVnd.toLocaleString("vi-VN")}đ): ` +
    `chênh lệch hiệu quả ${improvementDiffDb >= 0 ? "+" : ""}${improvementDiffDb} dB, ` +
    `chênh lệch chi phí ${costDiffVnd >= 0 ? "+" : ""}${costDiffVnd.toLocaleString("vi-VN")}đ.`;

  return {
    improvementDiffDb,
    costDiffVnd,
    betterAcousticPlanId,
    cheaperPlanId,
    summaryVi
  };
}
