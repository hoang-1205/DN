import type { HomeModel, VerificationInput } from "../types";

/**
 * Các kịch bản nhà ở, trường học và đối chiếu QuietVerify mẫu cho trang Giải pháp.
 * Mọi kịch bản đều mang nhãn "simulated" để minh họa vòng sơ khảo.
 */

/**
 * Kịch bản chuẩn theo tài liệu đặc tả QuietSky 360:
 * - Tường 10 m² (45 dB), Cửa sổ 2 m² (25 dB), Khe hở 0,01 m² (0 dB).
 * - Kết quả lý thuyết: R_total ≈ 28,6 dB; khe hở đóng góp truyền âm lớn nhất.
 * - Với ngân sách 5 triệu đồng: bịt khe (150k) + kính hộp 2 m² (3,5 triệu) = 3,65 triệu,
 *   dư 1,35 triệu, R tăng ≈ 12,4 dB (từ 28,6 dB lên 41,0 dB).
 */
export const BENCHMARK_HOME_SCENARIO: HomeModel = {
  id: "demo-benchmark-wall-window-gap",
  name: "Mặt đứng mẫu chuẩn (Tường + Cửa sổ + Khe hở)",
  buildingType: "residential",
  outdoorNoiseDb: 75,
  hasMetalRoof: false,
  roomPurpose: "bedroom",
  dataSource: "simulated",
  components: [
    {
      id: "wall-1",
      type: "wall",
      label: "Tường gạch đặc 20cm",
      areaSqm: 10,
      soundReductionDb: 45,
      materialId: "wall_brick_200",
      materialName: "Tường gạch đặc 20cm tô hai mặt",
      colorHex: "#B45309"
    },
    {
      id: "window-1",
      type: "window",
      label: "Cửa sổ kính đơn 5mm",
      areaSqm: 2,
      soundReductionDb: 25,
      materialId: "window_single_glass",
      materialName: "Cửa sổ kính đơn thường (5mm)",
      colorHex: "#38BDF8"
    },
    {
      id: "gap-1",
      type: "gap",
      label: "Khe hở quanh khung cửa",
      areaSqm: 0.01,
      soundReductionDb: 0,
      materialId: "gap_open_crack",
      materialName: "Khe hở quanh khung cửa / chân cửa",
      colorHex: "#EF4444"
    }
  ]
};

/** Kịch bản nhà dân mái tôn phổ biến quanh khu vực Long Thành */
export const METAL_ROOF_HOME_SCENARIO: HomeModel = {
  id: "demo-metal-roof-house",
  name: "Nhà cấp 4 mái tôn – Xã Bình Sơn (Mẫu)",
  buildingType: "residential",
  outdoorNoiseDb: 72,
  hasMetalRoof: true,
  roomPurpose: "bedroom",
  dataSource: "simulated",
  components: [
    {
      id: "wall-main",
      type: "wall",
      label: "Tường gạch ống 10cm",
      areaSqm: 24,
      soundReductionDb: 42,
      materialId: "wall_brick_100",
      materialName: "Tường gạch ống 10cm tô vữa",
      colorHex: "#D97757"
    },
    {
      id: "roof-main",
      type: "roof",
      label: "Mái tôn thường không trần",
      areaSqm: 20,
      soundReductionDb: 20,
      materialId: "roof_metal_bare",
      materialName: "Mái tôn thường không trần",
      colorHex: "#64748B"
    },
    {
      id: "window-main",
      type: "window",
      label: "Cửa sổ kính đơn",
      areaSqm: 3,
      soundReductionDb: 25,
      materialId: "window_single_glass",
      materialName: "Cửa sổ kính đơn thường (5mm)",
      colorHex: "#38BDF8"
    },
    {
      id: "door-main",
      type: "door",
      label: "Cửa đi gỗ rỗng",
      areaSqm: 2,
      soundReductionDb: 22,
      materialId: "door_hollow_wood",
      materialName: "Cửa ra vào gỗ rỗng / nhôm kính thường",
      colorHex: "#A16207"
    },
    {
      id: "gap-main",
      type: "gap",
      label: "Khe hở khung và chân cửa",
      areaSqm: 0.02,
      soundReductionDb: 0,
      materialId: "gap_open_crack",
      materialName: "Khe hở quanh khung cửa / chân cửa",
      colorHex: "#EF4444"
    }
  ]
};

/** Kịch bản phòng học tiêu chuẩn tại cụm trường học gần sân bay */
export const SCHOOL_CLASSROOM_SCENARIO: HomeModel = {
  id: "demo-school-classroom",
  name: "Phòng học mẫu – Khu tái định cư Lộc An – Bình Sơn",
  buildingType: "school",
  outdoorNoiseDb: 68,
  hasMetalRoof: false,
  roomPurpose: "classroom",
  dataSource: "simulated",
  components: [
    {
      id: "school-wall",
      type: "wall",
      label: "Tường gạch đặc lớp học",
      areaSqm: 28,
      soundReductionDb: 45,
      materialId: "wall_brick_200",
      materialName: "Tường gạch đặc 20cm tô hai mặt",
      colorHex: "#B45309"
    },
    {
      id: "school-roof",
      type: "roof",
      label: "Sàn / mái bê tông cốt thép",
      areaSqm: 45,
      soundReductionDb: 46,
      materialId: "roof_concrete_slab",
      materialName: "Mái bê tông cốt thép",
      colorHex: "#334155"
    },
    {
      id: "school-window",
      type: "window",
      label: "Hệ cửa sổ kính đơn hướng hành lang",
      areaSqm: 8,
      soundReductionDb: 25,
      materialId: "window_single_glass",
      materialName: "Cửa sổ kính đơn thường (5mm)",
      colorHex: "#38BDF8"
    },
    {
      id: "school-door",
      type: "door",
      label: "Cửa ra vào lớp học",
      areaSqm: 3.6,
      soundReductionDb: 22,
      materialId: "door_hollow_wood",
      materialName: "Cửa ra vào gỗ rỗng / nhôm kính thường",
      colorHex: "#A16207"
    },
    {
      id: "school-gap",
      type: "gap",
      label: "Khe hở quanh cửa sổ và cửa chính",
      areaSqm: 0.03,
      soundReductionDb: 0,
      materialId: "gap_open_crack",
      materialName: "Khe hở quanh khung cửa / chân cửa",
      colorHex: "#EF4444"
    }
  ]
};

/** Kịch bản đối chiếu QuietVerify chuẩn theo đặc tả (cải thiện 8 dB, lệch 2 dB) */
export const DEMO_VERIFICATION_SCENARIO: VerificationInput = {
  outdoorBeforeDb: 75,
  indoorBeforeDb: 53,
  outdoorAfterDb: 75,
  indoorAfterDb: 45,
  predictedImprovementDb: 10,
  dataSource: "simulated",
  measurementNote:
    "Kịch bản mô phỏng minh họa phương pháp so sánh chênh lệch trong/ngoài trước và sau cải tạo (chưa có phép đo thiết bị thật)."
};

export const DEMO_HOME_SCENARIOS: readonly HomeModel[] = [
  BENCHMARK_HOME_SCENARIO,
  METAL_ROOF_HOME_SCENARIO,
  SCHOOL_CLASSROOM_SCENARIO
] as const;
