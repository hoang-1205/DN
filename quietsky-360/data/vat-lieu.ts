import {DEFAULT_UPGRADE_CATALOG} from '@quietsky/data/upgrades';
import {getMaterialById} from '@quietsky/data/materials';
import type { BoPhan, LoaiCongTrinh, PhanNha, PhuongAn, VatLieu } from "@/types";

// Cùng nguồn danh mục với lõi Trúc. Mái ngói là giả định bổ sung riêng, R=35.
const r=(id:string)=>{const material=getMaterialById(id);if(!material)throw new Error('Thiếu vật liệu '+id);return material.soundReductionDb;};
export const VAT_LIEU: VatLieu[] = [
  { id: "gach-day", ten: "Tường gạch dày 20 cm", boPhan: "tuong", r: r('wall_brick_200') },
  { id: "gach-mong", ten: "Tường gạch mỏng 10 cm", boPhan: "tuong", r: r('wall_brick_100') },
  { id: "vach-ton", ten: "Vách tôn", boPhan: "tuong", r: r('wall_light_partition') },
  { id: "be-tong", ten: "Mái bê tông", boPhan: "mai", r: r('roof_concrete_slab') },
  { id: "ngoi", ten: "Mái ngói có trần", boPhan: "mai", r: 35 },
  { id: "ton", ten: "Mái tôn", boPhan: "mai", r: r('roof_metal_bare') },
  { id: "kinh-don", ten: "Kính đơn mỏng", boPhan: "cua-so", r: r('window_single_glass') },
  { id: "kinh-day", ten: "Kính dán có gioăng kín", boPhan: "cua-so", r: r('window_laminated_sealed') },
  { id: "kinh-hop", ten: "Kính hộp", boPhan: "cua-so", r: r('window_double_glazed') },
  { id: "kin", ten: "Cửa kín, không hở", boPhan: "khe", r: r('gap_sealed_strip') },
  { id: "ho-it", ten: "Cửa hở ít", boPhan: "khe", r: r('gap_open_crack') },
  { id: "ho-nhieu", ten: "Cửa hở nhiều", boPhan: "khe", r: r('gap_open_crack') },
];

// Chỉ đưa các phương án UI hỗ trợ vào danh mục; giá/R đọc trực tiếp từ lõi.
const phuongAn=(id:string,coreId:string,boPhan:BoPhan):PhuongAn=>{
  const row=DEFAULT_UPGRADE_CATALOG.find(o=>o.id===coreId);
  if(!row)throw new Error('Thiếu phương án '+coreId);
  return {id,ten:row.name,boPhan,gia:row.unitCostVnd,theoM2:row.pricingMode==='per_sqm',rMoi:row.afterSoundReductionDb};
};
export const PHUONG_AN_CHUAN:PhuongAn[]=[phuongAn('gioang','upg_gap_seal_basic','khe'),phuongAn('kinh-hop','upg_window_double_glazed','cua-so')];
export const PHUONG_AN:PhuongAn[]=[...PHUONG_AN_CHUAN,phuongAn('vach','upg_wall_acoustic_lining','tuong'),phuongAn('tran','upg_roof_acoustic_ceiling','mai')];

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

export const PHAN_CHUAN:PhanNha[]=[taoPhan('gach-day',10),taoPhan('kinh-don',2),taoPhan('ho-it',0)];
