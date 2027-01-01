/**
 * QuietSky 360 - Kiểu dữ liệu dùng chung cho toàn bộ lõi thuật toán và dữ liệu mô phỏng.
 *
 * Tất cả các module (QuietTwin, QuietBudget, QuietVerify, QuietMap/Live/Time,
 * QuietFlight, Recommendations) đều dùng chung các định nghĩa kiểu tại đây
 * để Như (Frontend) và Hoàng (Backend) có thể tích hợp trực tiếp vào Next.js + TypeScript.
 */

/** Phân loại nguồn dữ liệu - bắt buộc phân biệt rõ dữ liệu mô phỏng và dữ liệu đo thật */
export type DataSource = "simulated" | "experimental" | "official";

/** Loại công trình hỗ trợ trong QuietTwin */
export type BuildingType = "residential" | "school";

/** Nhóm cấu kiện vỏ bao che công trình */
export type ComponentType = "wall" | "roof" | "window" | "door" | "gap";

/** Mục đích sử dụng phòng (phục vụ hệ thống gợi ý ngữ cảnh) */
export type RoomPurpose = "bedroom" | "living_room" | "classroom" | "general";

/** Thông tin vật liệu âm học mẫu (giá trị R là dữ liệu giả định cho vòng sơ khảo) */
export interface AcousticMaterial {
  id: string;
  name: string;
  componentType: ComponentType;
  /** Chỉ số cản âm giả định R (dB) */
  soundReductionDb: number;
  /** Mã màu hiển thị trên mô hình nhà 2D SVG */
  colorHex: string;
  description: string;
  /** Đánh dấu rõ dữ liệu đang là giả định, chưa đo kiểm chuẩn phòng thí nghiệm */
  isAssumed: boolean;
  sourceNote: string;
}

/** Một cấu kiện thuộc vỏ bao che công trình */
export interface BuildingComponent {
  id: string;
  type: ComponentType;
  label: string;
  /** Diện tích cấu kiện S_i (m²), bắt buộc > 0 */
  areaSqm: number;
  /** Chỉ số cản âm R_i (dB), bắt buộc >= 0 */
  soundReductionDb: number;
  materialId?: string;
  materialName?: string;
  colorHex?: string;
}

/** Hồ sơ mô hình căn nhà hoặc phòng học cho QuietTwin và QuietBudget */
export interface HomeModel {
  id?: string;
  name?: string;
  buildingType: BuildingType;
  /** Mức tiếng ồn ngoài nhà ước tính hoặc lấy từ trạm mẫu, đơn vị dB(A) */
  outdoorNoiseDb: number;
  /** Danh sách các cấu kiện không trùng diện tích */
  components: BuildingComponent[];
  /** Đánh dấu nhà mái tôn để đưa ra lưu ý riêng khi trời mưa */
  hasMetalRoof?: boolean;
  roomPurpose?: RoomPurpose;
  dataSource?: DataSource;
}

/** Phân tích mức đóng góp truyền âm của từng cấu kiện */
export interface ComponentTransmissionAnalysis {
  componentId: string;
  type: ComponentType;
  label: string;
  areaSqm: number;
  soundReductionDb: number;
  /** Hệ số truyền âm tau_i = 10^(-R_i / 10) */
  transmissionFactor: number;
  /** Năng lượng âm truyền qua cấu kiện = S_i * 10^(-R_i / 10) */
  transmittedEnergy: number;
  /** Tỷ lệ đóng góp năng lượng truyền âm (%) */
  energySharePercent: number;
  isWeakestPoint: boolean;
  severity: "low" | "medium" | "high" | "critical";
  colorHex: string;
}

/** Dữ liệu phục vụ hiển thị mô hình 2D SVG tương tác trên Frontend */
export interface TwinVisualNode {
  componentId: string;
  type: ComponentType;
  label: string;
  materialColorHex: string;
  highlightColorHex: string;
  energySharePercent: number;
  isPrimaryWeakPoint: boolean;
  /** Cường độ mũi tên truyền âm chuẩn hóa trong khoảng [0, 1] */
  arrowIntensity: number;
}

/** Kết quả đầu ra của thuật toán QuietTwin */
export interface TwinResult {
  totalAreaSqm: number;
  /** Khả năng cản âm tổng hợp R_total (dB) */
  compositeSoundReductionDb: number;
  outdoorNoiseDb: number;
  /** Mức ồn trong nhà ước tính giản lược = OutdoorNoise - R_total */
  estimatedIndoorNoiseDb: number;
  componentBreakdown: ComponentTransmissionAnalysis[];
  /** Bộ phận có mức đóng góp truyền âm lớn nhất */
  weakestComponent: ComponentTransmissionAnalysis;
  /** Danh sách bộ phận ưu tiên cải thiện (giảm dần theo tỷ lệ truyền âm) */
  priorityComponents: ComponentTransmissionAnalysis[];
  /** Dữ liệu chuẩn hóa cho SVG 2D */
  visualModel: TwinVisualNode[];
  explanationVi: string;
  disclaimerVi: string;
  dataSource: DataSource;
}

