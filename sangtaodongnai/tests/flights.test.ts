import { describe, expect, it } from "vitest";
import {
  SIMULATED_FLIGHT_SCHEDULES,
  generateSimulatedFlightSchedules,
  getFlightStatistics,
  getFlightsByArea,
  getFlightsByHour
} from "../src/lib/quietsky";
import type { FlightSchedule } from "../src/lib/quietsky";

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
});
