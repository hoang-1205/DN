import type {
  DailyNoiseStat,
  DataSource,
  HourlyNoiseStat,
  NoiseLevelInfo,
  NoiseReading,
  NoiseStation,
  NoiseStatistics,
  StationConnectivityStatus,
  WeeklyNoiseStat
} from "./types";

export const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh" as const;

/** Việt Nam (Asia/Ho_Chi_Minh) cố định UTC+07:00 quanh năm, không có giờ mùa hè (DST) */
const VIETNAM_UTC_OFFSET_MS = 7 * 3_600_000;

export const NOISE_COLOR_DISCLAIMER_VI =
  "Đây là ngưỡng màu hiển thị do nhóm QuietSky 360 đề xuất để trực quan hóa, " +
  "KHÔNG phải ngưỡng an toàn y tế và KHÔNG phải kết luận vi phạm quy chuẩn tiếng ồn hàng không.";

/** Ngưỡng theo dõi mặc định để đếm số khoảng lấy mẫu vượt ngưỡng (dB(A)) */
export const DEFAULT_EXCEEDANCE_THRESHOLD_DB = 65;

/** Mốc mặc định để đánh dấu trạm mất kết nối trong kịch bản demo (phút) */
export const DEFAULT_OFFLINE_THRESHOLD_MINUTES = 5;

