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

// Chỉ cảnh báo đúng thứ đang xảy ra: mưa, gió mạnh hoặc cả hai
const taCanhBao = ({ mua, gio }: DuLieu, them: string) =>
  `${mua > 0 && gio >= 20 ? "Trời mưa, gió mạnh" : mua > 0 ? "Trời đang mưa" : "Gió đang mạnh"}, ${them}`;

export default function ThoiTiet({ canhBao, khung = false }: Props) {
  const tt = useThoiTiet();
  if (khung) {
    const co = tt.trangThai === "xong" ? tt.duLieu : null;
    return (
      <div className={s["thoi-tiet"]}>
        <p className={s["thoi-tiet__nhan"]}>Thời tiết Long Thành</p>
        <p className={s["thoi-tiet__khung"]}>
          {co ? <span><strong>{Math.round(co.nhietDo)}°C</strong>, {taMuaGio(co)}</span>
            : tt.trangThai === "loi" ? "Chưa có dữ liệu, bạn tải lại sau nhé" : "Đang lấy..."}
        </p>
        {co && <p className={s["thoi-tiet__nguon"]}>Nguồn Open-Meteo, cập nhật lúc {co.luc}.</p>}
        {co && coMuaGio(co) && <p className={s["thoi-tiet__canh-bao"]}>{taCanhBao(co, canhBao)}</p>}
      </div>
    );
  }
  if (tt.trangThai === "dang-tai") return <p className={s["thoi-tiet"]}>Đang lấy thời tiết...</p>;
  if (tt.trangThai === "loi") {
    return <p className={s["thoi-tiet"]}>Chưa có dữ liệu thời tiết. Kiểm tra mạng rồi tải lại trang.</p>;
  }
  const { nhietDo, luc } = tt.duLieu;
  return (
    <div className={s["thoi-tiet"]}>
      <p className={s["thoi-tiet__dong"]}>
        Long Thành: <strong>{Math.round(nhietDo)}°C</strong>,{" "}{taMuaGio(tt.duLieu)}
      </p>
      <p className={s["thoi-tiet__nguon"]}>Nguồn Open-Meteo, cập nhật lúc {luc}.</p>
      {coMuaGio(tt.duLieu) && <p className={s["thoi-tiet__canh-bao"]}>{taCanhBao(tt.duLieu, canhBao)}</p>}
    </div>
  );
}
