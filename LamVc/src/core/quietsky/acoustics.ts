import type {
  BuildingComponent,
  ComponentTransmissionAnalysis,
  ComponentType,
  HomeModel,
  TwinResult,
  TwinVisualNode
} from "./types";

const DEFAULT_COMPONENT_COLORS: Readonly<Record<ComponentType, string>> = {
  wall: "#D97757",
  roof: "#64748B",
  window: "#38BDF8",
  door: "#A16207",
  gap: "#EF4444"
};

/** Giới hạn an toàn số cấu kiện trong một lần mô phỏng để tránh treo trình duyệt */
export const MAX_BUILDING_COMPONENTS = 500;
/** Giới hạn diện tích hợp lý của một cấu kiện (m²) */
export const MAX_COMPONENT_AREA_SQM = 100_000;
/** Giới hạn chỉ số cản âm hợp lý của một cấu kiện (dB) */
export const MAX_SOUND_REDUCTION_DB = 150;
/** Giới hạn mức ồn ngoài nhà hợp lý (dBA) */
export const MAX_OUTDOOR_NOISE_DB = 160;

export const QUIETTWIN_DISCLAIMER_VI =
  "Ước tính minh họa giản lược: Mô hình tính khả năng cản âm tổng hợp theo tỷ lệ năng lượng truyền âm trên diện tích. " +
  "Chưa tính đầy đủ thể tích phòng, độ hấp thụ âm bề mặt, phổ tần số (đặc biệt tần số thấp máy bay), " +
  "hướng nguồn âm, điều kiện thông gió và truyền âm gián tiếp (flanking transmission). " +
  "Không bịt kín lỗ thông gió bắt buộc hoặc đường thoát khí thiết bị gas.";

/** Làm tròn đến 2 chữ số thập phân ở bước xuất kết quả hiển thị */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Kiểm tra một số hữu hạn hợp lệ */
function assertFiniteNumber(value: number, fieldName: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(
      `Giá trị đầu vào không hợp lệ cho ${fieldName}: phải là số hữu hạn (không nhận NaN/Infinity).`
    );
  }
}

/** Kiểm tra danh sách cấu kiện hợp lệ trước khi tính toán (không làm đột biến đầu vào) */
export function validateComponents(components: readonly BuildingComponent[]): void {
  if (!Array.isArray(components) || components.length === 0) {
    throw new RangeError("Danh sách cấu kiện công trình không được rỗng.");
  }

  if (components.length > MAX_BUILDING_COMPONENTS) {
    throw new RangeError(
      `Số lượng cấu kiện (${components.length}) vượt quá giới hạn an toàn cho phép (${MAX_BUILDING_COMPONENTS}).`
    );
  }

  const seenIds = new Set<string>();

  for (let i = 0; i < components.length; i++) {
    const comp = components[i];
    if (!comp || typeof comp.id !== "string" || comp.id.trim() === "") {
      throw new RangeError(`Cấu kiện tại vị trí ${i} thiếu mã định danh (id).`);
    }
    const normalizedId = comp.id.trim();
    if (seenIds.has(normalizedId)) {
      throw new RangeError(
        `Phát hiện mã cấu kiện bị trùng ("${normalizedId}"), không được cộng trùng diện tích.`
      );
    }
    seenIds.add(normalizedId);

    assertFiniteNumber(comp.areaSqm, `components[${i}].areaSqm`);
    assertFiniteNumber(comp.soundReductionDb, `components[${i}].soundReductionDb`);

    if (comp.areaSqm <= 0 || comp.areaSqm > MAX_COMPONENT_AREA_SQM) {
      throw new RangeError(
        `Diện tích của cấu kiện "${comp.label || comp.id}" phải trong khoảng (0, ${MAX_COMPONENT_AREA_SQM}] m² (nhận được: ${comp.areaSqm}).`
      );
    }
    if (comp.soundReductionDb < 0 || comp.soundReductionDb > MAX_SOUND_REDUCTION_DB) {
      throw new RangeError(
        `Chỉ số cản âm R của cấu kiện "${comp.label || comp.id}" phải trong khoảng [0, ${MAX_SOUND_REDUCTION_DB}] dB (nhận được: ${comp.soundReductionDb} dB).`
      );
    }
  }
}

interface AcousticComputationMetrics {
  totalAreaSqm: number;
  totalTransmittedEnergy: number;
  rawCompositeSoundReductionDb: number;
  entries: Array<{
    comp: BuildingComponent;
    transmissionFactor: number;
    transmittedEnergy: number;
  }>;
  maxEnergy: number;
}

