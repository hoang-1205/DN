import type { HoSoNha } from "@/types";
import { taoKho, useKho } from "./kho";

// BẢN TẠM: lưu trên trình duyệt. Hoàng thay bằng bảng nha trong Supabase.
const khoNha = taoKho<Record<string, HoSoNha>>("qs-nha", {});

export async function luuNha(email: string, nha: HoSoNha): Promise<void> {
  khoNha.dat({ ...khoNha.lay(), [email]: nha });
}

export const useNhaDaLuu = (email: string | undefined): HoSoNha | null => {
  const ds = useKho(khoNha);
  return email ? (ds[email] ?? null) : null;
};
