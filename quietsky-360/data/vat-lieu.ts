import type { BoPhan, LoaiCongTrinh, PhanNha, PhuongAn, VatLieu } from "@/types";

// Trúc: chỉ số cản âm R dưới đây là số giả định, cần thay bằng số có nguồn
export const VAT_LIEU: VatLieu[] = [
  { id: "gach-day", ten: "Tường gạch dày 20 cm", boPhan: "tuong", r: 45 },
  { id: "gach-mong", ten: "Tường gạch mỏng 10 cm", boPhan: "tuong", r: 40 },
  { id: "vach-ton", ten: "Vách tôn", boPhan: "tuong", r: 25 },
  { id: "be-tong", ten: "Mái bê tông", boPhan: "mai", r: 50 },
  { id: "ngoi", ten: "Mái ngói có trần", boPhan: "mai", r: 35 },
  { id: "ton", ten: "Mái tôn", boPhan: "mai", r: 25 },
  { id: "kinh-don", ten: "Kính đơn mỏng", boPhan: "cua-so", r: 25 },
  { id: "kinh-day", ten: "Kính đơn dày", boPhan: "cua-so", r: 29 },
  { id: "kinh-hop", ten: "Kính hộp", boPhan: "cua-so", r: 35 },
  { id: "kin", ten: "Cửa kín, không hở", boPhan: "khe", r: 45 },
  { id: "ho-it", ten: "Cửa hở ít", boPhan: "khe", r: 0 },
  { id: "ho-nhieu", ten: "Cửa hở nhiều", boPhan: "khe", r: 0 },
];

// Lấy giá cao nhất trong khoảng tham khảo để không vượt ngân sách
export const PHUONG_AN: PhuongAn[] = [
  { id: "gioang", ten: "Dán gioăng, bịt khe cửa", boPhan: "khe", gia: 200000, theoM2: false, rMoi: 45 },
  { id: "kinh-hop", ten: "Thay cửa sổ kính hộp", boPhan: "cua-so", gia: 4000000, theoM2: true, rMoi: 35 },
  { id: "vach", ten: "Làm vách cách âm", boPhan: "tuong", gia: 950000, theoM2: true, rMoi: 52 },
  { id: "tran", ten: "Làm trần cách âm", boPhan: "mai", gia: 1200000, theoM2: true, rMoi: 52 },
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
