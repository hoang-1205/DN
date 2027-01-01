// Máy đo QuietBox chỉ làm sau vòng sơ khảo. Khi có máy thật thì tăng số này
// và cho lib/thong-ke.ts đọc số đo có nguon = "thiet-bi" thay cho số mô phỏng.
export const SO_MAY_DA_LAP: number = 0;

export const BUOC_MAY_DO = [
  { ten: "Nghe", moTa: "Micro INMP441 đặt ngoài trời nghe tiếng ồn." },
  { ten: "Tính", moTa: "Mạch ESP32 đổi thành số dBA ngay tại máy. Không ghi âm, không lưu tiếng nói." },
  { ten: "Gửi", moTa: "Máy gửi con số lên web qua Wi-Fi." },
  { ten: "Hiện", moTa: "Trang này hiện số thật thay cho số mô phỏng." },
];
