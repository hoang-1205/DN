import type { HomeModel, Recommendation, RecommendationCategory } from "./types";

const STANDARD_SAFETY_WARNING_VI =
  "Cảnh báo an toàn: Tuyệt đối KHÔNG bịt kín các lỗ thông gió bắt buộc, lối thoát hiểm hoặc đường thoát khí của bếp gas, máy nước nóng gas.";

/**
 * Hệ thống gợi ý thực tế theo 7 nhóm hoàn cảnh sử dụng quanh khu vực sân bay Long Thành.
 * Ưu tiên các giải pháp ít tốn kém, khả thi và không gắn con số giảm dB thiếu căn cứ
 * cho các biện pháp sinh hoạt 0 đồng.
 */
export const RECOMMENDATIONS_CATALOG: readonly Recommendation[] = [
  // 1. Nhà mái tôn
  {
    id: "rec-metal-roof-01",
    category: "metal_roof",
    titleVi: "Giảm tiếng ồn trên cao và tiếng mưa cho nhà mái tôn",
    summaryVi:
      "Mái tôn mỏng có khối lượng nhẹ, dễ truyền tiếng ồn máy bay từ trên cao và phát tiếng gõ lớn khi trời mưa.",
    actionStepsVi: [
      "Kiểm tra và siết chặt lại các vít tôn bị lỏng để hạn chế rung lắc khi có gió mạnh hoặc tiếng ồn tần số thấp.",
      "Nếu có ngân sách trung bình – khá, ưu tiên lắp thêm lớp trần thạch cao kết hợp bông khoáng phía dưới mái tôn.",
      "Với chi phí thấp hơn, có thể bổ sung tấm cách nhiệt – tiêu âm dán mặt dưới tôn (hiệu quả giảm ồn hạn chế nhưng giúp giảm nóng và giảm tiếng mưa rơi)."
    ],
    estimatedCostRangeVi: "Từ vài trăm nghìn (gia cố) đến 800.000–1.200.000đ/m² (làm trần cách âm, giá giả định)",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Khi làm trần dưới mái tôn, cần giữ khoảng thông thoáng chống nóng và kiểm tra khả năng chịu tải của xà gồ.`,
    priority: "high"
  },

  // 2. Nhà có nhiều khe hở
  {
    id: "rec-air-gaps-01",
    category: "air_gaps",
    titleVi: "Xử lý khe hở quanh khung cửa và chân cửa (ưu tiên hàng đầu)",
    summaryVi:
      "Khe hở dù diện tích rất nhỏ nhưng truyền gần như toàn bộ năng lượng âm thanh (R ≈ 0 dB), thường làm giảm mạnh hiệu quả cách âm của cả bức tường.",
    actionStepsVi: [
      "Dùng đèn pin kiểm tra các khe lọt sáng quanh viền khung cửa sổ, cửa ra vào và khe dưới chân cửa.",
      "Dán gioăng cao su EPDM dạng chữ D/E dọc theo khung cánh cửa và gắn thanh chắn cao su dưới chân cửa.",
      "Bơm keo silicone trám các khe nứt nhỏ giữa khung bao cửa và tường gạch."
    ],
    estimatedCostRangeVi: "Khoảng 100.000–350.000đ (giá giả định, có thể tự làm tại nhà)",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Chỉ bịt khe hở ngoài ý muốn quanh khung cửa, không bịt ô thoáng phòng bếp hoặc nhà vệ sinh.`,
    priority: "high"
  },

  // 3. Nhà có cửa kính thông thường
  {
    id: "rec-standard-glass-01",
    category: "standard_glass",
    titleVi: "Cải thiện cửa sổ kính đơn thông thường",
    summaryVi:
      "Cửa sổ kính đơn mỏng 5mm thường là điểm truyền âm yếu nhất sau khe hở, đặc biệt tại mặt đứng hướng về phía hành lang bay.",
    actionStepsVi: [
      "Đóng kín chốt khóa đa điểm hoặc gia cố khóa ép để cánh cửa ôm sát khung khi cần yên tĩnh.",
      "Lắp gioăng kín viền cánh cửa kính kết hợp rèm vải dày phủ rộng hơn khung cửa (hỗ trợ hạn chế với tần số trung – cao).",
      "Nếu có ngân sách vài triệu đồng, ưu tiên thay cửa sổ kính hộp 2 lớp tại phòng ngủ hoặc phòng học trước thay vì thay toàn bộ nhà."
    ],
    estimatedCostRangeVi: "Từ 300.000đ (gioăng + phụ kiện) đến 1,5–4 triệu đ/m² (kính hộp, giá giả định)",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Cửa sổ cải tạo vẫn phải mở được dễ dàng để thông gió tự nhiên và làm lối thoát hiểm khi khẩn cấp.`,
    priority: "high"
  },

  // 4. Phòng ngủ
  {
    id: "rec-bedroom-01",
    category: "bedroom",
    titleVi: "Tối ưu yên tĩnh cho phòng ngủ (ưu tiên ban đêm)",
    summaryVi:
      "Giấc ngủ dễ bị gián đoạn bởi tiếng ồn ban đêm; nên tập trung ngân sách vào phòng ngủ thay vì trải đều toàn bộ ngôi nhà.",
    actionStepsVi: [
      "Bố trí phòng ngủ ở phía ít hướng trực tiếp ra đường lớn hoặc hành lang tiếp cận hơn nếu mặt bằng cho phép.",
      "Ưu tiên bịt khe hở cửa và cải thiện cửa sổ riêng cho phòng ngủ.",
      "Bổ sung thảm, rèm dày và tủ quần áo đặt sát bức tường hướng nguồn ồn để tăng nhẹ khả năng hấp thụ âm trong phòng (không thay thế cách âm vỏ bao che)."
    ],
    estimatedCostRangeVi: "0đ (bố trí lại) đến vài triệu đồng (nâng cấp cửa sổ phòng ngủ)",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Nếu đóng kín cửa khi ngủ, cần đảm bảo thông gió cơ học hoặc trao đổi không khí an toàn trong phòng.`,
    priority: "high"
  },

  // 5. Trường học
  {
    id: "rec-school-01",
    category: "school",
    titleVi: "Giải pháp giảm ảnh hưởng tiếng ồn cho phòng học và trường học",
    summaryVi:
      "Tiếng ồn cao có thể ảnh hưởng đến khả năng nghe giảng và tập trung của học sinh; cần kết hợp sắp xếp lịch và cải tạo trọng điểm.",
    actionStepsVi: [
      "Ưu tiên cải tạo khe hở cửa và hệ cửa sổ tại các phòng học nằm sát mặt đường hoặc hướng về phía sân bay.",
      "Tham khảo khung giờ yên tĩnh/nhiều chuyến trong kịch bản để bố trí giờ nghe nói ngoại ngữ, giờ kiểm tra hoặc giờ nghỉ trưa hợp lý hơn.",
      "Tổ chức đo khảo sát thực tế nhiều thời điểm và phối hợp đơn vị chuyên môn trước khi đầu tư cải tạo quy mô lớn."
    ],
    estimatedCostRangeVi: "0đ (sắp xếp lịch) đến đầu tư theo từng phòng học ưu tiên",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Phòng học đông học sinh bắt buộc đảm bảo thông gió tự nhiên/cơ học đạt chuẩn và tuyệt đối giữ thông thoáng lối thoát nạn.`,
    priority: "high"
  },

  // 6. Người có ngân sách thấp
  {
    id: "rec-low-budget-01",
    category: "low_budget",
    titleVi: "Lộ trình cải tạo từng bước cho ngân sách thấp (dưới 1 triệu đồng)",
    summaryVi:
      "Với ngân sách hạn chế, hiệu quả trên mỗi đồng chi ra cao nhất thường nằm ở việc xử lý các khe hở trước khi nghĩ đến thay vật liệu đắt tiền.",
    actionStepsVi: [
      "Bước 1: Mua gioăng cao su dán khung cửa và thanh chắn chân cửa tự lắp đặt cho phòng cần yên tĩnh nhất.",
      "Bước 2: Dùng keo silicone trám các khe hở nhỏ quanh khung bao cửa sổ.",
      "Bước 3: Kết hợp thói quen đóng cửa vào khung giờ cao điểm và tận dụng rèm vải dày sẵn có."
    ],
    estimatedCostRangeVi: "150.000–800.000đ (giá giả định)",
    safetyWarningVi: STANDARD_SAFETY_WARNING_VI,
    priority: "high"
  },

  // 7. Người không có ngân sách cải tạo (0 đồng)
  {
    id: "rec-zero-budget-01",
    category: "zero_budget",
    titleVi: "Biện pháp giảm ảnh hưởng tiếng ồn với ngân sách 0 đồng",
    summaryVi:
      "Khi chưa có kinh phí cải tạo vật lý, vẫn có thể giảm tác động sinh hoạt thông qua tổ chức không gian và thời gian (không gán con số giảm dB thiếu căn cứ).",
    actionStepsVi: [
      "Chuyển khu vực nghỉ ngơi, học tập sang phòng nằm sâu bên trong hoặc khuất hướng nguồn ồn nếu có thể.",
      "Đóng kín các cửa sẵn có vào khung giờ cao điểm ồn và mở cửa thông gió lại vào khung giờ yên tĩnh hơn.",
      "Bố trí lịch học bài, họp trực tuyến hoặc nghỉ trưa tránh các khung giờ thường có mật độ tiếng ồn cao theo biểu đồ tham khảo.",
      "Theo dõi và ghi nhận phản ánh khu vực qua QuietVoice để cộng đồng có thêm dữ liệu đề xuất khảo sát."
    ],
    estimatedCostRangeVi: "0 đồng",
    safetyWarningVi: `${STANDARD_SAFETY_WARNING_VI} Luôn đảm bảo lưu thông không khí trong nhà khi đóng cửa.`,
    priority: "medium"
  }
] as const;

/** Lấy danh sách gợi ý theo danh mục */
export function getRecommendationsByCategory(category: RecommendationCategory): Recommendation[] {
  return RECOMMENDATIONS_CATALOG.filter((item) => item.category === category);
}

/** Lấy danh sách gợi ý dành riêng cho ngân sách 0 đồng */
export function getZeroBudgetRecommendations(): Recommendation[] {
  return getRecommendationsByCategory("zero_budget");
}

/**
 * Chọn lọc các gợi ý phù hợp theo đặc điểm hồ sơ nhà và ngân sách hiện tại.
 */
export function getContextualRecommendations(
  home: HomeModel,
  budgetVnd?: number
): Recommendation[] {
  const categories = new Set<RecommendationCategory>();

  if (home.hasMetalRoof || home.components.some((c) => c.materialId?.startsWith("roof_metal"))) {
    categories.add("metal_roof");
  }
  if (home.components.some((c) => c.type === "gap" && c.soundReductionDb <= 5)) {
    categories.add("air_gaps");
  }
  if (home.components.some((c) => c.type === "window" && c.soundReductionDb <= 26)) {
    categories.add("standard_glass");
  }
  if (home.buildingType === "school" || home.roomPurpose === "classroom") {
    categories.add("school");
  }
  if (home.roomPurpose === "bedroom") {
    categories.add("bedroom");
  }
  if (typeof budgetVnd === "number") {
    if (budgetVnd <= 0) {
      categories.add("zero_budget");
    } else if (budgetVnd < 1_000_000) {
      categories.add("low_budget");
    }
  }

  // Luôn đảm bảo có ít nhất gợi ý 0 đồng nếu không khớp điều kiện nào khác
  if (categories.size === 0) {
    categories.add("zero_budget");
  }

  return RECOMMENDATIONS_CATALOG.filter((item) => categories.has(item.category));
}
