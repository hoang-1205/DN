/**
 * QuietSky 360 - Entry point dùng chung cho Frontend (Next.js) và Backend.
 *
 * Ví dụ import từ dự án Next.js:
 * ```ts
 * import {
 *   simulateHome,
 *   optimizeBudget,
 *   verifyImprovement,
 *   calculateLAeq
 * } from "@/lib/quietsky";
 * ```
 */

// 1. Toàn bộ kiểu dữ liệu dùng chung
export type {
  AcousticMaterial,
  AreaFlightStat,
  BudgetResult,
  BuildingComponent,
  BuildingType,
  ComponentTransmissionAnalysis,
  ComponentType,
  DailyNoiseStat,
  DataSource,
  FlightOperationType,
  FlightSchedule,
  FlightStatistics,
  HomeModel,
  HourlyFlightNoiseEntry,
  HourlyFlightStat,
  HourlyNoiseStat,
  NoiseLevelColor,
  NoiseLevelInfo,
  NoiseReading,
  NoiseStation,
  NoiseStatistics,
  QuietFlightAnalysisOptions,
  QuietFlightAnalysisResult,
  QuietFlightAudience,
  ReadingQualityFlag,
  Recommendation,
  RecommendationCategory,
  RoomPurpose,
  StationAreaType,
  StationConnectivityStatus,
  TwinResult,
  TwinVisualNode,
  UpgradeOption,
  UpgradePlan,
  UpgradePricingMode,
  VerificationChartPoint,
  VerificationInput,
  VerificationResult,
  WeeklyNoiseStat
} from "./types";

// 2. QuietTwin - Mô phỏng âm học số
export {
  MAX_BUILDING_COMPONENTS,
  QUIETTWIN_DISCLAIMER_VI,
  analyzeWeakPoints,
  calculateSoundReduction,
  simulateHome,
  validateComponents
} from "./acoustics";

// 3. QuietBudget - Tối ưu giải pháp cách âm theo ngân sách
export type { PlanComparisonResult } from "./budget";
export {
  QUIETBUDGET_DISCLAIMER_VI,
  buildUpgrades,
  compareUpgradePlans,
  optimizeBudget
} from "./budget";

// 4. QuietVerify - Đối chiếu trước và sau cải tạo
export {
  QUIETVERIFY_DISCLAIMER_VI,
  compareBeforeAfter,
  verifyImprovement
} from "./verification";

// 5. QuietMap, QuietLive, QuietTime - Thống kê và phân loại tiếng ồn
export type { NoiseStatisticsOptions } from "./noise";
export {
  DEFAULT_EXCEEDANCE_THRESHOLD_DB,
  DEFAULT_OFFLINE_THRESHOLD_MINUTES,
  NOISE_COLOR_DISCLAIMER_VI,
  VIETNAM_TIMEZONE,
  calculateLAeq,
  getDailyStatistics,
  getHourlyStatistics,
  getNoiseLevel,
  getNoiseStatistics,
  getNoisiestHour,
  getQuietestHour,
  getStationHistory,
  getStationStatus,
  getVietnamDateTimeParts,
  getWeeklyStatistics
} from "./noise";

// 6. QuietFlight - Lịch bay mô phỏng
export {
  QUIETFLIGHT_DISCLAIMER_VI,
  analyzeQuietFlightHours,
  getFlightStatistics,
  getFlightsByArea,
  getFlightsByDate,
  getFlightsByHour
} from "./flights";

// 7. Hệ thống gợi ý thực tế
export {
  RECOMMENDATIONS_CATALOG,
  getContextualRecommendations,
  getRecommendationsByCategory,
  getZeroBudgetRecommendations
} from "./recommendations";

// 8. Dữ liệu mô phỏng và kịch bản mẫu
export {
  ACOUSTIC_MATERIALS,
  getMaterialById,
  getMaterialsByComponentType
} from "./data/materials";
export { BENCHMARK_UPGRADE_CATALOG, DEFAULT_UPGRADE_CATALOG } from "./data/upgrades";
export {
  SIMULATED_STATIONS,
  generateSimulatedStations,
  getStationById
} from "./data/stations";
export type { SimulatedReadingsOptions } from "./data/noise-readings";
export {
  DEFAULT_SIMULATED_END_DATE,
  DEFAULT_SIMULATED_SEED,
  SIMULATED_NOISE_READINGS,
  generateSimulatedNoiseReadings,
  getSimulatedNoiseReadings
} from "./data/noise-readings";
export {
  DEFAULT_FLIGHT_SCHEDULE_DATE,
  SIMULATED_FLIGHT_SCHEDULES,
  generateSimulatedFlightSchedules
} from "./data/flight-schedules";
export {
  BENCHMARK_HOME_SCENARIO,
  DEMO_HOME_SCENARIOS,
  DEMO_VERIFICATION_SCENARIO,
  METAL_ROOF_HOME_SCENARIO,
  SCHOOL_CLASSROOM_SCENARIO
} from "./data/demo-scenarios";
