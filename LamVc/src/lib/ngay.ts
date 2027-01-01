import { DEMO_DATE, DEMO_READINGS } from "./demo-data";
import { taoKho, useKho } from "./kho";

export const NGAY_DAU = DEMO_READINGS[0].timestamp.slice(0, 10);
export const NGAY_CUOI = DEMO_DATE;
export const coDuLieuNgay = (ngay: string): boolean => ngay >= NGAY_DAU && ngay <= NGAY_CUOI;

// Ngày đang xem, trang Theo dõi và Lịch bay dùng chung
const khoNgay = taoKho<string>("qs-ngay", NGAY_CUOI);
export const useNgay = (): [string, (ngay: string) => void] => [useKho(khoNgay), khoNgay.dat];