/** Cách tính chi phí giải pháp cải tạo */
export type UpgradePricingMode = "fixed" | "per_sqm";

/** Định nghĩa một giải pháp cải tạo cách âm */
export interface UpgradeOption {
  id: string;
  name: string;
  description: string;
  targetComponentType: ComponentType;
  /** ID cấu kiện cụ thể sau khi ánh xạ vào hồ sơ nhà */
  targetComponentId?: string;
  /** Nhóm xung đột: không chọn đồng thời 2 giải pháp cùng conflictGroup */
  conflictGroup: string;
  pricingMode: UpgradePricingMode;
  /** Đơn giá giả định (VND hoặc VND/m²) */
  unitCostVnd: number;
  /** Tổng chi phí ước tính cho cấu kiện cụ thể (VND) */
  estimatedCostVnd?: number;
  /** Diện tích áp dụng (m²) */
  appliedAreaSqm?: number;
  /** Chỉ số cản âm trước cải tạo (dB) */
  beforeSoundReductionDb?: number;
  /** Chỉ số cản âm giả định sau cải tạo (dB) */
  afterSoundReductionDb: number;
  implementationDifficulty: "easy" | "medium" | "hard";
  safetyNoteVi?: string;
  isAssumed: boolean;
  priceSourceNote: string;
  acousticSourceNote: string;
}

/** Một phương án cải tạo hoàn chỉnh (tổ hợp các giải pháp hợp lệ) */
export interface UpgradePlan {
  id: string;
  selectedUpgrades: UpgradeOption[];
  totalCostVnd: number;
  remainingBudgetVnd: number;
  beforeSoundReductionDb: number;
  afterSoundReductionDb: number;
  improvementDb: number;
  beforeIndoorNoiseDb: number;
  afterIndoorNoiseDb: number;
  /** Hiệu quả cải thiện trên mỗi triệu đồng (dB / triệu VND) */
  efficiencyDbPerMillionVnd: number;
  /** Thứ tự ưu tiên thực hiện khuyến nghị */
  implementationOrder: UpgradeOption[];
  rationaleVi: string;
  simulatedAfterHome: HomeModel;
}

/** Kết quả đầu ra của thuật toán tối ưu QuietBudget */
export interface BudgetResult {
  budgetVnd: number;
  baselineTwin: TwinResult;
  bestPlan: UpgradePlan;
  /** Tối đa 3 phương án thay thế tốt nhất */
  alternativePlans: UpgradePlan[];
  /** Gợi ý không tốn chi phí (luôn đi kèm khi ngân sách 0 đồng hoặc chưa đủ tiền) */
  zeroBudgetTips: Recommendation[];
  evaluatedCombinationCount: number;
  wasCandidateCapped: boolean;
  disclaimerVi: string;
  dataSource: DataSource;
}

/** Đầu vào cho chức năng so sánh trước/sau QuietVerify */
export interface VerificationInput {
  outdoorBeforeDb: number;
  indoorBeforeDb: number;
  outdoorAfterDb: number;
  indoorAfterDb: number;
  predictedImprovementDb: number;
  dataSource: DataSource;
  measurementNote?: string;
  /** Trường chuẩn bị sẵn cho thiết bị QuietBox giai đoạn sau */
  measuredAtBefore?: string;
  measuredAtAfter?: string;
  deviceId?: string;
}

/** Điểm dữ liệu biểu đồ trước và sau cải tạo */
export interface VerificationChartPoint {
  period: "before" | "after";
  labelVi: string;
  outdoorDb: number;
  indoorDb: number;
  attenuationDb: number;
}

/** Kết quả đầu ra của QuietVerify */
export interface VerificationResult {
  /** D_before = OutdoorBefore - IndoorBefore */
  attenuationBeforeDb: number;
  /** D_after = OutdoorAfter - IndoorAfter */
  attenuationAfterDb: number;
  /** Improvement = D_after - D_before */
  actualImprovementDb: number;
  predictedImprovementDb: number;
  /** Error = |PredictedImprovement - Improvement| */
  absoluteErrorDb: number;
  relativeStatus: "improved" | "unchanged" | "worsened";
  chartData: VerificationChartPoint[];
  assessmentVi: string;
  dataSource: DataSource;
  dataSourceLabelVi: string;
  disclaimerVi: string;
  deviceId?: string;
}

