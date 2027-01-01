import type {
  DataSource,
  VerificationChartPoint,
  VerificationInput,
  VerificationResult
} from "./types";

const VALID_DATA_SOURCES: ReadonlySet<DataSource> = new Set([
  "simulated",
  "experimental",
  "official"
]);

const DATA_SOURCE_LABELS_VI: Readonly<Record<DataSource, string>> = {
  simulated: "Dữ liệu mô phỏng (chưa có phép đo thiết bị thật)",
  experimental: "Dữ liệu đo thử nghiệm (thiết bị QuietBox – cần đối chiếu chuẩn)",
  official: "Dữ liệu quan trắc / đo kiểm chính thức"
};

export const QUIETVERIFY_DISCLAIMER_VI =
  "Lưu ý khoa học: Kết quả chỉ có ý nghĩa khi mức ồn trước và sau cải tạo được đánh giá theo cùng phương pháp " +
  "và điều kiện tương đương (hướng nguồn âm, thời tiết, vị trí đo). Ở vòng sơ khảo, các kịch bản mẫu chỉ là " +
  "kịch bản minh họa độc lập (dataSource: 'simulated'), KHÔNG phải kết quả đo thực tế của phương án cải tạo vừa chọn " +
  "và không thay thế chứng nhận cách âm phòng thí nghiệm hoặc phép đo thiết bị đã hiệu chuẩn.";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function assertValidDb(value: number, fieldName: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(
      `Giá trị ${fieldName} không hợp lệ: phải là số hữu hạn (không nhận NaN/Infinity).`
    );
  }
  if (value < 0) {
    throw new RangeError(
      `Giá trị mức âm ${fieldName} không được âm (nhận được: ${value} dB).`
    );
  }
}

/**
 * Hàm chính QuietVerify: đối chiếu hiệu quả cách âm trước và sau cải tạo.
 *
 * Công thức:
 *   D_before    = OutdoorBefore - IndoorBefore
 *   D_after     = OutdoorAfter - IndoorAfter
 *   Improvement = D_after - D_before
 *   Error       = |PredictedImprovement - Improvement|
 *
 * Việc dùng hiệu số chênh lệch trong/ngoài (D_before, D_after) giúp bù trừ phần nào
 * sự thay đổi của mức ồn bên ngoài giữa hai lần đo trước và sau cải tạo.
 * Không bao giờ tự động chuyển đổi nhãn `simulated` thành dữ liệu đo thực nghiệm.
 */
