import { getVietnamDateTimeParts, VIETNAM_TIMEZONE } from "./noise";
import type {
  AreaFlightStat,
  FlightSchedule,
  FlightStatistics,
  HourlyFlightStat
} from "./types";

export const QUIETFLIGHT_DISCLAIMER_VI =
  "Cảnh báo: Đây là lịch bay mô phỏng (Hãng A, Hãng B) dùng để minh họa cho vòng sơ khảo, " +
  "KHÔNG phải lịch bay khai thác chính thức hay dự báo đường bay điều hành hàng không. " +
  "Hướng bay và lịch bay thực tế có thể thay đổi theo gió, thời tiết hoặc điều hành bay. " +
  "Không suy diễn rằng nhiều chuyến bay hơn chắc chắn tạo ra mức ồn cao hơn theo tỷ lệ cố định.";

/**
 * Lọc danh sách chuyến bay theo mã khu vực/trạm (ví dụ "ST-LT-01")
 * hoặc từ khóa tên khu vực (không phân biệt chữ hoa/thường).
 */
export function getFlightsByArea(
  flights: readonly FlightSchedule[],
  areaQuery: string
): FlightSchedule[] {
  const normalizedQuery = areaQuery.trim().toLowerCase();
  if (normalizedQuery === "") {
    return [...flights];
  }

  return flights.filter((flight) => {
    const matchId = flight.affectedAreaIds.some(
      (id) => id.toLowerCase() === normalizedQuery
    );
    const matchName = flight.affectedAreaNames.some((name) =>
      name.toLowerCase().includes(normalizedQuery)
    );
    return matchId || matchName;
  });
}

/**
 * Lọc danh sách chuyến bay theo khung giờ Việt Nam (Asia/Ho_Chi_Minh, 0–23).
 * - Nếu chỉ truyền `startHour`: lấy các chuyến trong đúng giờ đó.
 * - Nếu truyền cả `startHour` và `endHour` (bao gồm cả hai đầu mút): lấy các chuyến từ `startHour` đến `endHour`.
 */
export function getFlightsByHour(
  flights: readonly FlightSchedule[],
  startHour: number,
  endHour: number = startHour
): FlightSchedule[] {
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour < 0 ||
    startHour > 23 ||
    endHour < 0 ||
    endHour > 23 ||
    startHour > endHour
  ) {
    throw new RangeError(
      `Khung giờ lọc chuyến bay không hợp lệ: startHour=${startHour}, endHour=${endHour} (cần số nguyên 0..23 và startHour <= endHour).`
    );
  }

  return flights.filter((flight) => {
    const dt = getVietnamDateTimeParts(flight.scheduledTime);
    if (!dt) return false;
    return dt.hour >= startHour && dt.hour <= endHour;
  });
}

/**
 * Thống kê lịch bay mô phỏng theo giờ (Asia/Ho_Chi_Minh), theo khu vực,
 * xác định khung giờ có nhiều chuyến nhất và ít chuyến nhất.
 */
export function getFlightStatistics(
  flights: readonly FlightSchedule[]
): FlightStatistics {
  const hourlyMap = new Map<number, { count: number; departures: number; arrivals: number }>();
  for (let h = 0; h < 24; h++) {
    hourlyMap.set(h, { count: 0, departures: 0, arrivals: 0 });
  }

  const areaMap = new Map<string, { areaName: string; count: number }>();
  let departures = 0;
  let arrivals = 0;

  for (const flight of flights) {
    const dt = getVietnamDateTimeParts(flight.scheduledTime);
    if (!dt) continue;

    if (flight.operationType === "departure") {
      departures += 1;
    } else {
      arrivals += 1;
    }

    const hourBucket = hourlyMap.get(dt.hour);
    if (hourBucket) {
      hourBucket.count += 1;
      if (flight.operationType === "departure") {
        hourBucket.departures += 1;
      } else {
        hourBucket.arrivals += 1;
      }
    }

    for (let i = 0; i < flight.affectedAreaIds.length; i++) {
      const areaId = flight.affectedAreaIds[i];
      const areaName = flight.affectedAreaNames[i] ?? areaId;
      const existing = areaMap.get(areaId);
      if (existing) {
        existing.count += 1;
      } else {
        areaMap.set(areaId, { areaName, count: 1 });
      }
    }
  }

  const byHour: HourlyFlightStat[] = Array.from(hourlyMap.entries()).map(
    ([hour, stats]) => ({
      hour,
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
      count: stats.count,
      departures: stats.departures,
      arrivals: stats.arrivals
    })
  );

  const byArea: AreaFlightStat[] = Array.from(areaMap.entries())
    .map(([areaId, info]) => ({
      areaId,
      areaName: info.areaName,
      count: info.count
    }))
    .sort((a, b) => b.count - a.count);

  const activeHours = byHour.filter((h) => h.count > 0);
  const maxCount = activeHours.length > 0 ? Math.max(...activeHours.map((h) => h.count)) : 0;
  const minActiveCount =
    activeHours.length > 0 ? Math.min(...activeHours.map((h) => h.count)) : 0;

  const busiestHours = maxCount > 0 ? activeHours.filter((h) => h.count === maxCount) : [];
  const quietestHours =
    minActiveCount > 0 ? activeHours.filter((h) => h.count === minActiveCount) : [];

  return {
    totalFlights: departures + arrivals,
    departures,
    arrivals,
    byHour,
    byArea,
    busiestHours,
    quietestHours,
    timezone: VIETNAM_TIMEZONE,
    dataSource: flights[0]?.dataSource ?? "simulated",
    disclaimerVi: QUIETFLIGHT_DISCLAIMER_VI
  };
}
