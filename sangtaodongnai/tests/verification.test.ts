import { describe, expect, it } from "vitest";
import {
  DEMO_VERIFICATION_SCENARIO,
  compareBeforeAfter,
  verifyImprovement
} from "../src/lib/quietsky";

describe("QuietVerify - Đối chiếu trước và sau cải tạo (verification)", () => {
  it("tính đúng kịch bản mẫu chuẩn (ngoài 75/trong 53 trước; ngoài 75/trong 45 sau; dự tính 10 dB)", () => {
    const result = verifyImprovement(DEMO_VERIFICATION_SCENARIO);

    expect(result.attenuationBeforeDb).toBe(22);
    expect(result.attenuationAfterDb).toBe(30);
    expect(result.actualImprovementDb).toBe(8);
    expect(result.absoluteErrorDb).toBe(2);
    expect(result.relativeStatus).toBe("improved");
    expect(result.dataSource).toBe("simulated");
    expect(result.dataSourceLabelVi).toContain("mô phỏng");
    expect(result.chartData).toHaveLength(2);
  });

  it("tính đúng khi mức ồn ngoài nhà thay đổi giữa hai lần đo trước và sau cải tạo", () => {
    // Trước: ngoài 70, trong 50 => D_before = 20 dB
    // Sau: ngoài 82 (ồn hơn 12 dB), trong 54 => D_after = 28 dB
    // Cải thiện thực chất = 28 - 20 = +8 dB dù mức trong nhà tăng từ 50 lên 54!
    const result = compareBeforeAfter(
      { outdoorDb: 70, indoorDb: 50 },
      { outdoorDb: 82, indoorDb: 54 },
      9,
      "simulated"
    );

    expect(result.attenuationBeforeDb).toBe(20);
    expect(result.attenuationAfterDb).toBe(28);
    expect(result.actualImprovementDb).toBe(8);
    expect(result.absoluteErrorDb).toBe(1);
    expect(result.relativeStatus).toBe("improved");
  });

  it("xử lý đúng trường hợp kết quả cải thiện âm (hiệu quả suy giảm sau cải tạo)", () => {
    const result = verifyImprovement({
      outdoorBeforeDb: 75,
      indoorBeforeDb: 48, // D_before = 27 dB
      outdoorAfterDb: 74,
      indoorAfterDb: 50, // D_after = 24 dB => Improvement = -3 dB
      predictedImprovementDb: 6,
      dataSource: "experimental",
      deviceId: "QUIETBOX-PROTO-01"
    });

    expect(result.attenuationBeforeDb).toBe(27);
    expect(result.attenuationAfterDb).toBe(24);
    expect(result.actualImprovementDb).toBe(-3);
    expect(result.absoluteErrorDb).toBe(9);
    expect(result.relativeStatus).toBe("worsened");
    expect(result.dataSource).toBe("experimental");
    expect(result.deviceId).toBe("QUIETBOX-PROTO-01");
  });

  it("giữ nguyên nhãn nguồn dữ liệu và báo lỗi khi đầu vào chứa NaN/Infinity/số âm", () => {
    const officialResult = verifyImprovement({
      ...DEMO_VERIFICATION_SCENARIO,
      dataSource: "official"
    });
    expect(officialResult.dataSource).toBe("official");
    expect(officialResult.dataSourceLabelVi).toContain("chính thức");

    expect(() =>
      verifyImprovement({
        ...DEMO_VERIFICATION_SCENARIO,
        outdoorBeforeDb: Number.NaN
      })
    ).toThrow(RangeError);

    expect(() =>
      verifyImprovement({
        ...DEMO_VERIFICATION_SCENARIO,
        indoorAfterDb: -5
      })
    ).toThrow(RangeError);

    expect(() =>
      verifyImprovement({
        ...DEMO_VERIFICATION_SCENARIO,
        predictedImprovementDb: Number.POSITIVE_INFINITY
      })
    ).toThrow(RangeError);
  });

  it("từ chối đầu vào chưa đủ dữ liệu (thiếu predictedImprovementDb hoặc dataSource không hợp lệ) và không tự mặc định 10 dB", () => {
    expect(() =>
      verifyImprovement({
        ...DEMO_VERIFICATION_SCENARIO,
        predictedImprovementDb: Number.NaN
      })
    ).toThrow(RangeError);

    expect(() =>
      verifyImprovement({
        ...DEMO_VERIFICATION_SCENARIO,
        dataSource: "unknown" as unknown as "simulated"
      })
    ).toThrow(RangeError);

    const demoResult = verifyImprovement(DEMO_VERIFICATION_SCENARIO);
    expect(demoResult.disclaimerVi).toContain("kịch bản minh họa độc lập");
  });
});
