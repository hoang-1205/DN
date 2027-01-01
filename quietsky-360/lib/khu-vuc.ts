import { DS_TRAM } from "@/data/tram";
import { taoKho, useKho } from "./kho";

// Khu người dùng đã chọn, các trang dùng chung nên chỉ phải chọn 1 lần
const khoKhu = taoKho<string>("qs-khu-core-v2", DS_TRAM[0].id, true);

export const useKhuVuc = (): [string, (id: string) => void] => [useKho(khoKhu), khoKhu.dat];
