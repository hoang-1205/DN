"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dangNhap } from "@/lib/auth";
import f from "./Form.module.scss";
import KhungTaiKhoan from "./KhungTaiKhoan";

export default function TrangDangNhap() {
  const router = useRouter();
  const muonVe = useSearchParams().get("ve");
  const ve = muonVe === "/phan-anh" || muonVe === "/giai-phap" ? muonVe : "/";
  const [email, setEmail] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [loi, setLoi] = useState("");
  const [busy,setBusy]=useState(false);

  const gui = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);setLoi('');
    const kq = await dangNhap(email.trim().toLowerCase(), matKhau);
    setBusy(false);
    if (kq.ok) router.push(ve);
    else setLoi(kq.loi);
  };

  return (
    <KhungTaiKhoan ten="Chào bạn quay lại" moTa="Đăng nhập để gửi phản ánh và lưu hồ sơ nhà. Chỉ xem thì không cần.">
      <form className={f.form} onSubmit={gui}>
        <label className={f.form__o}>
          Email
          <input className={f.form__nhap} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={f.form__o}>
          Mật khẩu
          <input className={f.form__nhap} type="password" autoComplete="current-password" required value={matKhau} onChange={(e) => setMatKhau(e.target.value)} />
          <span className={f["form__goi-y"]}>Nếu bạn nhận được email xác nhận, hãy bấm link trong đó trước.</span>
        </label>
        {loi && <p className={f.form__loi} role="alert">{loi}</p>}
        <button type="submit" disabled={busy} className={f.form__nut}>{busy?'Đang đăng nhập…':'Đăng nhập'}</button>
        <p>Chưa có tài khoản? <Link href="/dang-ky">Đăng ký</Link></p>
      </form>
    </KhungTaiKhoan>
  );
}