/**
 * Lõi tính toán một lượt (single-pass):
 * Xác thực đầu vào, tính tổng diện tích, năng lượng truyền qua từng cấu kiện và R_total chưa làm tròn.
 * Tránh lặp lại Math.pow / Math.log10 và tránh làm tròn sớm trong phép tính trung gian.
 */
function computeAcousticMetrics(
  components: readonly BuildingComponent[]
): AcousticComputationMetrics {
  validateComponents(components);

  let totalAreaSqm = 0;
  let totalTransmittedEnergy = 0;
  let maxEnergy = -1;
  const entries = new Array<{
    comp: BuildingComponent;
    transmissionFactor: number;
    transmittedEnergy: number;
  }>(components.length);

  for (let i = 0; i < components.length; i++) {
    const comp = components[i];
    const transmissionFactor = Math.pow(10, -comp.soundReductionDb / 10);
    const transmittedEnergy = comp.areaSqm * transmissionFactor;

    totalAreaSqm += comp.areaSqm;
    totalTransmittedEnergy += transmittedEnergy;
    if (transmittedEnergy > maxEnergy) {
      maxEnergy = transmittedEnergy;
    }

    entries[i] = {
      comp,
      transmissionFactor,
      transmittedEnergy
    };
  }

  if (totalAreaSqm <= 0 || totalTransmittedEnergy <= 0) {
    throw new RangeError(
      "Không thể tính chỉ số cản âm tổng hợp do tổng diện tích hoặc năng lượng truyền âm không hợp lệ."
    );
  }

  const rawCompositeSoundReductionDb =
    -10 * Math.log10(totalTransmittedEnergy / totalAreaSqm);

  return {
    totalAreaSqm,
    totalTransmittedEnergy,
    rawCompositeSoundReductionDb,
    entries,
    maxEnergy
  };
}

/**
 * Tính khả năng cản âm tổng hợp R_total (dB) theo mô hình truyền năng lượng âm trên diện tích:
 *
 *   R_total = -10 * log10( sum(S_i * 10^(-R_i / 10)) / sum(S_i) )
 *
 * Không cộng hoặc trừ tuyến tính các giá trị dB của từng cấu kiện.
 */
export function calculateSoundReduction(components: readonly BuildingComponent[]): number {
  const metrics = computeAcousticMetrics(components);
  return round2(metrics.rawCompositeSoundReductionDb);
}

/** Xác định mức độ nghiêm trọng của một đường truyền âm dựa trên tỷ lệ đóng góp năng lượng (%) */
function classifyTransmissionSeverity(
  sharePercent: number
): "low" | "medium" | "high" | "critical" {
  if (sharePercent >= 50) return "critical";
  if (sharePercent >= 25) return "high";
  if (sharePercent >= 10) return "medium";
  return "low";
}

/** Chọn màu tô nhấn đường truyền âm trên SVG 2D dựa theo mức độ đóng góp */
function getHighlightColorHex(
  severity: "low" | "medium" | "high" | "critical"
): string {
  switch (severity) {
    case "critical":
      return "#DC2626";
    case "high":
      return "#EA580C";
    case "medium":
      return "#D97706";
    case "low":
      return "#16A34A";
  }
}

/** Chuyển kết quả lõi thành bảng phân tích điểm yếu theo từng cấu kiện */
function buildWeakPointsFromMetrics(
  metrics: AcousticComputationMetrics
): ComponentTransmissionAnalysis[] {
  let weakestAssigned = false;

  return metrics.entries.map(({ comp, transmissionFactor, transmittedEnergy }) => {
    const sharePercent =
      metrics.totalTransmittedEnergy > 0
        ? round2((transmittedEnergy / metrics.totalTransmittedEnergy) * 100)
        : 0;

    // Đánh dấu bộ phận có mức đóng góp năng lượng truyền âm lớn nhất
    const isWeakestPoint =
      !weakestAssigned && Math.abs(transmittedEnergy - metrics.maxEnergy) <= 1e-15;
    if (isWeakestPoint) {
      weakestAssigned = true;
    }

    const severity = classifyTransmissionSeverity(sharePercent);

    return {
      componentId: comp.id,
      type: comp.type,
      label: comp.label,
      areaSqm: comp.areaSqm,
      soundReductionDb: comp.soundReductionDb,
      transmissionFactor,
      transmittedEnergy,
      energySharePercent: sharePercent,
      isWeakestPoint,
      severity,
      colorHex: comp.colorHex ?? DEFAULT_COMPONENT_COLORS[comp.type]
    };
  });
}

