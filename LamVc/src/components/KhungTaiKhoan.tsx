import type { ReactNode } from "react";
import Anh from "./Anh";
import s from "./KhungTaiKhoan.module.scss";

// Khung chung cho trang Đăng nhập và Đăng ký: ảnh có chữ bên trái, mẫu điền bên phải, cao bằng nhau
export default function KhungTaiKhoan({ ten, moTa, children }: { ten: string; moTa: string; children: ReactNode }) {
  return (
    <div className={s["tai-khoan"]}>
      <div className={s["tai-khoan__anh"]}>
        <Anh ten="phuoc-binh" uuTien />
        <div className={s["tai-khoan__chu"]}>
          <h1>{ten}</h1>
          <p>{moTa}</p>
        </div>
      </div>
      <div className={s["tai-khoan__mau"]}>{children}</div>
    </div>
  );
}
