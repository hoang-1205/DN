import type { KetQuaGui, NguoiDung } from "@/types";
import { taoKho, useKho } from "./kho";

// BẢN TẠM: chưa kiểm tra mật khẩu thật và không lưu mật khẩu.
// Hoàng thay phần trong các hàm này bằng Supabase Auth, giữ nguyên tên hàm.

export const TAI_KHOAN_DEMO: NguoiDung = {
  hoTen: "Người dùng demo",
  email: "demo@example.com",
  khuVuc: "TRAM-01",
  loai: "nguoi-dan",
};

const khoNguoiDung = taoKho<NguoiDung | null>("qs-nguoi-dung", null);
const khoDaDangKy = taoKho<NguoiDung[]>("qs-da-dang-ky", [TAI_KHOAN_DEMO]);

export const useNguoiDung = (): NguoiDung | null => useKho(khoNguoiDung);

export async function dangKy(nguoiMoi: NguoiDung, matKhau: string): Promise<KetQuaGui> {
  if (matKhau.length < 8) return { ok: false, loi: "Mật khẩu cần ít nhất 8 ký tự." };
  if (khoDaDangKy.lay().some((n) => n.email === nguoiMoi.email)) {
    return { ok: false, loi: "Email này đã có tài khoản. Hãy đăng nhập." };
  }
  khoDaDangKy.dat([...khoDaDangKy.lay(), nguoiMoi]);
  khoNguoiDung.dat(nguoiMoi);
  return { ok: true };
}

export async function dangNhap(email: string, matKhau: string): Promise<KetQuaGui> {
  const nguoi = khoDaDangKy.lay().find((n) => n.email === email);
  if (!nguoi || matKhau.length < 8) return { ok: false, loi: "Email hoặc mật khẩu chưa đúng." };
  khoNguoiDung.dat(nguoi);
  return { ok: true };
}

export async function dangXuat(): Promise<void> {
  khoNguoiDung.dat(null);
}
