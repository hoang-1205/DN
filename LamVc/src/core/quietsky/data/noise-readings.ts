import type { NoiseReading, ReadingQualityFlag } from "../types";
import { SIMULATED_STATIONS } from "./stations";

export const DEFAULT_SIMULATED_END_DATE = "2026-12-31";
export const DEFAULT_SIMULATED_SEED = 20261231;

export interface SimulatedReadingsOptions {
  /** Ngày kết thúc chuỗi dữ liệu mô phỏng (định dạng YYYY-MM-DD, giờ Việt Nam), mặc định "2026-12-31" */
  referenceEndDate?: string;
  /** Số ngày mô phỏng liên tiếp kết thúc tại referenceEndDate (mặc định 7 ngày) */
  days?: number;
}

/**
 * Bộ sinh số giả ngẫu nhiên có seed cố định (thuật toán Mulberry32).
 * Đảm bảo dữ liệu mô phỏng luôn tái lập giống hệt nhau trên mọi máy tính và lần chạy kiểm thử.
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/** Tạo danh sách `days` ngày liên tiếp kết thúc tại `endDateStr` (YYYY-MM-DD) */
function buildDateRange(endDateStr: string, days: number): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDateStr)) {
    throw new RangeError(
      `Ngày tham chiếu referenceEndDate phải có định dạng YYYY-MM-DD (nhận được: "${endDateStr}").`
    );
  }
  const endMs = Date.parse(`${endDateStr}T00:00:00Z`);
  if (Number.isNaN(endMs)) {
    throw new RangeError(`Ngày tham chiếu referenceEndDate không hợp lệ: "${endDateStr}".`);
  }
  if (!Number.isInteger(days) || days <= 0 || days > 31) {
    throw new RangeError(`Số ngày mô phỏng phải là số nguyên từ 1 đến 31 (nhận được: ${days}).`);
  }

  const dates: string[] = new Array(days);
  for (let i = 0; i < days; i++) {
    const d = new Date(endMs - (days - 1 - i) * 86_400_000);
    dates[i] = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }
  return dates;
}

/** Đường cong mức ồn nền giả lập theo giờ trong ngày (múi giờ Việt Nam) */
function getDiurnalBaseDb(hour: number): number {
  if (hour >= 0 && hour < 5) return 46.5;
  if (hour >= 5 && hour < 7) return 54.0;
  if (hour >= 7 && hour < 10) return 66.5;
  if (hour >= 10 && hour < 13) return 59.5;
  if (hour >= 13 && hour < 16) return 57.5;
  if (hour >= 16 && hour < 20) return 68.0;
  if (hour >= 20 && hour < 22) return 60.5;
  return 52.0;
}

const STATION_OFFSETS_DB: Readonly<Record<string, number>> = {
  "ST-LT-01": 1.5,
  "ST-LT-02": -1.2,
  "ST-LT-03": 4.8,
  "ST-LT-04": -2.5
};

/**
 * Sinh tập dữ liệu tiếng ồn mô phỏng trong `days` ngày (mặc định 7 ngày),
 * mỗi 15 phút một mẫu (96 mẫu/ngày/trạm), cho 4 trạm = tổng 2.688 mẫu.
 *
 * - Hỗ trợ truyền `referenceEndDate` (ví dụ `"2027-01-15"`) để demo trong tháng 01/2027 trở đi
 *   mà vẫn giữ nguyên khả năng tái lập nhờ seed cố định.
 * - Mọi mẫu đều mang nhãn `dataSource: "simulated"`.
 */