/**
 * Phân tích tỷ lệ đóng góp năng lượng âm truyền qua từng bộ phận
 * và xác định bộ phận yếu nhất (đóng góp truyền âm lớn nhất).
 */
export function analyzeWeakPoints(
  components: readonly BuildingComponent[]
): ComponentTransmissionAnalysis[] {
  const metrics = computeAcousticMetrics(components);
  return buildWeakPointsFromMetrics(metrics);
}

/**
 * Hàm chính QuietTwin: mô phỏng âm học số giản lược của căn nhà hoặc phòng học.
 * Chỉ tính toán lõi đúng 1 lượt, giữ giá trị chưa làm tròn trong phép tính trung gian,
 * chỉ làm tròn khi xuất kết quả và tuyệt đối không đột biến dữ liệu HomeModel đầu vào.
 */
export function simulateHome(home: HomeModel): TwinResult {
  if (!home || typeof home !== "object") {
    throw new RangeError("Hồ sơ công trình (HomeModel) không hợp lệ.");
  }
  assertFiniteNumber(home.outdoorNoiseDb, "home.outdoorNoiseDb");
  if (home.outdoorNoiseDb < 0 || home.outdoorNoiseDb > MAX_OUTDOOR_NOISE_DB) {
    throw new RangeError(
      `Mức tiếng ồn ngoài nhà phải trong khoảng [0, ${MAX_OUTDOOR_NOISE_DB}] dB (nhận được: ${home.outdoorNoiseDb} dB).`
    );
  }

  const metrics = computeAcousticMetrics(home.components);
  const totalAreaSqm = round2(metrics.totalAreaSqm);
  const compositeSoundReductionDb = round2(metrics.rawCompositeSoundReductionDb);
  // Tính mức ồn trong nhà từ R_total chưa làm tròn, chỉ làm tròn ở bước xuất hiển thị
  const estimatedIndoorNoiseDb = round2(
    home.outdoorNoiseDb - metrics.rawCompositeSoundReductionDb
  );

  const componentBreakdown = buildWeakPointsFromMetrics(metrics);
  const priorityComponents = [...componentBreakdown].sort(
    (a, b) => b.transmittedEnergy - a.transmittedEnergy
  );
  const weakestComponent = priorityComponents[0];

  const maxShare = Math.max(
    ...componentBreakdown.map((c) => c.energySharePercent),
    1
  );

  const visualModel: TwinVisualNode[] = componentBreakdown.map((item) => ({
    componentId: item.componentId,
    type: item.type,
    label: item.label,
    materialColorHex: item.colorHex,
    highlightColorHex: getHighlightColorHex(item.severity),
    energySharePercent: item.energySharePercent,
    isPrimaryWeakPoint: item.isWeakestPoint,
    arrowIntensity: round2(Math.min(1, item.energySharePercent / maxShare))
  }));

  const buildingLabel =
    home.buildingType === "school" ? "phòng học / trường học" : "căn nhà";
  const roofNote = home.hasMetalRoof
    ? " Lưu ý thêm: công trình có mái tôn nên có thể ồn hơn đáng kể khi trời mưa."
    : "";

  const explanationVi =
    `Với tổng diện tích vỏ bao che xét đến là ${totalAreaSqm} m², khả năng cản âm tổng hợp ước tính của ${buildingLabel} đạt khoảng ${compositeSoundReductionDb} dB. ` +
    `Khi mức ồn bên ngoài là ${home.outdoorNoiseDb} dB(A), mức ồn trong nhà ước tính giản lược khoảng ${estimatedIndoorNoiseDb} dB(A). ` +
    `Bộ phận truyền âm lớn nhất hiện tại là "${weakestComponent.label}" (chiếm ${weakestComponent.energySharePercent}% tổng năng lượng âm truyền vào dù diện tích là ${weakestComponent.areaSqm} m²), nên ưu tiên cải thiện trước.${roofNote}`;

  return {
    totalAreaSqm,
    compositeSoundReductionDb,
    outdoorNoiseDb: home.outdoorNoiseDb,
    estimatedIndoorNoiseDb,
    componentBreakdown,
    weakestComponent,
    priorityComponents,
    visualModel,
    explanationVi,
    disclaimerVi: QUIETTWIN_DISCLAIMER_VI,
    dataSource: home.dataSource ?? "simulated"
  };
}
