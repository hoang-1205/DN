"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dangNhap, TAI_KHOAN_DEMO } from "@/lib/auth";
import DauTrang from "./DauTrang";
import f from "./Form.module.scss";
import s from "./Trang.module.scss";

export default function TrangDangNhap() {
  const router = useRouter();
  const muonVe = useSearchParams().get("ve");
  const ve = muonVe === "/phan-anh" || muonVe === "/giai-phap" ? muonVe : "/";
  const [email, setEmail] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [loi, setLoi] = useState("");

  const gui = async (e: React.FormEvent) => {
    e.preventDefault();
    const kq = await dangNhap(email.trim().toLowerCase(), matKhau);
    if (kq.ok) router.push(ve);
    else setLoi(kq.loi);
  };

  return (
    <>
      <DauTrang anh="phuoc-binh" ten="Chào bạn quay lại" moTa="Đăng nhập để gửi phản ánh và lưu hồ sơ nhà. Chỉ xem thì không cần." />
      <div className={s.trang} data-hien>
    <div className={s.trang__form}>
      <p className={s["trang__canh-bao"]}>
        Bản thử, chưa kiểm tra mật khẩu thật. Đừng nhập mật khẩu bạn đang dùng. Email demo: {TAI_KHOAN_DEMO.email}, mật khẩu gõ 8 ký tự bất kỳ.
      </p>
      <form className={f.form} onSubmit={gui}>
        <label className={f.form__o}>
          Email
          <input className={f.form__nhap} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={f.form__o}>
          Mật khẩu
          <input className={f.form__nhap} type="password" autoComplete="current-password" required value={matKhau} onChange={(e) => setMatKhau(e.target.value)} />
        </label>
        {loi && <p className={f.form__loi} role="alert">{loi}</p>}
        <button type="submit" className={f.form__nut}>Đăng nhập</button>
        <p>Chưa có tài khoản? <Link href="/dang-ky">Đăng ký</Link></p>
      </form>
    </div>
      </div>
    </>
  );
}
