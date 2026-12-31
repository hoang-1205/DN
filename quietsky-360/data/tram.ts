import type { TramDo } from "@/types";

// Tọa độ lấy theo tên khu trên OpenStreetMap (tên xã cũ, trước khi sáp nhập).
// 2 trường học là mẫu, vị trí tự đặt. Chưa có trạm đo thật nào ở đây.
export const SAN_BAY: [number, number] = [10.7758, 107.0395];

export const DS_TRAM: TramDo[] = [
  { id: "TRAM-01", ten: "Bình Sơn", loai: "khu-dan-cu", viTri: [10.7935, 107.0197], trangThai: "hoat-dong", nenNgay: 56, nenDem: 45, mucMayBay: 97 },
  { id: "TRAM-02", ten: "Long Phước", loai: "khu-dan-cu", viTri: [10.7176, 107.0204], trangThai: "hoat-dong", nenNgay: 53, nenDem: 43, mucMayBay: 88 },
  { id: "TRAM-03", ten: "Bàu Cạn", loai: "khu-dan-cu", viTri: [10.7261, 107.0789], trangThai: "hoat-dong", nenNgay: 51, nenDem: 42, mucMayBay: 94 },
  { id: "TRAM-04", ten: "Cẩm Đường", loai: "khu-dan-cu", viTri: [10.7935, 107.1169], trangThai: "hoat-dong", nenNgay: 48, nenDem: 40, mucMayBay: 81 },
  { id: "TRAM-05", ten: "Trung tâm Long Thành", loai: "khu-dan-cu", viTri: [10.7805, 106.9521], trangThai: "hoat-dong", nenNgay: 66, nenDem: 55, mucMayBay: 80 },
  { id: "TRAM-06", ten: "Trường học mẫu A", loai: "truong-hoc", viTri: [10.765, 107.098], trangThai: "hoat-dong", nenNgay: 57, nenDem: 41, mucMayBay: 101 },
  { id: "TRAM-07", ten: "Trường học mẫu B", loai: "truong-hoc", viTri: [10.745, 106.972], trangThai: "mat-ket-noi", nenNgay: 58, nenDem: 42, mucMayBay: 85 },
];

export const timTram = (id: string): TramDo =>
  DS_TRAM.find((t) => t.id === id) ?? DS_TRAM[0];
