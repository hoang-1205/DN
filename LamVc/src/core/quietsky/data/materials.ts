import type { AcousticMaterial, ComponentType } from "../types";

/**
 * Danh mục vật liệu âm học mẫu cho vòng sơ khảo QuietSky 360.
 *
 * LƯU Ý KHOA HỌC:
 * - Tất cả chỉ số cản âm (R, đơn vị dB) dưới đây là GIÁ TRỊ GIẢ ĐỊNH MINH HỌA
 *   phục vụ mô phỏng tương đối trong QuietTwin và QuietBudget.
 * - Không phải kết quả đo kiểm phòng thí nghiệm chuẩn ISO 10140 / ASTM E90
 *   và chưa xét đến phổ tần số hoặc chất lượng thi công thực tế.
 */
export const ACOUSTIC_MATERIALS: readonly AcousticMaterial[] = [
  // --- TƯỜNG (WALL) ---
  {
    id: "wall_brick_100",
    name: "Tường gạch ống 10cm tô vữa",
    componentType: "wall",
    soundReductionDb: 42,
    colorHex: "#D97757",
    description: "Tường gạch phổ biến ở nhà dân khu vực nông thôn và đô thị mới.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho vòng sơ khảo (cần khảo sát thực tế)."
  },
  {
    id: "wall_brick_200",
    name: "Tường gạch đặc 20cm tô hai mặt",
    componentType: "wall",
    soundReductionDb: 45,
    colorHex: "#B45309",
    description: "Tường gạch dày hơn, cản âm khá tốt trong điều kiện không có khe nứt.",
    isAssumed: true,
    sourceNote: "Giá trị giả định theo kịch bản mẫu nội bộ QuietSky 360."
  },
  {
    id: "wall_drywall_acoustic",
    name: "Tường gạch ốp vách cách âm (bông khoáng + thạch cao)",
    componentType: "wall",
    soundReductionDb: 52,
    colorHex: "#78350F",
    description: "Cấu kiện tường sau khi bổ sung lớp vách phụ có vật liệu tiêu âm.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa sau cải tạo vách."
  },
  {
    id: "wall_light_partition",
    name: "Vách ngăn nhẹ (tôn hoặc tấm mỏng)",
    componentType: "wall",
    soundReductionDb: 24,
    colorHex: "#94A3B8",
    description: "Vách ngăn nhẹ có khối lượng nhỏ, dễ truyền âm tần số thấp.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho nhà tạm hoặc vách nhẹ."
  },

  // --- MÁI / TRẦN (ROOF) ---
  {
    id: "roof_metal_bare",
    name: "Mái tôn thường không trần",
    componentType: "roof",
    soundReductionDb: 20,
    colorHex: "#64748B",
    description: "Mái tôn mỏng truyền âm mạnh từ trên cao và phát tiếng ồn lớn khi trời mưa.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa; cần lưu ý thêm tiếng ồn do mưa."
  },
  {
    id: "roof_metal_gypsum",
    name: "Mái tôn có trần thạch cao cơ bản",
    componentType: "roof",
    soundReductionDb: 30,
    colorHex: "#475569",
    description: "Mái tôn kết hợp trần thạch cao phẳng, cải thiện phần nào tiếng ồn trên cao.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho nhà ở phổ biến tại Đồng Nai."
  },
  {
    id: "roof_tile_ceiling",
    name: "Mái ngói có trần",
    componentType: "roof",
    soundReductionDb: 35,
    colorHex: "#9A3412",
    description: "Mái ngói kết hợp trần phẳng, cản âm tốt hơn mái tôn thường nhưng thấp hơn mái bê tông.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa đồng bộ giữa lõi thuật toán và giao diện QuietSky 360."
  },
  {
    id: "roof_concrete_slab",
    name: "Mái bê tông cốt thép",
    componentType: "roof",
    soundReductionDb: 46,
    colorHex: "#334155",
    description: "Mái đúc bê tông có khối lượng bề mặt lớn, cản âm tốt hơn mái tôn.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho nhà mái bằng/trường học kiên cố."
  },
  {
    id: "roof_acoustic_ceiling",
    name: "Mái tôn bổ sung trần cách âm (bông khoáng + thạch cao 2 lớp)",
    componentType: "roof",
    soundReductionDb: 40,
    colorHex: "#1E293B",
    description: "Giải pháp nâng cấp trần giúp giảm đáng kể truyền âm qua mái tôn.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa sau cải tạo trần."
  },

  // --- CỬA SỔ (WINDOW) ---
  {
    id: "window_single_glass",
    name: "Cửa sổ kính đơn thường (5mm)",
    componentType: "window",
    soundReductionDb: 25,
    colorHex: "#38BDF8",
    description: "Cửa sổ kính đơn khung nhôm/sắt phổ biến, thường là điểm yếu truyền âm.",
    isAssumed: true,
    sourceNote: "Giá trị giả định theo kịch bản mẫu nội bộ QuietSky 360."
  },
  {
    id: "window_laminated_sealed",
    name: "Cửa sổ kính dán an toàn có gioăng kín",
    componentType: "window",
    soundReductionDb: 31,
    colorHex: "#0284C7",
    description: "Cửa kính dán kết hợp khung kín giúp cải thiện cản âm mức trung bình.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho nâng cấp cửa sổ tầm trung."
  },
  {
    id: "window_double_glazed",
    name: "Cửa sổ kính hộp cách âm (2 lớp có khe khí)",
    componentType: "window",
    soundReductionDb: 35,
    colorHex: "#0369A1",
    description: "Cửa kính hộp 2 lớp kín khít, cải thiện rõ khả năng cản âm qua ô cửa sổ.",
    isAssumed: true,
    sourceNote: "Giá trị giả định theo kịch bản mẫu nội bộ QuietSky 360."
  },

  // --- CỬA RA VÀO (DOOR) ---
  {
    id: "door_hollow_wood",
    name: "Cửa ra vào gỗ rỗng / nhôm kính thường",
    componentType: "door",
    soundReductionDb: 22,
    colorHex: "#A16207",
    description: "Cửa nhẹ dễ rung và truyền âm nếu không có gioăng kín.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa cho vòng sơ khảo."
  },
  {
    id: "door_solid_wood_sealed",
    name: "Cửa gỗ đặc hoặc cửa thép có gioăng kín",
    componentType: "door",
    soundReductionDb: 32,
    colorHex: "#713F12",
    description: "Cửa có khối lượng lớn và hệ gioăng cao su kín quanh khung.",
    isAssumed: true,
    sourceNote: "Giá trị giả định minh họa sau nâng cấp cửa ra vào."
  },

  // --- KHE HỞ (GAP) ---
  {
    id: "gap_open_crack",
    name: "Khe hở quanh khung cửa / chân cửa",
    componentType: "gap",
    soundReductionDb: 0,
    colorHex: "#EF4444",
    description: "Khe hở không khí truyền gần như toàn bộ năng lượng âm thanh (R ≈ 0 dB).",
    isAssumed: true,
    sourceNote: "Giả định vật lý lý thuyết: lỗ hở xuyên suốt có hệ số truyền âm ~1 (R = 0 dB)."
  },
  {
    id: "gap_sealed_strip",
    name: "Khe hở đã dán gioăng / bơm keo kín",
    componentType: "gap",
    soundReductionDb: 45,
    colorHex: "#22C55E",
    description: "Vị trí khe hở đã được bịt kín bằng gioăng cao su/silicone đồng bộ với tường.",
    isAssumed: true,
    sourceNote: "Giá trị giả định theo kịch bản mẫu nội bộ QuietSky 360."
  }
] as const;

/** Tìm vật liệu theo ID */
export function getMaterialById(materialId: string): AcousticMaterial | undefined {
  return ACOUSTIC_MATERIALS.find((material) => material.id === materialId);
}

/** Lọc danh sách vật liệu theo loại cấu kiện */
export function getMaterialsByComponentType(componentType: ComponentType): AcousticMaterial[] {
  return ACOUSTIC_MATERIALS.filter((material) => material.componentType === componentType);
}
