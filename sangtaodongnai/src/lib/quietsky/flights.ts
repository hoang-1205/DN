import { getHourlyStatistics, getVietnamDateTimeParts, VIETNAM_TIMEZONE } from "./noise";
import type {
  AreaFlightStat,
  FlightSchedule,
  FlightStatistics,
  HourlyFlightNoiseEntry,
  HourlyFlightStat,
  NoiseReading,
  QuietFlightAnalysisOptions,
  QuietFlightAnalysisResult,
  QuietFlightAudience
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

/**
 * Lọc danh sách chuyến bay theo ngày theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, định dạng YYYY-MM-DD).
 * Trả về mảng rỗng nếu ngày rỗng hoặc không hợp lệ.
 */
export function getFlightsByDate(
  flights: readonly FlightSchedule[],
  dateStr: string
): FlightSchedule[] {
  const trimmed = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return [];
  }
  return flights.filter((flight) => {
    const dt = getVietnamDateTimeParts(flight.scheduledTime);
    return dt !== null && dt.date === trimmed;
  });
}

function getQuietFlightRecommendationText(audience: QuietFlightAudience): {
  quietTitleVi: string;
  quietSummaryVi: string;
  noisyTitleVi: string;
  noisySummaryVi: string;
} {
  if (audience === "school") {
    return {
      quietTitleVi: "Khung giờ nên xếp giờ kiểm tra, nghe giảng",
      quietSummaryVi:
        "Các khung giờ có mức ồn LAeq mô phỏng thấp nhất tại khu vực trường học (xếp theo mức ồn, không suy từ số chuyến bay).",
      noisyTitleVi: "Khung giờ nên bố trí thể dục, sinh hoạt ngoài trời",
      noisySummaryVi:
        "Các khung giờ có mức ồn LAeq mô phỏng cao nhất tại khu vực trường học; cân nhắc đóng cửa lớp khi cần tập trung."
    };
  }

  return {
    quietTitleVi: "Khung giờ nên nghỉ ngơi, học tập tại nhà",
    quietSummaryVi:
      "Các khung giờ có mức ồn LAeq mô phỏng thấp nhất tại khu dân cư (xếp theo mức ồn, không suy từ số chuyến bay).",
    noisyTitleVi: "Khung giờ nên đóng cửa, hạn chế việc cần yên tĩnh",
    noisySummaryVi:
      "Các khung giờ có mức ồn LAeq mô phỏng cao nhất tại khu dân cư (bao gồm cả nguồn ồn nền/xe cộ ngoài lịch bay)."
  };
}

/**
 * Phân tích QuietFlight dựa trên dữ liệu LAeq mô phỏng theo giờ của đúng trạm
 * để xác định khung giờ yên nhất và ồn nhất.
 *
 * - KHÔNG suy ra mức dB từ số lượng chuyến bay.
 * - Giữ riêng thống kê số chuyến, cất cánh, hạ cánh và chuyến tiếp theo.
 * - Loại bỏ mẫu không hợp lệ và mẫu bị ảnh hưởng bởi thời tiết thông qua `getHourlyStatistics`.
 * - Phân biệt gợi ý cho người dân (`residential`: 06:00–22:00) và trường học (`school`: 07:00–17:00).
 * - Xử lý an toàn trường hợp không đủ dữ liệu (`status: "insufficient_data"`).
 */