export function generateSimulatedNoiseReadings(
  seed: number = DEFAULT_SIMULATED_SEED,
  options?: SimulatedReadingsOptions
): NoiseReading[] {
  const random = createSeededRandom(seed);
  const referenceEndDate = options?.referenceEndDate ?? DEFAULT_SIMULATED_END_DATE;
  const days = options?.days ?? 7;
  const dates = buildDateRange(referenceEndDate, days);

  const samplesPerDay = 96; // 24 giờ * 4 mẫu/giờ (15 phút/mẫu)
  const durationSeconds = 900;
  const readings: NoiseReading[] = [];

  for (const station of SIMULATED_STATIONS) {
    const stationOffset = STATION_OFFSETS_DB[station.id] ?? 0;

    for (let dayIndex = 0; dayIndex < dates.length; dayIndex++) {
      const dateStr = dates[dayIndex];
      const dateCompact = dateStr.replace(/-/g, "");
      const dayVariation = ((dayIndex % 3) - 1) * 0.9;

      for (let slot = 0; slot < samplesPerDay; slot++) {
        const totalMinutes = slot * 15;
        const hour = Math.floor(totalMinutes / 60);
        const minute = totalMinutes % 60;
        const timestamp = `${dateStr}T${pad2(hour)}:${pad2(minute)}:00+07:00`;

        const baseDb = getDiurnalBaseDb(hour) + stationOffset + dayVariation;
        const randomJitter = (random() - 0.5) * 7.2;

        // Kịch bản mưa gió giả lập vào ngày thứ 4 (dayIndex=3) và ngày cuối (trạm ST-LT-03)
        const isWeatherWindow =
          (dayIndex === 3 && hour >= 14 && hour <= 15) ||
          (dayIndex === dates.length - 1 &&
            station.id === "ST-LT-03" &&
            hour >= 15 &&
            hour <= 16);

        const isRainingOrWindy = isWeatherWindow && random() < 0.75;
        const isAnomaly = !isRainingOrWindy && random() < 0.01;

        let qualityFlag: ReadingQualityFlag = "valid";
        let laeqDb = baseDb + randomJitter;
        let lmaxSpread = 4.5 + random() * 6.5;

        if (isRainingOrWindy) {
          qualityFlag = "weather_affected";
          laeqDb += 5.5 + random() * 3.0;
          lmaxSpread += 3.0;
        } else if (isAnomaly) {
          qualityFlag = "anomaly";
          laeqDb += 14.0 + random() * 6.0;
          lmaxSpread += 5.0;
        }

        const clampedLaeq = round1(Math.max(35, Math.min(95, laeqDb)));
        const clampedLmax = round1(
          Math.min(102, Math.max(clampedLaeq, clampedLaeq + lmaxSpread))
        );

        readings.push({
          id: `${station.id}-${dateCompact}-${pad2(hour)}${pad2(minute)}`,
          stationId: station.id,
          timestamp,
          laeqDb: clampedLaeq,
          lmaxDb: clampedLmax,
          durationSeconds,
          isRainingOrWindy,
          qualityFlag,
          dataSource: "simulated"
        });
      }
    }
  }

  return readings;
}

/** Bộ nhớ đệm lười (lazy cache) tránh sinh 2.688 mẫu ngay khi không cần dùng */
let cachedDefaultReadings: readonly NoiseReading[] | null = null;

/**
 * Lấy tập 2.688 mẫu tiếng ồn mô phỏng mặc định (25–31/12/2026) theo cơ chế khởi tạo lười (lazy).
 * Khuyến nghị dùng hàm này trong Next.js thay vì import trực tiếp hằng số lớn khi không cần ngay.
 */
export function getSimulatedNoiseReadings(): readonly NoiseReading[] {
  if (cachedDefaultReadings === null) {
    cachedDefaultReadings = generateSimulatedNoiseReadings(DEFAULT_SIMULATED_SEED);
  }
  return cachedDefaultReadings;
}

/** Tập 2.688 mẫu tiếng ồn mô phỏng mặc định (giữ tương thích ngược cho kiểm thử và tích hợp cũ) */
export const SIMULATED_NOISE_READINGS: readonly NoiseReading[] =
  getSimulatedNoiseReadings();
