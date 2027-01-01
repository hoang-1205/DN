"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DS_TRAM } from "@/data/tram";
import { dangKy } from "@/lib/auth";
import { useKhuVuc } from "@/lib/khu-vuc";
import type { LoaiTaiKhoan } from "@/types";
import ChonTram from "./ChonTram";
import DauTrang from "./DauTrang";
import f from "./Form.module.scss";
import s from "./Trang.module.scss";

export default function TrangDangKy() {
  const router = useRouter();
  const [, setKhu] = useKhuVuc();
  const [hoTen, setHoTen] = useState("");
  const [email, setEmail] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [khuVuc, setKhuVuc] = useState(DS_TRAM[0].id);
  const [loai, setLoai] = useState<LoaiTaiKhoan>("nguoi-dan");
  const [loi, setLoi] = useState("");
  const [busy,setBusy]=useState(false);
  const [thongBao,setThongBao]=useState('');

  const gui = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);setLoi('');setThongBao('');
    const kq = await dangKy({ hoTen: hoTen.trim(), email: email.trim().toLowerCase(), khuVuc, loai }, matKhau);
    setBusy(false);
    if (kq.ok) setKhu(khuVuc);
    if (kq.ok) {setThongBao(kq.thongBao??'Đăng ký thành công.');if(!kq.choXacNhan)router.push("/phan-anh");}
    else setLoi(kq.loi);
  };

  return (
    <>
      <DauTrang anh="phuoc-binh" ten="Tạo tài khoản" moTa="Chỉ cần tên, email và khu bạn ở. Không hỏi căn cước, số điện thoại hay địa chỉ nhà." />
      <div className={s.trang} data-hien>
    <div className={s.trang__form}>
      <p className={s["trang__canh-bao"]}>Xác nhận email sau khi đăng ký. Tài khoản chỉ dùng để lưu hồ sơ và gửi phản ánh.</p>
      <form className={f.form} onSubmit={gui}>
        <label className={f.form__o}>
          Họ tên
          <input className={f.form__nhap} autoComplete="name" required value={hoTen} onChange={(e) => setHoTen(e.target.value)} />
        </label>
        <label className={f.form__o}>
          Email
          <input className={f.form__nhap} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={f.form__o}>
          Mật khẩu
          <input className={f.form__nhap} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={matKhau} onChange={(e) => setMatKhau(e.target.value)} />
          <span className={f["form__goi-y"]}>Ít nhất 12 ký tự.</span>
        </label>
        <ChonTram giaTri={khuVuc} doi={setKhuVuc} nhan="Khu vực gần bạn" />
        <fieldset className={f.form__nhom}>
          <legend>Bạn là</legend>
          <label className={f.form__chon}>
            <input type="radio" name="loai" checked={loai === "nguoi-dan"} onChange={() => setLoai("nguoi-dan")} /> Người dân
          </label>
          <label className={f.form__chon}>
            <input type="radio" name="loai" checked={loai === "truong-hoc"} onChange={() => setLoai("truong-hoc")} /> Trường học
          </label>
        </fieldset>
        {loi && <p className={f.form__loi} role="alert">{loi}</p>}
        {thongBao&&<p role="status">{thongBao}</p>}
        <button type="submit" disabled={busy} className={f.form__nut}>{busy?'Đang đăng ký…':'Đăng ký'}</button>
        <p>Đã có tài khoản? <Link href="/dang-nhap">Đăng nhập</Link></p>
      </form>
    </div>
      </div>
    </>
  );
}
