import { describe, expect, it } from "vitest";
import {
  BENCHMARK_HOME_SCENARIO,
  MAX_BUILDING_COMPONENTS,
  METAL_ROOF_HOME_SCENARIO,
  SCHOOL_CLASSROOM_SCENARIO,
  analyzeWeakPoints,
  calculateSoundReduction,
  simulateHome
} from "../src/lib/quietsky";
import type { HomeModel } from "../src/lib/quietsky";

describe("QuietTwin - Mô phỏng âm học số (acoustics)", () => {
  it("tính đúng R_total và mức ồn trong nhà ước tính cho kịch bản chuẩn (tường 10m²/45dB, cửa sổ 2m²/25dB, khe 0.01m²/0dB)", () => {
    const result = simulateHome(BENCHMARK_HOME_SCENARIO);

    // Kết quả lý thuyết theo công thức truyền năng lượng âm: 28.58 dB (~28.6 dB)
    expect(result.compositeSoundReductionDb).toBeCloseTo(28.58, 1);
    expect(result.totalAreaSqm).toBeCloseTo(12.01, 2);
    expect(result.estimatedIndoorNoiseDb).toBeCloseTo(75 - 28.58, 1);
    expect(result.dataSource).toBe("simulated");
    expect(result.disclaimerVi).toContain("Ước tính minh họa");
    expect(result.visualModel).toHaveLength(3);
  });

  it("xác định đúng bộ phận có mức đóng góp truyền âm lớn nhất là khe hở 0.01 m²", () => {
    const breakdown = analyzeWeakPoints(BENCHMARK_HOME_SCENARIO.components);
    const gap = breakdown.find((c) => c.type === "gap");

    expect(gap).toBeDefined();
    expect(gap?.isWeakestPoint).toBe(true);
    // Khe 0.01 m² (R = 0 dB) đóng góp khoảng 60.09% tổng năng lượng truyền âm
    expect(gap?.energySharePercent).toBeGreaterThan(59);
    expect(gap?.energySharePercent).toBeLessThan(61);

    const totalPercent = breakdown.reduce((sum, item) => sum + item.energySharePercent, 0);
    expect(totalPercent).toBeCloseTo(100, 0);
  });

  it("không cộng tuyến tính dB: R_total luôn nhỏ hơn hoặc bằng R lớn nhất và lớn hơn hoặc bằng R nhỏ nhất", () => {
    const r = calculateSoundReduction(METAL_ROOF_HOME_SCENARIO.components);
    const minR = Math.min(...METAL_ROOF_HOME_SCENARIO.components.map((c) => c.soundReductionDb));
    const maxR = Math.max(...METAL_ROOF_HOME_SCENARIO.components.map((c) => c.soundReductionDb));

    expect(r).toBeGreaterThanOrEqual(minR);
    expect(r).toBeLessThanOrEqual(maxR);
  });

  it("hỗ trợ mô phỏng phòng học (school) và nhà mái tôn kèm giải thích tiếng Việt", () => {
    const schoolResult = simulateHome(SCHOOL_CLASSROOM_SCENARIO);
    expect(schoolResult.explanationVi).toContain("phòng học");
    expect(schoolResult.priorityComponents[0].componentId).toBe("school-gap");

    const metalRoofResult = simulateHome(METAL_ROOF_HOME_SCENARIO);
    expect(metalRoofResult.explanationVi).toContain("mái tôn");
  });

  it("báo lỗi khi diện tích âm hoặc bằng 0", () => {
    const zeroAreaHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "w1", type: "wall", label: "Tường", areaSqm: 0, soundReductionDb: 45 }
      ]
    };
    const negativeAreaHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "w1", type: "wall", label: "Tường", areaSqm: -5, soundReductionDb: 45 }
      ]
    };

    expect(() => simulateHome(zeroAreaHome)).toThrow(RangeError);
    expect(() => simulateHome(negativeAreaHome)).toThrow(RangeError);
  });

  it("báo lỗi khi đầu vào chứa NaN, Infinity hoặc mảng cấu kiện rỗng", () => {
    const nanAreaHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "w1", type: "wall", label: "Tường", areaSqm: Number.NaN, soundReductionDb: 45 }
      ]
    };
    const infRHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "w1", type: "wall", label: "Tường", areaSqm: 10, soundReductionDb: Number.POSITIVE_INFINITY }
      ]
    };
    const nanOutdoorHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      outdoorNoiseDb: Number.NaN
    };
    const emptyHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: []
    };

    expect(() => simulateHome(nanAreaHome)).toThrow(RangeError);
    expect(() => simulateHome(infRHome)).toThrow(RangeError);
    expect(() => simulateHome(nanOutdoorHome)).toThrow(RangeError);
    expect(() => simulateHome(emptyHome)).toThrow(RangeError);
  });

  it("không làm đột biến dữ liệu HomeModel đầu vào và chặn danh sách cấu kiện quá lớn", () => {
    const frozenHome: HomeModel = Object.freeze({
      ...BENCHMARK_HOME_SCENARIO,
      components: Object.freeze(
        BENCHMARK_HOME_SCENARIO.components.map((c) => Object.freeze({ ...c }))
      ) as HomeModel["components"]
    });
    const beforeSnapshot = JSON.stringify(frozenHome);

    const result = simulateHome(frozenHome);
    expect(result.compositeSoundReductionDb).toBeCloseTo(28.58, 1);
    expect(JSON.stringify(frozenHome)).toBe(beforeSnapshot);

    // Chặn đầu vào quá lớn vượt MAX_BUILDING_COMPONENTS để tránh treo trình duyệt
    const oversizedHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: Array.from({ length: MAX_BUILDING_COMPONENTS + 1 }, (_, i) => ({
        id: `c-${i}`,
        type: "wall" as const,
        label: `Tường ${i}`,
        areaSqm: 1,
        soundReductionDb: 40
      }))
    };
    expect(() => simulateHome(oversizedHome)).toThrow(RangeError);
  });

  it("chặn mã cấu kiện trùng (tránh cộng trùng diện tích) và giá trị vượt ngưỡng hợp lý", () => {
    const duplicateIdHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "wall-1", type: "wall", label: "Tường 1", areaSqm: 10, soundReductionDb: 45 },
        { id: "wall-1", type: "wall", label: "Tường trùng", areaSqm: 10, soundReductionDb: 45 }
      ]
    };
    expect(() => simulateHome(duplicateIdHome)).toThrow(RangeError);

    const hugeAreaHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "wall-huge", type: "wall", label: "Tường quá lớn", areaSqm: 200_000, soundReductionDb: 45 }
      ]
    };
    expect(() => simulateHome(hugeAreaHome)).toThrow(RangeError);

    const hugeRHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      components: [
        { id: "wall-r", type: "wall", label: "Tường R quá lớn", areaSqm: 10, soundReductionDb: 200 }
      ]
    };
    expect(() => simulateHome(hugeRHome)).toThrow(RangeError);

    const hugeOutdoorHome: HomeModel = {
      ...BENCHMARK_HOME_SCENARIO,
      outdoorNoiseDb: 250
    };
    expect(() => simulateHome(hugeOutdoorHome)).toThrow(RangeError);
  });
});