/** Phân loại màu hiển thị mức ồn do nhóm đề xuất */
export type NoiseLevelColor = "green" | "yellow" | "orange" | "red";

/** Thông tin phân loại màu mức ồn */
export interface NoiseLevelInfo {
  color: NoiseLevelColor;
  colorHex: string;
  labelVi: string;
  descriptionVi: string;
  rangeText: string;
  disclaimerVi: string;
}

/** Loại khu vực đặt trạm đo mô phỏng */
export type StationAreaType = "residential" | "school" | "mixed" | "corridor";

/** Trạng thái kết nối của trạm đo trong kịch bản demo */
export type StationConnectivityStatus = "online" | "offline" | "weather_warning";

/** Thông tin một trạm đo tiếng ồn mô phỏng quanh khu vực Long Thành */
export interface NoiseStation {
  id: string;
  name: string;
  areaName: string;
  /** Tọa độ minh họa (không phải vị trí trạm đo thực tế) */
  latitude: number;
  longitude: number;
  areaType: StationAreaType;
  status: StationConnectivityStatus;
  lastUpdatedAt: string;
  dataSource: DataSource;
  descriptionVi: string;
}

/** Cờ chất lượng mẫu dữ liệu tiếng ồn */
export type ReadingQualityFlag = "valid" | "weather_affected" | "anomaly" | "invalid";

/** Một mẫu dữ liệu tiếng ồn theo khoảng lấy mẫu (mặc định 15 phút = 900 giây) */
export interface NoiseReading {
  id: string;
  stationId: string;
  /** Thời điểm ISO 8601 theo múi giờ Việt Nam (+07:00) */
  timestamp: string;
  /** Mức âm tương đương LAeq trong khoảng lấy mẫu, dB(A) */
  laeqDb: number;
  /** Mức âm cao nhất Lmax trong khoảng lấy mẫu, dB(A) */
  lmaxDb: number;
  /** Thời lượng lấy mẫu t_i (giây) */
  durationSeconds: number;
  /** Trạng thái mưa gió mô phỏng */
  isRainingOrWindy: boolean;
  qualityFlag: ReadingQualityFlag;
  dataSource: DataSource;
}

/** Thống kê tiếng ồn theo khung giờ (0-23 theo giờ Việt Nam) */
export interface HourlyNoiseStat {
  hour: number;
  hourLabel: string;
  laeqDb: number | null;
  lmaxDb: number | null;
  sampleCount: number;
  exceedanceCount: number;
  levelInfo: NoiseLevelInfo | null;
}

/** Thống kê tiếng ồn theo ngày (YYYY-MM-DD theo giờ Việt Nam) */
export interface DailyNoiseStat {
  date: string;
  laeqDb: number | null;
  lmaxDb: number | null;
  sampleCount: number;
  exceedanceCount: number;
  levelInfo: NoiseLevelInfo | null;
}

/** Thống kê tiếng ồn theo tuần (bắt đầu từ Thứ Hai theo giờ Việt Nam) */
export interface WeeklyNoiseStat {
  weekStartDate: string;
  weekEndDate: string;
  laeqDb: number | null;
  lmaxDb: number | null;
  sampleCount: number;
  exceedanceCount: number;
  levelInfo: NoiseLevelInfo | null;
}

/** Kết quả thống kê tiếng ồn tổng hợp cho QuietLive và QuietTime */
export interface NoiseStatistics {
  status: "ok" | "insufficient_data";
  laeqDb: number | null;
  lmaxDb: number | null;
  exceedanceThresholdDb: number;
  /** Số khoảng lấy mẫu có LAeq >= ngưỡng theo dõi (KHÔNG phải số sự kiện máy bay bay qua) */
  exceedanceCount: number;
  validSampleCount: number;
  excludedSampleCount: number;
  weatherAffectedCount: number;
  anomalyCount: number;
  duplicateRemovedCount: number;
  /** Số khoảng đo chồng lấn thời gian phát hiện được trên cùng một trạm */
  overlappingIntervalCount?: number;
  noisiestHour: HourlyNoiseStat | null;
  quietestHour: HourlyNoiseStat | null;
  dataSourcesPresent: DataSource[];
  hasMixedDataSources: boolean;
  levelInfo: NoiseLevelInfo | null;
  noteVi: string;
}

/** Loại hoạt động bay mô phỏng */
export type FlightOperationType = "departure" | "arrival";