export function verifyImprovement(input: VerificationInput): VerificationResult {
  if (!input || typeof input !== "object") {
    throw new RangeError("Dữ liệu đầu vào VerificationInput không hợp lệ.");
  }

  assertValidDb(input.outdoorBeforeDb, "outdoorBeforeDb");
  assertValidDb(input.indoorBeforeDb, "indoorBeforeDb");
  assertValidDb(input.outdoorAfterDb, "outdoorAfterDb");
  assertValidDb(input.indoorAfterDb, "indoorAfterDb");

  if (
    typeof input.predictedImprovementDb !== "number" ||
    !Number.isFinite(input.predictedImprovementDb)
  ) {
    throw new RangeError("Mức cải thiện dự tính (predictedImprovementDb) phải là số hữu hạn.");
  }

  if (!VALID_DATA_SOURCES.has(input.dataSource)) {
    throw new RangeError(
      `Nguồn dữ liệu (dataSource) không hợp lệ: "${String(input.dataSource)}".`
    );
  }

  const attenuationBeforeDb = round2(input.outdoorBeforeDb - input.indoorBeforeDb);
  const attenuationAfterDb = round2(input.outdoorAfterDb - input.indoorAfterDb);
  const actualImprovementDb = round2(attenuationAfterDb - attenuationBeforeDb);
  const absoluteErrorDb = round2(Math.abs(input.predictedImprovementDb - actualImprovementDb));

  let relativeStatus: "improved" | "unchanged" | "worsened";
  if (actualImprovementDb > 0.05) {
    relativeStatus = "improved";
  } else if (actualImprovementDb < -0.05) {
    relativeStatus = "worsened";
  } else {
    relativeStatus = "unchanged";
  }

  const chartData: VerificationChartPoint[] = [
    {
      period: "before",
      labelVi: "Trước cải tạo",
      outdoorDb: round2(input.outdoorBeforeDb),
      indoorDb: round2(input.indoorBeforeDb),
      attenuationDb: attenuationBeforeDb
    },
    {
      period: "after",
      labelVi: "Sau cải tạo",
      outdoorDb: round2(input.outdoorAfterDb),
      indoorDb: round2(input.indoorAfterDb),
      attenuationDb: attenuationAfterDb
    }
  ];

  let assessmentVi: string;
  if (relativeStatus === "worsened") {
    assessmentVi =
      `Mức suy giảm âm chênh lệch trong/ngoài giảm đi ${Math.abs(actualImprovementDb)} dB (từ ${attenuationBeforeDb} dB xuống ${attenuationAfterDb} dB), ` +
      `lệch ${absoluteErrorDb} dB so với dự tính ${input.predictedImprovementDb} dB. ` +
      `Cần kiểm tra lại độ kín thi công, nguồn ồn nội bộ trong phòng hoặc điều kiện đo khác biệt.`;
  } else if (relativeStatus === "unchanged") {
    assessmentVi =
      `Chênh lệch âm trong/ngoài gần như không thay đổi (trước: ${attenuationBeforeDb} dB, sau: ${attenuationAfterDb} dB), ` +
      `lệch ${absoluteErrorDb} dB so với dự tính ${input.predictedImprovementDb} dB. ` +
      `Có thể vẫn còn đường truyền âm yếu khác (ví dụ khe hở hoặc mái tôn) chưa được xử lý.`;
  } else if (absoluteErrorDb <= 2) {
    assessmentVi =
      `Chênh lệch âm trong/ngoài tăng ${actualImprovementDb} dB (từ ${attenuationBeforeDb} dB lên ${attenuationAfterDb} dB), ` +
      `khá sát với mức dự tính ${input.predictedImprovementDb} dB (độ lệch ${absoluteErrorDb} dB).`;
  } else {
    assessmentVi =
      `Chênh lệch âm trong/ngoài cải thiện ${actualImprovementDb} dB (từ ${attenuationBeforeDb} dB lên ${attenuationAfterDb} dB), ` +
      `nhưng lệch ${absoluteErrorDb} dB so với dự tính ${input.predictedImprovementDb} dB. ` +
      `Sự chênh lệch có thể đến từ truyền âm gián tiếp, phổ tần thực tế hoặc độ kín khi lắp đặt.`;
  }

  return {
    attenuationBeforeDb,
    attenuationAfterDb,
    actualImprovementDb,
    predictedImprovementDb: round2(input.predictedImprovementDb),
    absoluteErrorDb,
    relativeStatus,
    chartData,
    assessmentVi,
    dataSource: input.dataSource,
    dataSourceLabelVi: DATA_SOURCE_LABELS_VI[input.dataSource],
    disclaimerVi: QUIETVERIFY_DISCLAIMER_VI,
    deviceId: input.deviceId
  };
}

/**
 * Hàm tiện ích so sánh trực tiếp cặp số đo trước và sau cải tạo.
 * Thiết kế sẵn để dễ dàng nhận dữ liệu từ cặp thiết bị QuietBox ở giai đoạn sau.
 */
export function compareBeforeAfter(
  before: { outdoorDb: number; indoorDb: number; measuredAt?: string },
  after: { outdoorDb: number; indoorDb: number; measuredAt?: string },
  predictedImprovementDb: number,
  dataSource: DataSource = "simulated",
  options?: { measurementNote?: string; deviceId?: string }
): VerificationResult {
  return verifyImprovement({
    outdoorBeforeDb: before.outdoorDb,
    indoorBeforeDb: before.indoorDb,
    outdoorAfterDb: after.outdoorDb,
    indoorAfterDb: after.indoorDb,
    predictedImprovementDb,
    dataSource,
    measuredAtBefore: before.measuredAt,
    measuredAtAfter: after.measuredAt,
    measurementNote: options?.measurementNote,
    deviceId: options?.deviceId
  });
}
