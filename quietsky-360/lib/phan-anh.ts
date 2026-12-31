import { DS_TRAM } from "@/data/tram";
import type { KetQuaGui, PhanAnh } from "@/types";
import { taoKho, useKho } from "./kho";

// BẢN TẠM: lưu trên trình duyệt. Hoàng thay bằng bảng phan_anh trong Supabase.

const GIOI_HAN_NGAY = 5;
const SO_MAU: Record<string, number> = { "TRAM-01": 9, "TRAM-02": 3, "TRAM-03": 6, "TRAM-04": 1, "TRAM-05": 7, "TRAM-06": 11, "TRAM-07": 2 };
const khoPhanAnh = taoKho<PhanAnh[]>("qs-phan-anh", []);

export async function guiPhanAnh(moi: Omit<PhanAnh, "id" | "lucGui">): Promise<KetQuaGui> {
  const homNay = new Date().toDateString();
  const daGui = khoPhanAnh.lay().filter((p) => p.email === moi.email && new Date(p.lucGui).toDateString() === homNay);
  if (daGui.length >= GIOI_HAN_NGAY) {
    return { ok: false, loi: `Mỗi ngày gửi tối đa ${GIOI_HAN_NGAY} phản ánh. Mai bạn gửi tiếp nhé.` };
  }
  const lucGui = new Date().toISOString();
  khoPhanAnh.dat([{ ...moi, id: lucGui, lucGui }, ...khoPhanAnh.lay()]);
  return { ok: true };
}

export const usePhanAnhCuaToi = (email: string | undefined): PhanAnh[] =>
  useKho(khoPhanAnh).filter((p) => p.email === email);

export function useTongHop(): { tramId: string; ten: string; so: number }[] {
  const ds = useKho(khoPhanAnh);
  return DS_TRAM.map((t) => ({
    tramId: t.id,
    ten: t.ten,
    so: (SO_MAU[t.id] ?? 0) + ds.filter((p) => p.tramId === t.id).length,
  })).sort((a, b) => b.so - a.so);
}
