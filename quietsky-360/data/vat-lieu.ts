import { getMaterialById } from "@quietsky/data/materials";
import { DEFAULT_UPGRADE_CATALOG } from "@quietsky/data/upgrades";
import type { BoPhan, LoaiCongTrinh, PhanNha, PhuongAn, VatLieu } from "@/types";

// Hệ số và giá lấy thẳng từ danh mục của Trúc (sangtaodongnai) để hai bên không lệch nhau.
// Tất cả là số giả định, chưa phải báo giá hay kết quả đo.
const r = (id: string): number => {
  const vl = getMaterialById(id);
  if (!vl) throw new Error(`Thiếu vật liệu ${id} trong danh mục chung.`);
  return vl.soundReductionDb;
};

export const VAT_LIEU: VatLieu[] = [
  { id: "gach-day", ten: "Tường gạch dày 20 cm", boPhan: "tuong", r: r("wall_brick_200") },
  { id: "gach-mong", ten: "Tường gạch mỏng 10 cm", boPhan: "tuong", r: r("wall_brick_100") },
  { id: "vach-ton", ten: "Vách tôn, vách nhẹ", boPhan: "tuong", r: r("wall_light_partition") },
  { id: "be-tong", ten: "Mái bê tông", boPhan: "mai", r: r("roof_concrete_slab") },
  // Mái ngói chưa có trong danh mục chung, tạm giả định riêng
  { id: "ngoi", ten: "Mái ngói có trần", boPhan: "mai", r: 35 },
  { id: "ton", ten: "Mái tôn", boPhan: "mai", r: r("roof_metal_bare") },
  { id: "kinh-don", ten: "Kính đơn mỏng", boPhan: "cua-so", r: r("window_single_glass") },
  { id: "kinh-day", ten: "Kính dán, khung có gioăng", boPhan: "cua-so", r: r("window_laminated_sealed") },
  { id: "kinh-hop", ten: "Kính hộp", boPhan: "cua-so", r: r("window_double_glazed") },
  { id: "kin", ten: "Cửa kín, không hở", boPhan: "khe", r: r("gap_sealed_strip") },
  { id: "ho-it", ten: "Cửa hở ít", boPhan: "khe", r: r("gap_open_crack") },
  { id: "ho-nhieu", ten: "Cửa hở nhiều", boPhan: "khe", r: r("gap_open_crack") },
];

const viecLam = (id: string, maChung: string, ten: string, boPhan: BoPhan, khoang: string, moRong = false): PhuongAn => {
  const muc = DEFAULT_UPGRADE_CATALOG.find((m) => m.id === maChung);
  if (!muc) throw new Error(`Thiếu giải pháp ${maChung} trong danh mục chung.`);
  return { id, ten, boPhan, khoang, gia: muc.unitCostVnd, theoM2: muc.pricingMode === "per_sqm", rMoi: muc.afterSoundReductionDb, moRong };
};

// Hai việc đầu thuộc kịch bản chuẩn, hai việc sau là phần mở rộng cho tường và mái
export const PHUONG_AN: PhuongAn[] = [
  viecLam("gioang", "upg_gap_seal_basic", "Dán gioăng, bịt khe cửa", "khe", "100.000 đến 200.000đ"),
  viecLam("kinh-hop", "upg_window_double_glazed", "Thay cửa sổ kính hộp", "cua-so", "1,5 đến 4 triệu đồng/m²"),
  viecLam("vach", "upg_wall_acoustic_lining", "Làm vách cách âm", "tuong", "600.000 đến 950.000đ/m²", true),
  viecLam("tran", "upg_roof_acoustic_ceiling", "Làm trần cách âm", "mai", "800.000 đến 1,2 triệu đồng/m²", true),
];

export const TEN_BO_PHAN: Record<BoPhan, string> = {
  tuong: "Tường",
  mai: "Mái",
  "cua-so": "Cửa sổ",
  khe: "Khe hở",
};

const DIEN_TICH_KHE: Record<string, number> = { kin: 0.01, "ho-it": 0.01, "ho-nhieu": 0.03 };

export const taoPhan = (vatLieuId: string, dienTich: number): PhanNha => {
  const vl = VAT_LIEU.find((v) => v.id === vatLieuId) ?? VAT_LIEU[0];
  return {
    boPhan: vl.boPhan,
    vatLieuId: vl.id,
    dienTich: vl.boPhan === "khe" ? DIEN_TICH_KHE[vl.id] : dienTich,
    r: vl.r,
  };
};

export const PHAN_MAC_DINH: Record<LoaiCongTrinh, PhanNha[]> = {
  "nha-o": [taoPhan("gach-day", 10), taoPhan("be-tong", 12), taoPhan("kinh-don", 2), taoPhan("ho-it", 0)],
  "truong-hoc": [taoPhan("gach-day", 24), taoPhan("ngoi", 48), taoPhan("kinh-don", 8), taoPhan("ho-nhieu", 0)],
};

// Kịch bản chuẩn để đối chiếu: tường 10 m², cửa sổ 2 m², khe 0,01 m², không tính mái
export const KICH_BAN_CHUAN = {
  ngoai: 75,
  nganSach: 5000000,
  phan: [taoPhan("gach-day", 10), taoPhan("kinh-don", 2), taoPhan("ho-it", 0)],
};
