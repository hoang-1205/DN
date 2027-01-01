// Ảnh lấy từ Wikimedia Commons. Giấy phép bắt buộc ghi tên người chụp, xem components/Footer.tsx
const LINK = "https://commons.wikimedia.org/wiki/File:";

export const ANH = {
  "san-bay": { src: "/anh/san-bay-long-thanh.jpg", moTa: "Nhà ga sân bay Long Thành nhìn từ trên cao", tacGia: "Hehebisbis", giayPhep: "CC BY-SA 4.0", nguon: `${LINK}Dji-0031-2479-7509-26233946999421542541397.jpg` },
  "quoc-lo": { src: "/anh/quoc-lo-51.jpg", moTa: "Người dân đi xe máy trên quốc lộ 51, Long Thành", tacGia: "trungydang", giayPhep: "CC BY 3.0", nguon: `${LINK}Quoc_lo_51._tt_Long_thanh,_Dong_nai_-_panoramio.jpg` },
  "nha-dan": { src: "/anh/nha-dan.jpg", moTa: "Nhà dân bên đường đất đỏ ở Long Thành", tacGia: "Lam Tr Th", giayPhep: "CC BY-SA 3.0", nguon: `${LINK}Long_Thành_District,_Dong_Nai,_Vietnam_-_panoramio_(36).jpg` },
  "duong-lang": { src: "/anh/duong-lang.jpg", moTa: "Đường làng ở Long Thành", tacGia: "Lam Tr Th", giayPhep: "CC BY-SA 3.0", nguon: `${LINK}Long_Thành_District,_Dong_Nai,_Vietnam_-_panoramio.jpg` },
  "phuoc-binh": { src: "/anh/phuoc-binh.jpg", moTa: "Đường và nhà dân ở Phước Bình, Long Thành", tacGia: "Lam Tr Th", giayPhep: "CC BY-SA 3.0", nguon: `${LINK}Phước_Bình,_Long_Thành,_Đồng_Nai,_Vietnam_-_panoramio_(10).jpg` },
  "tan-son-nhat": { src: "/anh/tan-son-nhat.jpg", moTa: "Máy bay đậu ở sân bay Tân Sơn Nhất", tacGia: "Genghiskhan", giayPhep: "Phạm vi công cộng", nguon: `${LINK}Tansonnhat11.jpg` },
} as const;

export type TenAnh = keyof typeof ANH;