export function analyzeQuietFlightHours(
  readings: readonly NoiseReading[],
  flights: readonly FlightSchedule[],
  options: QuietFlightAnalysisOptions
): QuietFlightAnalysisResult {
  const audience: QuietFlightAudience = options.audience ?? "residential";
  const defaultRange =
    audience === "school" ? { startHour: 7, endHour: 17 } : { startHour: 6, endHour: 22 };
  const startHour = options.startHour ?? defaultRange.startHour;
  const endHour = options.endHour ?? defaultRange.endHour;
  const topCount = options.topCount ?? 3;

  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour < 0 ||
    startHour > 23 ||
    endHour < 1 ||
    endHour > 24 ||
    startHour >= endHour
  ) {
    throw new RangeError(
      `Khung giờ phân tích QuietFlight không hợp lệ: startHour=${startHour}, endHour=${endHour}.`
    );
  }
  if (!Number.isInteger(topCount) || topCount <= 0) {
    throw new RangeError(`topCount phải là số nguyên dương (nhận được: ${topCount}).`);
  }

  const areaFlights = getFlightsByArea(flights, options.stationId);
  const filteredFlights = options.date ? getFlightsByDate(areaFlights, options.date) : areaFlights;
  const flightStats = getFlightStatistics(filteredFlights);

  // Tìm chuyến bay tiếp theo theo giờ Việt Nam dựa trên referenceTimeIso (nếu có)
  let nextFlight: FlightSchedule | null = null;
  if (filteredFlights.length > 0) {
    const sortedFlights = [...filteredFlights].sort((a, b) => {
      const ta = getVietnamDateTimeParts(a.scheduledTime);
      const tb = getVietnamDateTimeParts(b.scheduledTime);
      const ma = ta ? ta.hour * 60 + ta.minute : Number.POSITIVE_INFINITY;
      const mb = tb ? tb.hour * 60 + tb.minute : Number.POSITIVE_INFINITY;
      return ma - mb;
    });

    if (options.referenceTimeIso) {
      const ref = getVietnamDateTimeParts(options.referenceTimeIso);
      if (ref) {
        const refMin = ref.hour * 60 + ref.minute;
        nextFlight =
          sortedFlights.find((f) => {
            const dt = getVietnamDateTimeParts(f.scheduledTime);
            return dt !== null && dt.hour * 60 + dt.minute >= refMin;
          }) ?? sortedFlights[0];
      } else {
        nextFlight = sortedFlights[0];
      }
    } else {
      nextFlight = sortedFlights[0];
    }
  }

  const hourlyNoise = getHourlyStatistics(readings, {
    stationId: options.stationId,
    date: options.date
  });

  const entries: HourlyFlightNoiseEntry[] = [];
  for (let h = startHour; h < endHour; h++) {
    const noiseBucket = hourlyNoise[h];
    if (!noiseBucket || noiseBucket.laeqDb === null || noiseBucket.sampleCount === 0) {
      continue;
    }
    const flightBucket = flightStats.byHour[h];
    entries.push({
      hour: h,
      hourLabel: noiseBucket.hourLabel,
      laeqDb: noiseBucket.laeqDb,
      lmaxDb: noiseBucket.lmaxDb,
      sampleCount: noiseBucket.sampleCount,
      flightCount: flightBucket?.count ?? 0,
      departures: flightBucket?.departures ?? 0,
      arrivals: flightBucket?.arrivals ?? 0
    });
  }

  const recommendationsVi = getQuietFlightRecommendationText(audience);
  const dataSource = filteredFlights[0]?.dataSource ?? "simulated";

  if (entries.length === 0) {
    return {
      status: "insufficient_data",
      stationId: options.stationId,
      date: options.date ?? null,
      audience,
      hourRange: { startHour, endHour },
      rankedHours: [],
      quietestHours: [],
      noisiestHours: [],
      totalFlights: flightStats.totalFlights,
      departures: flightStats.departures,
      arrivals: flightStats.arrivals,
      nextFlight,
      recommendationsVi,
      timezone: VIETNAM_TIMEZONE,
      dataSource,
      disclaimerVi: QUIETFLIGHT_DISCLAIMER_VI
    };
  }

  // Xếp hạng thuần túy theo LAeq tăng dần (yên nhất -> ồn nhất), tie-break theo giờ sớm hơn
  const rankedHours = [...entries].sort((a, b) =>
    a.laeqDb !== b.laeqDb ? a.laeqDb - b.laeqDb : a.hour - b.hour
  );
  const count = Math.min(topCount, rankedHours.length);
  const quietestHours = rankedHours.slice(0, count);
  const noisiestHours = [...rankedHours].slice(-count).reverse();

  return {
    status: "ok",
    stationId: options.stationId,
    date: options.date ?? null,
    audience,
    hourRange: { startHour, endHour },
    rankedHours,
    quietestHours,
    noisiestHours,
    totalFlights: flightStats.totalFlights,
    departures: flightStats.departures,
    arrivals: flightStats.arrivals,
    nextFlight,
    recommendationsVi,
    timezone: VIETNAM_TIMEZONE,
    dataSource,
    disclaimerVi: QUIETFLIGHT_DISCLAIMER_VI
  };
}
