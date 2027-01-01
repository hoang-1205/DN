import { describe, expect, it } from "vitest";
import {
  SIMULATED_FLIGHT_SCHEDULES,
  analyzeQuietFlightHours,
  generateSimulatedFlightSchedules,
  generateSimulatedNoiseReadings,
  getFlightStatistics,
  getFlightsByArea,
  getFlightsByDate,
  getFlightsByHour
} from "../src/lib/quietsky";
import type { FlightSchedule, NoiseReading } from "../src/lib/quietsky";

describe("QuietFlight - Lịch bay mô phỏng (flights)", () => {
  it("có ít nhất 26 chuyến bay giả lập trong ngày và toàn bộ mang nhãn simulated (Hãng A / Hãng B)", () => {
    expect(SIMULATED_FLIGHT_SCHEDULES.length).toBeGreaterThanOrEqual(26);
    expect(SIMULATED_FLIGHT_SCHEDULES.every((f) => f.dataSource === "simulated")).toBe(true);
    expect(
      SIMULATED_FLIGHT_SCHEDULES.every((f) => f.airline === "Hãng A" || f.airline === "Hãng B")
    ).toBe(true);
  });

  it("lọc đúng lịch bay theo mã khu vực hoặc từ khóa tên khu vực", () => {
    const byId = getFlightsByArea(SIMULATED_FLIGHT_SCHEDULES, "ST-LT-01");
    expect(byId.length).toBeGreaterThan(0);
    expect(byId.every((f) => f.affectedAreaIds.includes("ST-LT-01"))).toBe(true);

    const byName = getFlightsByArea(SIMULATED_FLIGHT_SCHEDULES, "Lộc An");
    expect(byName.length).toBeGreaterThan(0);
    expect(
      byName.every((f) => f.affectedAreaNames.some((n) => n.toLowerCase().includes("lộc an")))
    ).toBe(true);
  });

  it("lọc đúng lịch bay theo khung giờ Việt Nam và xử lý quy đổi từ UTC sang Asia/Ho_Chi_Minh", () => {
    const morningPeak = getFlightsByHour(SIMULATED_FLIGHT_SCHEDULES, 7, 9);
    expect(morningPeak.length).toBeGreaterThan(0);

    // Chuyến bay ghi theo giờ UTC: 2026-12-31T01:15:00Z = 08:15 giờ Việt Nam (+07:00)
    const utcFlight: FlightSchedule = {
      id: "FL-UTC-TEST",
      flightCode: "QS-A999",
      airline: "Hãng A",
      scheduledTime: "2026-12-31T01:15:00Z",
      operationType: "departure",
      affectedAreaIds: ["ST-LT-01"],
      affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"],
      dataSource: "simulated"
    };

    expect(getFlightsByHour([utcFlight], 8)).toHaveLength(1);
    expect(getFlightsByHour([utcFlight], 1)).toHaveLength(0);

    // Báo lỗi khi khung giờ không hợp lệ
    expect(() => getFlightsByHour(SIMULATED_FLIGHT_SCHEDULES, -1)).toThrow(RangeError);
    expect(() => getFlightsByHour(SIMULATED_FLIGHT_SCHEDULES, 18, 10)).toThrow(RangeError);
  });

  it("thống kê đầy đủ số chuyến theo giờ, theo khu vực, khung giờ đông nhất và ít chuyến nhất", () => {
    const stats = getFlightStatistics(SIMULATED_FLIGHT_SCHEDULES);

    expect(stats.totalFlights).toBe(SIMULATED_FLIGHT_SCHEDULES.length);
    expect(stats.departures + stats.arrivals).toBe(stats.totalFlights);
    expect(stats.byHour).toHaveLength(24);
    expect(stats.byArea.length).toBe(4);
    expect(stats.busiestHours.length).toBeGreaterThan(0);
    expect(stats.quietestHours.length).toBeGreaterThan(0);
    expect(stats.timezone).toBe("Asia/Ho_Chi_Minh");
    expect(stats.dataSource).toBe("simulated");
    expect(stats.disclaimerVi).toContain("mô phỏng");
  });

  it("hỗ trợ sinh lịch bay mô phỏng theo ngày trong tháng 01/2027 và báo lỗi khi ngày sai định dạng", () => {
    const janFlights = generateSimulatedFlightSchedules("2027-01-15");
    expect(janFlights).toHaveLength(26);
    expect(janFlights.every((f) => f.scheduledTime.startsWith("2027-01-15T"))).toBe(true);
    expect(janFlights.every((f) => f.dataSource === "simulated")).toBe(true);

    expect(() => generateSimulatedFlightSchedules("15/01/2027")).toThrow(RangeError);
  });

  it("lọc đúng lịch bay theo ngày theo múi giờ Việt Nam (kể cả qua ranh giới UTC)", () => {
    const decFlights = generateSimulatedFlightSchedules("2026-12-31");
    const janFlights = generateSimulatedFlightSchedules("2027-01-01");
    const combined = [...decFlights, ...janFlights];

    expect(getFlightsByDate(combined, "2026-12-31")).toHaveLength(26);
    expect(getFlightsByDate(combined, "2027-01-01")).toHaveLength(26);
    expect(getFlightsByDate(combined, "2027-01-02")).toHaveLength(0);
    expect(getFlightsByDate(combined, "")).toHaveLength(0);

    // 2026-12-31T17:15:00Z = 00:15 ngày 2027-01-01 giờ Việt Nam
    const nyeUtcFlight: FlightSchedule = {
      id: "FL-NYE",
      flightCode: "QS-A888",
      airline: "Hãng A",
      scheduledTime: "2026-12-31T17:15:00Z",
      operationType: "arrival",
      affectedAreaIds: ["ST-LT-01"],
      affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"],
      dataSource: "simulated"
    };
    expect(getFlightsByDate([nyeUtcFlight], "2027-01-01")).toHaveLength(1);
    expect(getFlightsByDate([nyeUtcFlight], "2026-12-31")).toHaveLength(0);
  });

  it("xếp giờ yên/ồn theo LAeq của trạm (Bình Sơn 31/12/2026: 06:00 có 1 chuyến 58,16 dBA yên hơn 09:00 có 0 chuyến 69,09 dBA)", () => {
    const readings30d = generateSimulatedNoiseReadings(20261231, {
      referenceEndDate: "2026-12-31",
      days: 30
    });

    const result = analyzeQuietFlightHours(readings30d, SIMULATED_FLIGHT_SCHEDULES, {
      stationId: "ST-LT-01",
      date: "2026-12-31",
      audience: "residential",
      referenceTimeIso: "2026-12-31T06:00:00+07:00"
    });

    expect(result.status).toBe("ok");
    expect(result.timezone).toBe("Asia/Ho_Chi_Minh");
    expect(result.dataSource).toBe("simulated");
    expect(result.disclaimerVi).toContain("mô phỏng");
    expect(result.totalFlights).toBeGreaterThan(0);
    expect(result.departures + result.arrivals).toBe(result.totalFlights);
    expect(result.nextFlight?.flightCode).toBe("QS-A101");

    const h06 = result.rankedHours.find((h) => h.hour === 6);
    const h09 = result.rankedHours.find((h) => h.hour === 9);
    expect(h06).toBeDefined();
    expect(h09).toBeDefined();
    expect(h06!.flightCount).toBe(1);
    expect(h06!.laeqDb).toBeCloseTo(58.16, 2);
    expect(h09!.flightCount).toBe(0);
    expect(h09!.laeqDb).toBeCloseTo(69.09, 2);
    expect(result.rankedHours.indexOf(h06!)).toBeLessThan(result.rankedHours.indexOf(h09!));
    expect(result.quietestHours.some((h) => h.hour === 6)).toBe(true);
    expect(result.quietestHours.some((h) => h.hour === 9)).toBe(false);
  });

  it("phân biệt gợi ý trường học và người dân, loại bỏ mẫu mưa gió/lỗi và xử lý không đủ dữ liệu", () => {
    const readings30d = generateSimulatedNoiseReadings(20261231, {
      referenceEndDate: "2026-12-31",
      days: 30
    });

    const schoolRes = analyzeQuietFlightHours(readings30d, SIMULATED_FLIGHT_SCHEDULES, {
      stationId: "ST-LT-02",
      date: "2026-12-31",
      audience: "school"
    });
    expect(schoolRes.status).toBe("ok");
    expect(schoolRes.hourRange).toEqual({ startHour: 7, endHour: 17 });
    expect(schoolRes.recommendationsVi.quietTitleVi).toContain("kiểm tra");

    const residentRes = analyzeQuietFlightHours(readings30d, SIMULATED_FLIGHT_SCHEDULES, {
      stationId: "ST-LT-01",
      date: "2026-12-31",
      audience: "residential"
    });
    expect(residentRes.hourRange).toEqual({ startHour: 6, endHour: 22 });
    expect(residentRes.recommendationsVi.quietTitleVi).toContain("nghỉ ngơi");

    // Khi toàn bộ mẫu bị ảnh hưởng thời tiết/lỗi -> insufficient_data
    const badOnly: NoiseReading[] = [
      {
        id: "bad-weather",
        stationId: "ST-LT-01",
        timestamp: "2026-12-31T08:00:00+07:00",
        laeqDb: 82,
        lmaxDb: 90,
        durationSeconds: 900,
        isRainingOrWindy: true,
        qualityFlag: "weather_affected",
        dataSource: "simulated"
      }
    ];
    const emptyRes = analyzeQuietFlightHours(badOnly, SIMULATED_FLIGHT_SCHEDULES, {
      stationId: "ST-LT-01",
      date: "2026-12-31"
    });
    expect(emptyRes.status).toBe("insufficient_data");
    expect(emptyRes.rankedHours).toHaveLength(0);
    expect(emptyRes.quietestHours).toHaveLength(0);
    expect(emptyRes.noisiestHours).toHaveLength(0);
  });
});
