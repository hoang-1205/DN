"use client";

import { coMuaGio } from "@/lib/thoi-tiet";
import type { ThoiTiet as DuLieu } from "@/types";
import { useThoiTiet } from "@/lib/use-gio";
import s from "./ThoiTiet.module.scss";

const HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];

interface Props {
  canhBao: string;
  khung?: boolean; // đặt trong khung cho bằng với ô chọn khu
}

const taMuaGio = ({ mua, gio, huongGio }: DuLieu) =>
  `${mua > 0 ? `mưa ${mua.toLocaleString("vi-VN")} mm` : "không mưa"}, gió ${HUONG[Math.round(huongGio / 45) % 8]} ${Math.round(gio)} km/h`;

export default function ThoiTiet({ canhBao, khung = false }: Props) {
  const tt = useThoiTiet();
  if (khung) {
    const co = tt.trangThai === "xong" ? tt.duLieu : null;
    return (
      <div className={s["thoi-tiet"]}>
        <p className={s["thoi-tiet__nhan"]}>Thời tiết Long Thành{co && ` lúc ${co.luc}`}</p>
        <p className={s["thoi-tiet__khung"]}>
          {co ? <span><strong>{Math.round(co.nhietDo)}°C</strong>, {taMuaGio(co)}</span>
            : tt.trangThai === "loi" ? "Chưa lấy được, tải lại trang sau" : "Đang lấy..."}
        </p>
        {co&&<p>Nguồn mô hình: <a href="https://open-meteo.com/">Open-Meteo</a>. Cập nhật: {co.capNhat}.</p>}
        {co && coMuaGio(co) && <p className={s["thoi-tiet__canh-bao"]}>{canhBao}</p>}
      </div>
    );
  }
  if (tt.trangThai === "dang-tai") return <p className={s["thoi-tiet"]}>Đang lấy thời tiết...</p>;
  if (tt.trangThai === "loi") {
    return <p className={s["thoi-tiet"]}>Chưa lấy được thời tiết. Kiểm tra mạng rồi tải lại trang.</p>;
  }
  const { nhietDo, luc } = tt.duLieu;
  return (
    <div className={s["thoi-tiet"]}>
      <p className={s["thoi-tiet__dong"]}>
        Long Thành lúc {luc}: <strong>{Math.round(nhietDo)}°C</strong>,{" "}{taMuaGio(tt.duLieu)}
      </p>
      <p>Nguồn: <a href="https://open-meteo.com/">Open-Meteo</a>. Cập nhật: {tt.duLieu.capNhat}.</p>
      {coMuaGio(tt.duLieu) && <p className={s["thoi-tiet__canh-bao"]}>{canhBao}</p>}
    </div>
  );
}
