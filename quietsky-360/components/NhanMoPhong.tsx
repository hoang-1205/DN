"use client";
import {useNgayMoPhong} from "@/lib/use-ngay";
import s from "./NhanMoPhong.module.scss";

export default function NhanMoPhong() {
  const [ngay]=useNgayMoPhong();
  return (
    <p className={s.nhan} role="note">
      <strong>Dữ liệu mô phỏng ngày {ngay.split("-").reverse().join("/")}.</strong> Số đo và lịch bay chưa phải số thật.
    </p>
  );
}
