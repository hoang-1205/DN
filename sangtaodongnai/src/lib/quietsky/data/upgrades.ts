import type { UpgradeOption } from "../types";

/**
 * Danh mục giải pháp cải tạo cách âm mẫu cho QuietBudget.
 *
 * LƯU Ý QUAN TRỌNG:
 * - Đơn giá và chỉ số cản âm sau cải tạo dưới đây là DỮ LIỆU GIẢ ĐỊNH
 *   (dựa trên khung giá tham khảo nội bộ nhóm để minh họa thuật toán tối ưu).
 * - Khi áp dụng thực tế, cần khảo sát công trình và lấy báo giá cập nhật tại địa phương.
 * - Tuyệt đối không bịt kín lỗ thông gió bắt buộc, lối thoát hiểm hoặc đường thoát khí gas.
 */
export const DEFAULT_UPGRADE_CATALOG: readonly UpgradeOption[] = [
  // --- NHÓM KHE HỞ (GAP) ---
  {
    id: "upg_gap_seal_basic",
    name: "Xử lý khe hở cửa bằng keo silicone và nẹp chân cửa",
    description: "Bịt kín các khe hở quanh khung cửa sổ, khung cửa đi và chân cửa không thuộc hệ thống thông gió bắt buộc.",
    targetComponentType: "gap",
    conflictGroup: "gap_treatment",
    pricingMode: "fixed",
    unitCostVnd: 150_000,
    afterSoundReductionDb: 45,
    implementationDifficulty: "easy",
    safetyNoteVi: "Không bịt các khe thông gió bắt buộc hoặc đường thoát khí bếp gas/máy nước nóng gas.",
    isAssumed: true,
    priceSourceNote: "Giá giả định tham khảo trong khoảng 100.000–200.000đ (tài liệu nội bộ nhóm).",
    acousticSourceNote: "Giả định theo kịch bản mẫu QuietSky 360 (sau bịt khe R = 45 dB)."
  },
  {
    id: "upg_gap_weatherstrip_pro",
    name: "Dán gioăng cao su EPDM kín khít toàn bộ khung cửa",
    description: "Dán gioăng cao su đàn hồi quanh viền cánh cửa sổ và cửa ra vào để giảm lọt âm qua khe.",
    targetComponentType: "gap",
    conflictGroup: "gap_treatment",
    pricingMode: "fixed",
    unitCostVnd: 250_000,
    afterSoundReductionDb: 46,
    implementationDifficulty: "easy",
    safetyNoteVi: "Đảm bảo vẫn mở cửa thông gió định kỳ và không cản trở lối thoát hiểm.",
    isAssumed: true,
    priceSourceNote: "Giá giả định minh họa cho bộ gioăng EPDM nhiều cửa.",
    acousticSourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  },

  // --- NHÓM CỬA SỔ (WINDOW) ---
  {
    id: "upg_window_seal_curtain",
    name: "Gia cố gioăng khung cửa sổ kết hợp rèm vải dày",
    description: "Giải pháp chi phí vừa phải cho cửa sổ kính đơn, hỗ trợ giảm phần nào âm lọt qua viền khung.",
    targetComponentType: "window",
    conflictGroup: "window_upgrade",
    pricingMode: "per_sqm",
    unitCostVnd: 450_000,
    afterSoundReductionDb: 29,
    implementationDifficulty: "easy",
    safetyNoteVi: "Rèm dày chỉ hỗ trợ hạn chế với tiếng ồn tần số thấp; không thay thế cửa kính kín.",
    isAssumed: true,
    priceSourceNote: "Giá giả định minh họa theo m² diện tích ô cửa sổ.",
    acousticSourceNote: "Giá trị giả định minh họa, hiệu quả thực tế phụ thuộc độ kín khung."
  },
  {
    id: "upg_window_double_glazed",
    name: "Thay cửa sổ kính hộp cách âm 2 lớp",
    description: "Thay thế kính đơn thường bằng hệ cửa kính hộp 2 lớp có lớp khí trơ/không khí và gioăng kín.",
    targetComponentType: "window",
    conflictGroup: "window_upgrade",
    pricingMode: "per_sqm",
    unitCostVnd: 1_750_000,
    afterSoundReductionDb: 35,
    implementationDifficulty: "medium",
    safetyNoteVi: "Cần thợ lắp đặt kín viền khung tường; đảm bảo cửa vẫn mở được để thoát hiểm khi cần.",
    isAssumed: true,
    priceSourceNote: "Giá giả định 1,75 triệu đ/m² (nằm trong khoảng tham khảo 1,5–4 triệu đ/m² của nhóm).",
    acousticSourceNote: "Giả định theo kịch bản mẫu QuietSky 360 (kính hộp R = 35 dB)."
  },

  // --- NHÓM CỬA RA VÀO (DOOR) ---
  {
    id: "upg_door_seal_sweep",
    name: "Dán gioăng cao su và thanh chắn chân cửa ra vào",
    description: "Bổ sung gioăng viền khung và thanh chắn đáy cửa để hạn chế âm lọt qua khe cửa ra vào.",
    targetComponentType: "door",
    conflictGroup: "door_upgrade",
    pricingMode: "fixed",
    unitCostVnd: 350_000,
    afterSoundReductionDb: 27,
    implementationDifficulty: "easy",
    safetyNoteVi: "Không làm kẹt cánh cửa hoặc cản trở đóng mở nhanh khi thoát hiểm.",
    isAssumed: true,
    priceSourceNote: "Giá giả định minh họa cho 1 bộ cửa ra vào.",
    acousticSourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  },
  {
    id: "upg_door_solid_acoustic",
    name: "Nâng cấp cánh cửa đặc lõi nặng có gioăng kín",
    description: "Thay cửa rỗng/mỏng bằng cửa gỗ đặc hoặc cửa thép cách âm có gioăng đồng bộ.",
    targetComponentType: "door",
    conflictGroup: "door_upgrade",
    pricingMode: "per_sqm",
    unitCostVnd: 2_200_000,
    afterSoundReductionDb: 34,
    implementationDifficulty: "hard",
    safetyNoteVi: "Cần kiểm tra bản lề chịu tải và tiêu chuẩn an toàn thoát hiểm của công trình.",
    isAssumed: true,
    priceSourceNote: "Giá giả định minh họa theo m² cánh cửa.",
    acousticSourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  },

  // --- NHÓM TƯỜNG / VÁCH (WALL) ---
  {
    id: "upg_wall_acoustic_lining",
    name: "Ốp vách cách âm (khung xương + bông khoáng + thạch cao)",
    description: "Bổ sung lớp vách phụ cách âm ở mặt trong tường hướng về nguồn tiếng ồn.",
    targetComponentType: "wall",
    conflictGroup: "wall_upgrade",
    pricingMode: "per_sqm",
    unitCostVnd: 750_000,
    afterSoundReductionDb: 52,
    implementationDifficulty: "hard",
    safetyNoteVi: "Cần khảo sát kỹ thuật, tránh che lấp ổ điện hoặc gây ẩm mốc tường.",
    isAssumed: true,
    priceSourceNote: "Giá giả định 750.000đ/m² (nằm trong khoảng tham khảo 600.000–950.000đ/m² của nhóm).",
    acousticSourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  },

  // --- NHÓM TRẦN / MÁI (ROOF) ---
  {
    id: "upg_roof_acoustic_ceiling",
    name: "Lắp trần cách âm (bông khoáng + thạch cao 2 lớp)",
    description: "Tạo hệ trần kín phía dưới mái tôn để giảm tiếng ồn máy bay từ trên cao và tiếng mưa gõ mái.",
    targetComponentType: "roof",
    conflictGroup: "roof_upgrade",
    pricingMode: "per_sqm",
    unitCostVnd: 950_000,
    afterSoundReductionDb: 40,
    implementationDifficulty: "hard",
    safetyNoteVi: "Cần kiểm tra kết cấu xà gồ chịu tải và khoảng thông thoáng chống nóng mái.",
    isAssumed: true,
    priceSourceNote: "Giá giả định 950.000đ/m² (nằm trong khoảng tham khảo 800.000–1,2 triệu đ/m² của nhóm).",
    acousticSourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  }
] as const;

/**
 * Danh mục nâng cấp RIÊNG cho kịch bản kiểm thử chuẩn theo đặc tả QuietSky 360:
 * - Bịt khe cơ bản: 150.000đ (R sau cải tạo = 45 dB).
 * - Thay cửa sổ kính hộp: 1.750.000đ/m² (R sau cải tạo = 35 dB).
 *
 * Tham chiếu trực tiếp từ DEFAULT_UPGRADE_CATALOG để không khai báo trùng đơn giá/hệ số,
 * đồng thời tách bạch kịch bản chuẩn khỏi danh mục mở rộng (8 giải pháp).
 */
export const BENCHMARK_UPGRADE_CATALOG: readonly UpgradeOption[] =
  DEFAULT_UPGRADE_CATALOG.filter(
    (option) =>
      option.id === "upg_gap_seal_basic" || option.id === "upg_window_double_glazed"
  );