export interface NoiseStatisticsOptions {
  /** Ngưỡng theo dõi do nhóm đặt để đếm số khoảng lấy mẫu vượt ngưỡng (mặc định 65 dB(A)) */
  exceedanceThresholdDb?: number;
  /** Nếu truyền vào, chỉ thống kê các mẫu thuộc đúng trạm này */
  stationId?: string;
  /** Nếu truyền vào, chỉ thống kê các mẫu thuộc đúng ngày (YYYY-MM-DD, giờ Việt Nam) */
  date?: string;
  /** Nếu truyền vào, chỉ thống kê các mẫu từ ngày này trở đi (YYYY-MM-DD, giờ Việt Nam, bao gồm) */
  startDate?: string;
  /** Nếu truyền vào, chỉ thống kê các mẫu đến ngày này trở về trước (YYYY-MM-DD, giờ Việt Nam, bao gồm) */
  endDate?: string;
  /** Nếu truyền vào, chỉ thống kê các mẫu thuộc đúng nguồn dữ liệu này */
  dataSource?: DataSource;
  /**
   * Mặc định false: cấm trộn dữ liệu mô phỏng (simulated) với dữ liệu đo thật/thử nghiệm
   * trong cùng một lần tính thống kê.
   */
  allowMixedDataSources?: boolean;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/**
 * Trích xuất ngày (YYYY-MM-DD) và giờ (0–23) theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, cố định UTC+07:00),
 * độc lập với múi giờ hệ điều hành.
 * Dùng phép cộng offset số nguyên thay cho Intl.DateTimeFormat.formatToParts để nhanh hơn ~30x trên 100.000 mẫu.
 */
export function getVietnamDateTimeParts(isoTimestamp: string): {
  date: string;
  hour: number;
  minute: number;
  timestampMs: number;
} | null {
  const timestampMs = Date.parse(isoTimestamp);
  if (Number.isNaN(timestampMs)) {
    return null;
  }

  const vnDate = new Date(timestampMs + VIETNAM_UTC_OFFSET_MS);
  const year = vnDate.getUTCFullYear();
  const month = vnDate.getUTCMonth() + 1;
  const day = vnDate.getUTCDate();
  const hour = vnDate.getUTCHours();
  const minute = vnDate.getUTCMinutes();

  return {
    date: `${year}-${pad2(month)}-${pad2(day)}`,
    hour,
    minute,
    timestampMs
  };
}

/**
 * Phân loại màu hiển thị theo mức dB(A) do nhóm đề xuất:
 * - Xanh: < 55 dB(A)
 * - Vàng: 55 đến < 65 dB(A)
 * - Cam:  65 đến < 75 dB(A)
 * - Đỏ:   >= 75 dB(A)
 */
export function getNoiseLevel(laeqDb: number): NoiseLevelInfo {
  if (typeof laeqDb !== "number" || !Number.isFinite(laeqDb) || laeqDb < 0) {
    throw new RangeError(
      `Giá trị mức ồn không hợp lệ để phân loại màu: ${laeqDb} (cần số hữu hạn >= 0).`
    );
  }

  if (laeqDb < 55) {
    return {
      color: "green",
      colorHex: "#22C55E",
      labelVi: "Mức thấp",
      descriptionVi: "Mức ồn minh họa ở ngưỡng thấp trong bảng màu hiển thị.",
      rangeText: "Dưới 55 dB(A)",
      disclaimerVi: NOISE_COLOR_DISCLAIMER_VI
    };
  }

  if (laeqDb < 65) {
    return {
      color: "yellow",
      colorHex: "#EAB308",
      labelVi: "Mức trung bình",
      descriptionVi: "Mức ồn minh họa ở ngưỡng trung bình trong bảng màu hiển thị.",
      rangeText: "55 đến dưới 65 dB(A)",
      disclaimerVi: NOISE_COLOR_DISCLAIMER_VI
    };
  }

  if (laeqDb < 75) {
    return {
      color: "orange",
      colorHex: "#F97316",
      labelVi: "Mức cao",
      descriptionVi: "Mức ồn minh họa ở ngưỡng cao trong bảng màu hiển thị.",
      rangeText: "65 đến dưới 75 dB(A)",
      disclaimerVi: NOISE_COLOR_DISCLAIMER_VI
    };
  }

  return {
    color: "red",
    colorHex: "#EF4444",
    labelVi: "Mức rất cao",
    descriptionVi: "Mức ồn minh họa ở ngưỡng rất cao trong bảng màu hiển thị.",
    rangeText: "Từ 75 dB(A) trở lên",
    disclaimerVi: NOISE_COLOR_DISCLAIMER_VI
  };
}

/** Bộ tích lũy năng lượng một lượt cho từng nhóm (giờ/ngày/tuần) */
interface EnergyBucket {
  totalDuration: number;
  weightedEnergySum: number;
  maxLmax: number;
  sampleCount: number;
  exceedanceCount: number;
}

function createEmptyBucket(): EnergyBucket {
  return {
    totalDuration: 0,
    weightedEnergySum: 0,
    maxLmax: -1,
    sampleCount: 0,
    exceedanceCount: 0
  };
}

function accumulateBucket(
  bucket: EnergyBucket,
  durationSeconds: number,
  energyFactor: number,
  lmaxDb: number,
  isExceeding: boolean
): void {
  bucket.totalDuration += durationSeconds;
  bucket.weightedEnergySum += durationSeconds * energyFactor;
  if (lmaxDb > bucket.maxLmax) {
    bucket.maxLmax = lmaxDb;
  }
  bucket.sampleCount += 1;
  if (isExceeding) {
    bucket.exceedanceCount += 1;
  }
}

interface SinglePassAggregation {
  overall: EnergyBucket;
  hourly: EnergyBucket[];
  daily: Map<string, EnergyBucket>;
  excludedCount: number;
  weatherAffectedCount: number;
  anomalyCount: number;
  duplicateRemovedCount: number;
  overlappingIntervalCount: number;
  dataSourcesPresent: DataSource[];
  hasMixedDataSources: boolean;
}

/**
 * Lõi tổng hợp MỘT LƯỢT DUY NHẤT (Single-Pass O(N)):
 * - Lọc trạm, nguồn dữ liệu, cờ chất lượng, mưa gió, giá trị NaN/Infinity.
 * - Loại trùng lặp theo (stationId, timestampMs).
 * - Phát hiện khoảng đo chồng lấn trên cùng một trạm.
 * - Tích lũy đồng thời LAeq tổng, Lmax (không dùng Math.max(...arr)), số khoảng vượt ngưỡng,
 *   và các bucket theo giờ/ngày nếu cần.
 */
function aggregateReadingsSinglePass(
  readings: readonly NoiseReading[],
  options: NoiseStatisticsOptions | undefined,
  collectHourly: boolean,
  collectDaily: boolean,
  detectOverlaps: boolean
): SinglePassAggregation {
  const threshold = options?.exceedanceThresholdDb ?? DEFAULT_EXCEEDANCE_THRESHOLD_DB;
  const filterStationId = options?.stationId;
  const filterDataSource = options?.dataSource;
  const filterDate = options?.date;
  const filterStartDate = options?.startDate;
  const filterEndDate = options?.endDate;

  const seenKeys = new Set<string>();
  const dataSourceSet = new Set<DataSource>();
  const overall = createEmptyBucket();
  const hourly: EnergyBucket[] = collectHourly
    ? Array.from({ length: 24 }, createEmptyBucket)
    : [];
  const daily = new Map<string, EnergyBucket>();
  const intervalsByStation = detectOverlaps
    ? new Map<string, Array<{ startMs: number; endMs: number }>>()
    : null;

  let excludedCount = 0;
  let weatherAffectedCount = 0;
  let anomalyCount = 0;
  let duplicateRemovedCount = 0;

  for (let i = 0; i < readings.length; i++) {
    const reading = readings[i];
    if (!reading || typeof reading !== "object") {
      excludedCount += 1;
      continue;
    }

    if (filterStationId && reading.stationId !== filterStationId) {
      continue;
    }

    if (filterDataSource && reading.dataSource !== filterDataSource) {
      continue;
    }

    const dt = getVietnamDateTimeParts(reading.timestamp);
    if (dt) {
      if (filterDate && dt.date !== filterDate) {
        continue;
      }
      if (filterStartDate && dt.date < filterStartDate) {
        continue;
      }
      if (filterEndDate && dt.date > filterEndDate) {
        continue;
      }
    } else if (filterDate || filterStartDate || filterEndDate) {
      excludedCount += 1;
      continue;
    }
    // Dùng timestampMs đã chuẩn hóa khi hợp lệ để bắt trùng lặp cả khi khác định dạng múi giờ (+07:00 vs Z)
    const dedupKey = dt
      ? `${reading.stationId}__${dt.timestampMs}`
      : `${reading.stationId}__${reading.timestamp}`;

    if (seenKeys.has(dedupKey)) {
      duplicateRemovedCount += 1;
      continue;
    }
    seenKeys.add(dedupKey);

    if (reading.qualityFlag === "weather_affected" || reading.isRainingOrWindy) {
      weatherAffectedCount += 1;
      excludedCount += 1;
      continue;
    }

    if (reading.qualityFlag === "anomaly") {
      anomalyCount += 1;
      excludedCount += 1;
      continue;
    }

    if (reading.qualityFlag !== "valid") {
      excludedCount += 1;
      continue;
    }

    const hasValidNumbers =
      Number.isFinite(reading.laeqDb) &&
      reading.laeqDb >= 0 &&
      Number.isFinite(reading.lmaxDb) &&
      reading.lmaxDb >= 0 &&
      Number.isFinite(reading.durationSeconds) &&
      reading.durationSeconds > 0;

    if (!hasValidNumbers || !dt) {
      excludedCount += 1;
      continue;
    }

    dataSourceSet.add(reading.dataSource);

    const energyFactor = Math.pow(10, reading.laeqDb / 10);
    const isExceeding = reading.laeqDb >= threshold;

    accumulateBucket(overall, reading.durationSeconds, energyFactor, reading.lmaxDb, isExceeding);

    if (collectHourly) {
      accumulateBucket(
        hourly[dt.hour],
        reading.durationSeconds,
        energyFactor,
        reading.lmaxDb,
        isExceeding
      );
    }

    if (collectDaily) {
      let dayBucket = daily.get(dt.date);
      if (!dayBucket) {
        dayBucket = createEmptyBucket();
        daily.set(dt.date, dayBucket);
      }
      accumulateBucket(
        dayBucket,
        reading.durationSeconds,
        energyFactor,
        reading.lmaxDb,
        isExceeding
      );
    }

    if (intervalsByStation) {
      const endMs = dt.timestampMs + reading.durationSeconds * 1000;
      let list = intervalsByStation.get(reading.stationId);
      if (!list) {
        list = [];
        intervalsByStation.set(reading.stationId, list);
      }
      list.push({ startMs: dt.timestampMs, endMs });
    }
  }

  const dataSourcesPresent = Array.from(dataSourceSet);
  const hasMixedDataSources =
    dataSourcesPresent.includes("simulated") &&
    dataSourcesPresent.some((src) => src !== "simulated");

  if (hasMixedDataSources && !options?.allowMixedDataSources) {
    throw new Error(
      "Không được trộn dữ liệu mô phỏng (simulated) với dữ liệu đo thử nghiệm/chính thức trong cùng một thống kê. " +
        "Hãy lọc riêng theo `dataSource` trước khi tính toán."
    );
  }

  // Đếm số khoảng đo chồng lấn thời gian trên cùng một trạm (O(M log M) theo từng trạm, chỉ chạy khi cần)
  let overlappingIntervalCount = 0;
  if (intervalsByStation) {
    for (const intervals of intervalsByStation.values()) {
      if (intervals.length < 2) continue;
      // Kiểm tra xem mảng đã tăng dần chưa để tránh sort O(M log M) khi dữ liệu đã theo thứ tự thời gian
      let isSorted = true;
      for (let j = 1; j < intervals.length; j++) {
        if (intervals[j].startMs < intervals[j - 1].startMs) {
          isSorted = false;
          break;
        }
      }
      if (!isSorted) {
        intervals.sort((a, b) => a.startMs - b.startMs);
      }
      let prevEndMs = intervals[0].endMs;
      for (let j = 1; j < intervals.length; j++) {
        if (intervals[j].startMs < prevEndMs) {
          overlappingIntervalCount += 1;
        }
        if (intervals[j].endMs > prevEndMs) {
          prevEndMs = intervals[j].endMs;
        }
      }
    }
  }

  return {
    overall,
    hourly,
    daily,
    excludedCount,
    weatherAffectedCount,
    anomalyCount,
    duplicateRemovedCount,
    overlappingIntervalCount,
    dataSourcesPresent,
    hasMixedDataSources
  };
}

function finalizeBucketLaeq(bucket: EnergyBucket): number | null {
  if (bucket.sampleCount === 0 || bucket.totalDuration <= 0 || bucket.weightedEnergySum <= 0) {
    return null;
  }
  return round2(10 * Math.log10(bucket.weightedEnergySum / bucket.totalDuration));
}

function buildHourlyStatsFromBuckets(hourlyBuckets: readonly EnergyBucket[]): HourlyNoiseStat[] {
  const results: HourlyNoiseStat[] = new Array(24);
  for (let hour = 0; hour < 24; hour++) {
    const bucket = hourlyBuckets[hour];
    const hourLabel = `${pad2(hour)}:00`;
    if (bucket.sampleCount === 0) {
      results[hour] = {
        hour,
        hourLabel,
        laeqDb: null,
        lmaxDb: null,
        sampleCount: 0,
        exceedanceCount: 0,
        levelInfo: null
      };
      continue;
    }

    const laeqDb = finalizeBucketLaeq(bucket);
    results[hour] = {
      hour,
      hourLabel,
      laeqDb,
      lmaxDb: round2(bucket.maxLmax),
      sampleCount: bucket.sampleCount,
      exceedanceCount: bucket.exceedanceCount,
      levelInfo: laeqDb !== null ? getNoiseLevel(laeqDb) : null
    };
  }
  return results;
}

/**
 * Tính mức âm tương đương LAeq theo trung bình năng lượng có trọng số thời lượng:
 *
 *   LAeq = 10 * log10( sum(t_i * 10^(L_i / 10)) / sum(t_i) )
 *
 * - KHÔNG lấy trung bình cộng thông thường của các giá trị decibel.
 * - Tự động loại bỏ mẫu không hợp lệ, mẫu mưa gió, mẫu bất thường và mẫu trùng lặp.
 * - Khi không có mẫu hợp lệ, trả về `null` (KHÔNG tự trả về 0 dB).
 */
export function calculateLAeq(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): number | null {
  const agg = aggregateReadingsSinglePass(readings, options, false, false, false);
  return finalizeBucketLaeq(agg.overall);
}

/**
 * Thống kê tiếng ồn theo 24 khung giờ (00:00 – 23:00 theo múi giờ Việt Nam), chỉ duyệt 1 lượt O(N).
 */
export function getHourlyStatistics(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): HourlyNoiseStat[] {
  const agg = aggregateReadingsSinglePass(readings, options, true, false, false);
  return buildHourlyStatsFromBuckets(agg.hourly);
}

/**
 * Thống kê tiếng ồn theo từng ngày (YYYY-MM-DD theo múi giờ Việt Nam), chỉ duyệt 1 lượt O(N).
 */
export function getDailyStatistics(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): DailyNoiseStat[] {
  const agg = aggregateReadingsSinglePass(readings, options, false, true, false);
  const sortedDates = Array.from(agg.daily.keys()).sort();

  return sortedDates.map((date) => {
    const bucket = agg.daily.get(date)!;
    const laeqDb = finalizeBucketLaeq(bucket);
    return {
      date,
      laeqDb,
      lmaxDb: bucket.sampleCount > 0 ? round2(bucket.maxLmax) : null,
      sampleCount: bucket.sampleCount,
      exceedanceCount: bucket.exceedanceCount,
      levelInfo: laeqDb !== null ? getNoiseLevel(laeqDb) : null
    };
  });
}

/** Tính ngày Thứ Hai bắt đầu tuần chứa ngày YYYY-MM-DD */
function getWeekRangeFromDateStr(dateStr: string): { weekStartDate: string; weekEndDate: string } {
  const baseMs = Date.parse(`${dateStr}T00:00:00Z`);
  const d = new Date(baseMs);
  const dayOfWeek = d.getUTCDay(); // 0=CN, 1=T2..6=T7
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const mondayMs = baseMs + diffToMonday * 86_400_000;
  const sundayMs = mondayMs + 6 * 86_400_000;

  const mon = new Date(mondayMs);
  const sun = new Date(sundayMs);

  return {
    weekStartDate: `${mon.getUTCFullYear()}-${pad2(mon.getUTCMonth() + 1)}-${pad2(mon.getUTCDate())}`,
    weekEndDate: `${sun.getUTCFullYear()}-${pad2(sun.getUTCMonth() + 1)}-${pad2(sun.getUTCDate())}`
  };
}

/**
 * Thống kê tiếng ồn theo tuần (gom từ thứ Hai đến Chủ Nhật theo giờ Việt Nam).
 */
export function getWeeklyStatistics(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): WeeklyNoiseStat[] {
  const agg = aggregateReadingsSinglePass(readings, options, false, true, false);
  const weeklyMap = new Map<string, { weekEndDate: string; bucket: EnergyBucket }>();

  for (const [dateStr, dayBucket] of agg.daily.entries()) {
    const { weekStartDate, weekEndDate } = getWeekRangeFromDateStr(dateStr);
    let entry = weeklyMap.get(weekStartDate);
    if (!entry) {
      entry = { weekEndDate, bucket: createEmptyBucket() };
      weeklyMap.set(weekStartDate, entry);
    }
    entry.bucket.totalDuration += dayBucket.totalDuration;
    entry.bucket.weightedEnergySum += dayBucket.weightedEnergySum;
    if (dayBucket.maxLmax > entry.bucket.maxLmax) {
      entry.bucket.maxLmax = dayBucket.maxLmax;
    }
    entry.bucket.sampleCount += dayBucket.sampleCount;
    entry.bucket.exceedanceCount += dayBucket.exceedanceCount;
  }

  return Array.from(weeklyMap.keys())
    .sort()
    .map((weekStartDate) => {
      const { weekEndDate, bucket } = weeklyMap.get(weekStartDate)!;
      const laeqDb = finalizeBucketLaeq(bucket);
      return {
        weekStartDate,
        weekEndDate,
        laeqDb,
        lmaxDb: bucket.sampleCount > 0 ? round2(bucket.maxLmax) : null,
        sampleCount: bucket.sampleCount,
        exceedanceCount: bucket.exceedanceCount,
        levelInfo: laeqDb !== null ? getNoiseLevel(laeqDb) : null
      };
    });
}

/** Tìm khung giờ yên tĩnh nhất (LAeq thấp nhất trong các giờ có dữ liệu hợp lệ) */
export function getQuietestHour(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): HourlyNoiseStat | null {
  const hourly = getHourlyStatistics(readings, options);
  let best: HourlyNoiseStat | null = null;
  for (let i = 0; i < hourly.length; i++) {
    const item = hourly[i];
    if (item.laeqDb === null) continue;
    if (best === null || item.laeqDb < best.laeqDb!) {
      best = item;
    }
  }
  return best;
}

/** Tìm khung giờ ồn nhất (LAeq cao nhất trong các giờ có dữ liệu hợp lệ) */
export function getNoisiestHour(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): HourlyNoiseStat | null {
  const hourly = getHourlyStatistics(readings, options);
  let best: HourlyNoiseStat | null = null;
  for (let i = 0; i < hourly.length; i++) {
    const item = hourly[i];
    if (item.laeqDb === null) continue;
    if (best === null || item.laeqDb > best.laeqDb!) {
      best = item;
    }
  }
  return best;
}

/**
 * Thống kê tổng hợp một lượt cho QuietLive và QuietTime.
 * - Khi không có mẫu hợp lệ, trả về `status: "insufficient_data"` và `laeqDb: null` (không trả 0 dB).
 * - Ghi rõ `exceedanceCount` là số khoảng lấy mẫu đạt/vượt ngưỡng theo dõi (không phải số sự kiện tiếng ồn riêng lẻ).
 */
export function getNoiseStatistics(
  readings: readonly NoiseReading[],
  options?: NoiseStatisticsOptions
): NoiseStatistics {
  const threshold = options?.exceedanceThresholdDb ?? DEFAULT_EXCEEDANCE_THRESHOLD_DB;
  const agg = aggregateReadingsSinglePass(readings, options, true, false, true);

  if (agg.overall.sampleCount === 0) {
    return {
      status: "insufficient_data",
      laeqDb: null,
      lmaxDb: null,
      exceedanceThresholdDb: threshold,
      exceedanceCount: 0,
      validSampleCount: 0,
      excludedSampleCount: agg.excludedCount,
      weatherAffectedCount: agg.weatherAffectedCount,
      anomalyCount: agg.anomalyCount,
      duplicateRemovedCount: agg.duplicateRemovedCount,
      overlappingIntervalCount: agg.overlappingIntervalCount,
      noisiestHour: null,
      quietestHour: null,
      dataSourcesPresent: agg.dataSourcesPresent,
      hasMixedDataSources: agg.hasMixedDataSources,
      levelInfo: null,
      noteVi:
        "Không đủ dữ liệu hợp lệ để tính thống kê tiếng ồn (các mẫu bị thiếu hoặc đã bị loại do mưa gió / cờ chất lượng)."
    };
  }

  const laeqDb = finalizeBucketLaeq(agg.overall);
  const lmaxDb = round2(agg.overall.maxLmax);
  const hourlyStats = buildHourlyStatsFromBuckets(agg.hourly);

  let noisiestHour: HourlyNoiseStat | null = null;
  let quietestHour: HourlyNoiseStat | null = null;
  for (let i = 0; i < hourlyStats.length; i++) {
    const item = hourlyStats[i];
    if (item.laeqDb === null) continue;
    if (noisiestHour === null || item.laeqDb > noisiestHour.laeqDb!) {
      noisiestHour = item;
    }
    if (quietestHour === null || item.laeqDb < quietestHour.laeqDb!) {
      quietestHour = item;
    }
  }

  const levelInfo = laeqDb !== null ? getNoiseLevel(laeqDb) : null;
  const overlapNote =
    agg.overlappingIntervalCount > 0
      ? ` Phát hiện ${agg.overlappingIntervalCount} khoảng lấy mẫu chồng lấn thời gian trên cùng trạm.`
      : "";

  const noteVi =
    `Đã tổng hợp ${agg.overall.sampleCount} khoảng lấy mẫu hợp lệ bằng trung bình năng lượng LAeq` +
    ` (${agg.overall.exceedanceCount} khoảng lấy mẫu đạt/vượt ngưỡng theo dõi ${threshold} dB(A), không phải số sự kiện máy bay).` +
    (agg.excludedCount > 0
      ? ` Đã tách riêng ${agg.excludedCount} mẫu bị ảnh hưởng bởi mưa gió/bất thường/không hợp lệ.`
      : "") +
    overlapNote;

  return {
    status: "ok",
    laeqDb,
    lmaxDb,
    exceedanceThresholdDb: threshold,
    exceedanceCount: agg.overall.exceedanceCount,
    validSampleCount: agg.overall.sampleCount,
    excludedSampleCount: agg.excludedCount,
    weatherAffectedCount: agg.weatherAffectedCount,
    anomalyCount: agg.anomalyCount,
    duplicateRemovedCount: agg.duplicateRemovedCount,
    overlappingIntervalCount: agg.overlappingIntervalCount,
    noisiestHour,
    quietestHour,
    dataSourcesPresent: agg.dataSourcesPresent,
    hasMixedDataSources: agg.hasMixedDataSources,
    levelInfo,
    noteVi
  };
}

/**
 * Xác định trạng thái kết nối của trạm đo tại thời điểm tham chiếu.
 * - Theo kịch bản demo: nếu trạm không cập nhật quá 5 phút (mặc định) so với đồng hồ tham chiếu -> "offline".
 * - Khi `station.dataSource === "simulated"` và KHÔNG truyền `referenceTimeIso`, giữ nguyên trạng thái
 *   của kịch bản mô phỏng để tránh báo toàn bộ trạm offline khi website được mở vào tháng 01/2027+.
 */
export function getStationStatus(
  station: NoiseStation,
  referenceTimeIso?: string,
  offlineThresholdMinutes = DEFAULT_OFFLINE_THRESHOLD_MINUTES
): StationConnectivityStatus {
  const lastUpdatedMs = Date.parse(station.lastUpdatedAt);
  if (Number.isNaN(lastUpdatedMs)) {
    return "offline";
  }

  if (!referenceTimeIso) {
    return station.status;
  }

  const refMs = Date.parse(referenceTimeIso);
  if (Number.isNaN(refMs)) {
    return "offline";
  }

  const diffMinutes = (refMs - lastUpdatedMs) / 60_000;
  if (diffMinutes > offlineThresholdMinutes) {
    return "offline";
  }

  return station.status;
}

/** Lấy lịch sử mẫu tiếng ồn của một trạm, sắp xếp tăng dần theo thời gian (không đột biến mảng gốc) */
export function getStationHistory(
  readings: readonly NoiseReading[],
  stationId: string
): NoiseReading[] {
  return readings
    .filter((r) => r.stationId === stationId)
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
}
