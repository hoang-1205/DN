import { describe, expect, it } from "vitest";
import {
  SIMULATED_NOISE_READINGS,
  SIMULATED_STATIONS,
  calculateLAeq,
  generateSimulatedNoiseReadings,
  generateSimulatedStations,
  getDailyStatistics,
  getHourlyStatistics,
  getNoiseLevel,
  getNoiseStatistics,
  getNoisiestHour,
  getQuietestHour,
  getStationStatus,
  getWeeklyStatistics
} from "../src/lib/quietsky";
import type { NoiseReading } from "../src/lib/quietsky";

function makeReading(overrides: Partial<NoiseReading> = {}): NoiseReading {
  return {
    id: "r-1",
    stationId: "ST-LT-01",
    timestamp: "2026-12-31T08:00:00+07:00",
    laeqDb: 60,
    lmaxDb: 68,
    durationSeconds: 900,
    isRainingOrWindy: false,
    qualityFlag: "valid",
    dataSource: "simulated",
    ...overrides
  };
}

describe("QuietMap / QuietLive / QuietTime - Thống kê tiếng ồn (noise)", () => {
  it("tính đúng trung bình năng lượng decibel LAeq (không dùng trung bình cộng thông thường)", () => {
    const readings: NoiseReading[] = [
      makeReading({ id: "r-1", timestamp: "2026-12-31T08:00:00+07:00", laeqDb: 60 }),
      makeReading({ id: "r-2", timestamp: "2026-12-31T08:15:00+07:00", laeqDb: 70 })
    ];

    const laeq = calculateLAeq(readings);
    // 10 * log10((10^6 + 10^7) / 2) = 10 * log10(5.5e6) = 67.4036... dB (khác trung bình cộng 65 dB)
    expect(laeq).toBeCloseTo(67.4, 2);
    expect(laeq).not.toBe(65);
  });

  it("tính đúng LAeq khi các mẫu có thời lượng lấy mẫu khác nhau", () => {
    const readings: NoiseReading[] = [
      makeReading({
        id: "r-1",
        timestamp: "2026-12-31T08:00:00+07:00",
        laeqDb: 60,
        durationSeconds: 900
      }),
      makeReading({
        id: "r-2",
        timestamp: "2026-12-31T08:15:00+07:00",
        laeqDb: 70,
        durationSeconds: 300
      })
    ];

    // 10 * log10((900*10^6 + 300*10^7) / 1200) = 10 * log10(3.25e6) = 65.1188... dB
    const laeq = calculateLAeq(readings);
    expect(laeq).toBeCloseTo(65.12, 2);
  });

  it("trả về trạng thái không đủ dữ liệu (null, không phải 0 dB) khi dữ liệu trống hoặc toàn mẫu lỗi", () => {
    expect(calculateLAeq([])).toBeNull();

    const emptyStats = getNoiseStatistics([]);
    expect(emptyStats.status).toBe("insufficient_data");
    expect(emptyStats.laeqDb).toBeNull();
    expect(emptyStats.lmaxDb).toBeNull();
    expect(emptyStats.levelInfo).toBeNull();

    const invalidOnly = [
      makeReading({ id: "r-bad-1", qualityFlag: "weather_affected", isRainingOrWindy: true }),
      makeReading({
        id: "r-bad-2",
        timestamp: "2026-12-31T08:15:00+07:00",
        qualityFlag: "anomaly"
      })
    ];
    const invalidStats = getNoiseStatistics(invalidOnly);
    expect(invalidStats.status).toBe("insufficient_data");
    expect(invalidStats.laeqDb).toBeNull();
    expect(invalidStats.weatherAffectedCount).toBe(1);
    expect(invalidStats.anomalyCount).toBe(1);
  });

  it("loại bỏ dữ liệu trùng lặp và tách riêng mẫu mưa gió / cờ chất lượng không hợp lệ", () => {
    const readings: NoiseReading[] = [
      makeReading({ id: "r-1", timestamp: "2026-12-31T08:00:00+07:00", laeqDb: 60 }),
      // Mẫu trùng lặp cùng stationId và timestamp
      makeReading({ id: "r-1-dup", timestamp: "2026-12-31T08:00:00+07:00", laeqDb: 90 }),
      // Mẫu mưa gió
      makeReading({
        id: "r-rain",
        timestamp: "2026-12-31T08:15:00+07:00",
        laeqDb: 85,
        isRainingOrWindy: true,
        qualityFlag: "weather_affected"
      }),
      // Mẫu bất thường
      makeReading({
        id: "r-anom",
        timestamp: "2026-12-31T08:30:00+07:00",
        laeqDb: 95,
        qualityFlag: "anomaly"
      })
    ];

    const stats = getNoiseStatistics(readings);
    expect(stats.status).toBe("ok");
    expect(stats.validSampleCount).toBe(1);
    expect(stats.duplicateRemovedCount).toBe(1);
    expect(stats.weatherAffectedCount).toBe(1);
    expect(stats.anomalyCount).toBe(1);
    expect(stats.laeqDb).toBe(60);
  });

  it("cấm trộn dữ liệu mô phỏng với dữ liệu đo thật nếu không lọc riêng theo nguồn", () => {
    const mixedReadings: NoiseReading[] = [
      makeReading({ id: "sim-1", timestamp: "2026-12-31T08:00:00+07:00", dataSource: "simulated" }),
      makeReading({
        id: "exp-1",
        timestamp: "2026-12-31T08:15:00+07:00",
        dataSource: "experimental"
      })
    ];

    expect(() => getNoiseStatistics(mixedReadings)).toThrow();

    // Khi lọc riêng theo dataSource thì hoạt động bình thường
    const simOnly = getNoiseStatistics(mixedReadings, { dataSource: "simulated" });
    expect(simOnly.validSampleCount).toBe(1);
    expect(simOnly.dataSourcesPresent).toEqual(["simulated"]);
  });

  it("phân loại đúng màu hiển thị tại tất cả các giá trị biên (55, 65, 75 dB)", () => {
    expect(getNoiseLevel(0).color).toBe("green");
    expect(getNoiseLevel(54.99).color).toBe("green");
    expect(getNoiseLevel(55).color).toBe("yellow");
    expect(getNoiseLevel(64.99).color).toBe("yellow");
    expect(getNoiseLevel(65).color).toBe("orange");
    expect(getNoiseLevel(74.99).color).toBe("orange");
    expect(getNoiseLevel(75).color).toBe("red");
    expect(getNoiseLevel(92).color).toBe("red");

    expect(() => getNoiseLevel(Number.NaN)).toThrow(RangeError);
    expect(() => getNoiseLevel(-1)).toThrow(RangeError);
  });

  it("xác định đúng trạng thái mất kết nối khi trạm không cập nhật quá 5 phút", () => {
    const station = SIMULATED_STATIONS[0]; // lastUpdatedAt: 2026-12-31T23:45:00+07:00
    expect(getStationStatus(station, "2026-12-31T23:49:00+07:00")).toBe("online");
    expect(getStationStatus(station, "2026-12-31T23:51:00+07:00")).toBe("offline");
  });

  it("kiểm tra tập dữ liệu mô phỏng có đúng 4 trạm, 2.688 mẫu, nhãn simulated và thống kê giờ/ngày/múi giờ VN", () => {
    expect(SIMULATED_STATIONS).toHaveLength(4);
    expect(SIMULATED_NOISE_READINGS).toHaveLength(2688);
    expect(SIMULATED_STATIONS.every((s) => s.dataSource === "simulated")).toBe(true);
    expect(SIMULATED_NOISE_READINGS.every((r) => r.dataSource === "simulated")).toBe(true);

    const st1Readings = SIMULATED_NOISE_READINGS.filter((r) => r.stationId === "ST-LT-01");
    expect(st1Readings).toHaveLength(672); // 7 ngày * 96 mẫu/ngày

    const daily = getDailyStatistics(st1Readings);
    expect(daily).toHaveLength(7);

    const noisiest = getNoisiestHour(st1Readings);
    const quietest = getQuietestHour(st1Readings);
    expect(noisiest).not.toBeNull();
    expect(quietest).not.toBeNull();
    expect((noisiest?.laeqDb ?? 0)).toBeGreaterThan(quietest?.laeqDb ?? 0);

    // Kiểm tra quy đổi múi giờ UTC -> Asia/Ho_Chi_Minh (+07:00):
    // 2026-12-30T17:30:00Z tương ứng 00:30 ngày 2026-12-31 tại Việt Nam
    const utcReading = makeReading({
      id: "utc-1",
      timestamp: "2026-12-30T17:30:00Z",
      laeqDb: 58
    });
    const hourly = getHourlyStatistics([utcReading]);
    expect(hourly[0].sampleCount).toBe(1);
    expect(hourly[0].hourLabel).toBe("00:00");
    const dailyUtc = getDailyStatistics([utcReading]);
    expect(dailyUtc[0].date).toBe("2026-12-31");
  });

  it("hỗ trợ sinh dữ liệu mô phỏng cho tháng 01/2027, không báo offline giả và xử lý đúng ranh giới giao thừa theo giờ Việt Nam", () => {
    const jan2027Readings = generateSimulatedNoiseReadings(20261231, {
      referenceEndDate: "2027-01-15",
      days: 7
    });
    expect(jan2027Readings).toHaveLength(2688);
    expect(jan2027Readings.every((r) => r.dataSource === "simulated")).toBe(true);

    const daily = getDailyStatistics(jan2027Readings, { stationId: "ST-LT-01" });
    expect(daily[0].date).toBe("2027-01-09");
    expect(daily[daily.length - 1].date).toBe("2027-01-15");

    const weekly = getWeeklyStatistics(jan2027Readings, { stationId: "ST-LT-01" });
    expect(weekly.length).toBeGreaterThanOrEqual(1);

    const janStations = generateSimulatedStations("2027-01-15T10:00:00+07:00");
    // Không truyền referenceTimeIso -> giữ nguyên trạng thái mô phỏng, không bị báo offline hàng loạt
    expect(getStationStatus(janStations[0])).toBe("online");
    expect(getStationStatus(janStations[0], "2027-01-15T10:04:00+07:00")).toBe("online");
    expect(getStationStatus(janStations[0], "2027-01-15T10:06:00+07:00")).toBe("offline");

    // Ranh giới giao thừa 2026 -> 2027 theo UTC+7:
    // 2026-12-31T16:59:59Z = 23:59:59 ngày 2026-12-31 (VN)
    // 2026-12-31T17:00:00Z = 00:00:00 ngày 2027-01-01 (VN)
    const boundaryReadings: NoiseReading[] = [
      makeReading({ id: "b1", timestamp: "2026-12-31T16:59:59Z", laeqDb: 60 }),
      makeReading({ id: "b2", timestamp: "2026-12-31T17:00:00Z", laeqDb: 62 })
    ];
    const boundaryDaily = getDailyStatistics(boundaryReadings);
    expect(boundaryDaily.map((d) => d.date)).toEqual(["2026-12-31", "2027-01-01"]);
  });

  it("phát hiện trùng lặp khác định dạng múi giờ, khoảng đo chồng lấn và xử lý ổn định tập dữ liệu lớn (20.000 mẫu)", () => {
    const overlappingAndDup: NoiseReading[] = [
      makeReading({ id: "o1", timestamp: "2026-12-31T08:00:00+07:00", durationSeconds: 900, laeqDb: 60 }),
      // Trùng đúng thời điểm với o1 nhưng ghi dạng UTC Z
      makeReading({ id: "o1-utc", timestamp: "2026-12-31T01:00:00Z", durationSeconds: 900, laeqDb: 80 }),
      // Chồng lấn với o1 (bắt đầu 08:05 trong khi o1 kéo dài đến 08:15)
      makeReading({ id: "o2", timestamp: "2026-12-31T08:05:00+07:00", durationSeconds: 900, laeqDb: 64 })
    ];
    const overlapStats = getNoiseStatistics(overlappingAndDup);
    expect(overlapStats.duplicateRemovedCount).toBe(1);
    expect(overlapStats.validSampleCount).toBe(2);
    expect(overlapStats.overlappingIntervalCount).toBe(1);

    // Dữ liệu lớn 20.000 mẫu (không gây lỗi tràn ngăn xếp Math.max(...arr))
    const startMs = Date.parse("2027-01-01T00:00:00+07:00");
    const largeSet: NoiseReading[] = Array.from({ length: 20_000 }, (_, i) =>
      makeReading({
        id: `lg-${i}`,
        stationId: `ST-LT-0${(i % 4) + 1}`,
        timestamp: new Date(startMs + Math.floor(i / 4) * 900_000).toISOString(),
        laeqDb: 55 + (i % 20),
        lmaxDb: 65 + (i % 20)
      })
    );
    const largeStats = getNoiseStatistics(largeSet);
    expect(largeStats.status).toBe("ok");
    expect(largeStats.validSampleCount).toBe(20_000);
    expect(largeStats.lmaxDb).toBe(84);
  });

  it("đếm đúng các mẫu biên bằng 65 dBA (Bình Sơn 11:00, Lộc An 17:45, Cẩm Đường 19:45) và hỗ trợ lọc theo ngày", () => {
    const readings30d = generateSimulatedNoiseReadings(20261231, {
      referenceEndDate: "2026-12-31",
      days: 30
    });

    const boundaryCases: Array<{ stationId: string; timestamp: string; hour: number }> = [
      { stationId: "ST-LT-01", timestamp: "2026-12-31T11:00:00+07:00", hour: 11 },
      { stationId: "ST-LT-02", timestamp: "2026-12-31T17:45:00+07:00", hour: 17 },
      { stationId: "ST-LT-04", timestamp: "2026-12-31T19:45:00+07:00", hour: 19 }
    ];

    for (const tc of boundaryCases) {
      const sample = readings30d.find(
        (r) => r.stationId === tc.stationId && r.timestamp === tc.timestamp
      );
      expect(sample).toBeDefined();
      expect(sample!.laeqDb).toBe(65);
      expect(sample!.qualityFlag).toBe("valid");

      // Kiểm tra đơn lẻ mẫu đúng 65 dBA phải được tính là đạt ngưỡng (>= 65)
      const singleStats = getNoiseStatistics([sample!]);
      expect(singleStats.exceedanceCount).toBe(1);

      // Kiểm tra lọc theo trạm và ngày khớp giữa thống kê tổng ngày và tổng các giờ
      const dayStats = getNoiseStatistics(readings30d, {
        stationId: tc.stationId,
        date: "2026-12-31"
      });
      const hourlyStats = getHourlyStatistics(readings30d, {
        stationId: tc.stationId,
        date: "2026-12-31"
      });
      const sumHourlyExceedance = hourlyStats.reduce((sum, h) => sum + h.exceedanceCount, 0);
      expect(dayStats.exceedanceCount).toBe(sumHourlyExceedance);
      expect(hourlyStats[tc.hour].exceedanceCount).toBeGreaterThanOrEqual(1);
    }

    // Lọc khoảng ngày qua ranh giới tháng/năm
    const rangeStats = getDailyStatistics(readings30d, {
      stationId: "ST-LT-01",
      startDate: "2026-12-25",
      endDate: "2026-12-31"
    });
    expect(rangeStats).toHaveLength(7);
    expect(rangeStats[0].date).toBe("2026-12-25");
    expect(rangeStats[6].date).toBe("2026-12-31");

    // Ngày không có dữ liệu trả về insufficient_data
    const missingDay = getNoiseStatistics(readings30d, {
      stationId: "ST-LT-01",
      date: "2027-01-05"
    });
    expect(missingDay.status).toBe("insufficient_data");
    expect(missingDay.laeqDb).toBeNull();
  });
});
