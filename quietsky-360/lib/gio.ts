// Luôn dùng giờ Việt Nam (UTC+7), không phụ thuộc múi giờ của máy người xem
const LECH = 7 * 3600000;

const sangGioViet = (luc: Date) => new Date(luc.getTime() + LECH);
export const gioViet = (luc: Date): number => sangGioViet(luc).getUTCHours();
export const phutTrongNgay = (luc: Date): number => gioViet(luc) * 60 + sangGioViet(luc).getUTCMinutes();
// Dạng 2026-12-31T09:30 cho ô chọn ngày giờ
export const sangOChon = (luc: Date): string => sangGioViet(luc).toISOString().slice(0, 16);
export const tuOChon = (chu: string): Date => new Date(`${chu}:00+07:00`);
export const vietNgay = (ngay: string): string => ngay.split("-").reverse().join("/");