/** Một chuyến bay giả lập trong QuietFlight */
export interface FlightSchedule {
  id: string;
  /** Mã chuyến bay giả lập (không phải mã chuyến khai thác thực tế) */
  flightCode: string;
  airline: "Hãng A" | "Hãng B";
  /** Giờ dự kiến ISO 8601 theo múi giờ Asia/Ho_Chi_Minh (+07:00) */
  scheduledTime: string;
  operationType: FlightOperationType;
  /** Danh sách mã trạm/khu vực có khả năng chịu ảnh hưởng theo kịch bản */
  affectedAreaIds: string[];
  affectedAreaNames: string[];
  dataSource: DataSource;
  noteVi?: string;
}

/** Thống kê số chuyến bay theo giờ */
export interface HourlyFlightStat {
  hour: number;
  hourLabel: string;
  count: number;
  departures: number;
  arrivals: number;
}

/** Thống kê số chuyến bay theo khu vực */
export interface AreaFlightStat {
  areaId: string;
  areaName: string;
  count: number;
}

/** Kết quả thống kê lịch bay mô phỏng */
export interface FlightStatistics {
  totalFlights: number;
  departures: number;
  arrivals: number;
  byHour: HourlyFlightStat[];
  byArea: AreaFlightStat[];
  busiestHours: HourlyFlightStat[];
  quietestHours: HourlyFlightStat[];
  timezone: "Asia/Ho_Chi_Minh";
  dataSource: DataSource;
  disclaimerVi: string;
}

/** Nhóm đối tượng sử dụng gợi ý khung giờ QuietFlight */
export type QuietFlightAudience = "residential" | "school";

/** Dữ liệu tổng hợp theo từng giờ cho QuietFlight: tách riêng mức ồn LAeq và số chuyến bay */
export interface HourlyFlightNoiseEntry {
  hour: number;
  hourLabel: string;
  laeqDb: number;
  lmaxDb: number | null;
  sampleCount: number;
  flightCount: number;
  departures: number;
  arrivals: number;
}

/** Tùy chọn phân tích khung giờ yên/ồn cho QuietFlight */
export interface QuietFlightAnalysisOptions {
  /** Mã trạm/khu vực (ví dụ "ST-LT-01") */
  stationId: string;
  /** Ngày cần phân tích theo giờ Việt Nam (YYYY-MM-DD). Bỏ trống để lấy toàn bộ dữ liệu đầu vào */
  date?: string;
  /** Đối tượng gợi ý: người dân (06h-22h) hoặc trường học (07h-17h) */
  audience?: QuietFlightAudience;
  /** Giờ bắt đầu tùy chỉnh (0..23, bao gồm) */
  startHour?: number;
  /** Giờ kết thúc tùy chỉnh (1..24, không bao gồm) */
  endHour?: number;
  /** Thời điểm tham chiếu ISO để tìm chuyến bay tiếp theo */
  referenceTimeIso?: string;
  /** Số khung giờ yên/ồn nhất cần trích xuất (mặc định 3) */
  topCount?: number;
}

/** Kết quả phân tích QuietFlight dựa trên LAeq mô phỏng (không suy ra dB từ số chuyến bay) */
export interface QuietFlightAnalysisResult {
  status: "ok" | "insufficient_data";
  stationId: string;
  date: string | null;
  audience: QuietFlightAudience;
  hourRange: { startHour: number; endHour: number };
  /** Toàn bộ các giờ có dữ liệu LAeq hợp lệ trong khung giờ xét, sắp xếp từ yên nhất đến ồn nhất */
  rankedHours: HourlyFlightNoiseEntry[];
  /** Các khung giờ yên nhất (xếp theo LAeq thấp nhất) */
  quietestHours: HourlyFlightNoiseEntry[];
  /** Các khung giờ ồn nhất (xếp theo LAeq cao nhất) */
  noisiestHours: HourlyFlightNoiseEntry[];
  /** Thống kê lịch bay tách riêng khỏi mức ồn */
  totalFlights: number;
  departures: number;
  arrivals: number;
  nextFlight: FlightSchedule | null;
  recommendationsVi: {
    quietTitleVi: string;
    quietSummaryVi: string;
    noisyTitleVi: string;
    noisySummaryVi: string;
  };
  timezone: "Asia/Ho_Chi_Minh";
  dataSource: DataSource;
  disclaimerVi: string;
}

/** Phân loại nhóm gợi ý thực tế */
export type RecommendationCategory =
  | "metal_roof"
  | "air_gaps"
  | "standard_glass"
  | "bedroom"
  | "school"
  | "low_budget"
  | "zero_budget";

/** Một mục gợi ý giảm tiếng ồn thực tế */
export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  titleVi: string;
  summaryVi: string;
  actionStepsVi: string[];
  estimatedCostRangeVi: string;
  safetyWarningVi: string;
  priority: "high" | "medium" | "low";
}
