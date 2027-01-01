import type { NoiseStation } from "../types";

const DEFAULT_DEMO_UPDATED_AT = "2026-12-31T23:45:00+07:00";

/**
 * Sinh danh sách 4 trạm đo tiếng ồn MÔ PHỎNG quanh khu vực sân bay Long Thành, Đồng Nai
 * theo mốc thời gian tham chiếu (phục vụ chạy demo ở tháng 01/2027 trở đi mà không bị lỗi thời).
 *
 * LƯU Ý: Không tự động dùng `new Date()` ngầm; phải truyền `referenceUpdatedAt` tường minh
 * để đảm bảo minh bạch thời gian mô phỏng và tái lập được trong kiểm thử.
 */
export function generateSimulatedStations(
  referenceUpdatedAt: string = DEFAULT_DEMO_UPDATED_AT
): NoiseStation[] {
  return [
    {
      id: "ST-LT-01",
      name: "Trạm mẫu Bình Sơn – Khu dân cư Bắc",
      areaName: "Xã Bình Sơn (Khu dân cư)",
      latitude: 10.8085,
      longitude: 107.0182,
      areaType: "residential",
      status: "online",
      lastUpdatedAt: referenceUpdatedAt,
      dataSource: "simulated",
      descriptionVi:
        "Trạm mô phỏng đại diện khu dân cư phía Bắc khu vực sân bay Long Thành (dữ liệu giả lập, không phải trạm đo thật)."
    },
    {
      id: "ST-LT-02",
      name: "Trạm mẫu Lộc An – Bình Sơn (Cụm trường học)",
      areaName: "Khu tái định cư Lộc An – Bình Sơn",
      latitude: 10.8012,
      longitude: 106.9865,
      areaType: "school",
      status: "online",
      lastUpdatedAt: referenceUpdatedAt,
      dataSource: "simulated",
      descriptionVi:
        "Trạm mô phỏng đại diện cụm trường học và khu tái định cư phía Tây Bắc (dữ liệu giả lập)."
    },
    {
      id: "ST-LT-03",
      name: "Trạm mẫu Long An – Hành lang phía Tây Nam",
      areaName: "Xã Long An (Hành lang tiếp cận giả định)",
      latitude: 10.7426,
      longitude: 106.9924,
      areaType: "corridor",
      status: "weather_warning",
      lastUpdatedAt: referenceUpdatedAt,
      dataSource: "simulated",
      descriptionVi:
        "Trạm mô phỏng khu vực phía Tây Nam, có kịch bản cảnh báo mưa gió để minh họa lọc cờ chất lượng."
    },
    {
      id: "ST-LT-04",
      name: "Trạm mẫu Cẩm Đường – Khu dân cư Đông Bắc",
      areaName: "Xã Cẩm Đường (Khu hỗn hợp)",
      latitude: 10.7854,
      longitude: 107.0718,
      areaType: "mixed",
      status: "online",
      lastUpdatedAt: referenceUpdatedAt,
      dataSource: "simulated",
      descriptionVi:
        "Trạm mô phỏng khu dân cư hỗn hợp phía Đông Bắc sân bay Long Thành (dữ liệu giả lập)."
    }
  ];
}

/**
 * Danh sách 4 trạm đo mô phỏng mặc định (cố định mốc 31/12/2026 để kiểm thử tái lập).
 */
export const SIMULATED_STATIONS: readonly NoiseStation[] =
  generateSimulatedStations(DEFAULT_DEMO_UPDATED_AT);

/** Tìm trạm mô phỏng theo mã trạm */
export function getStationById(stationId: string): NoiseStation | undefined {
  return SIMULATED_STATIONS.find((station) => station.id === stationId);
}
