"use client";
import { vietNgay } from "@/lib/gio";
import { coDuLieuNgay, NGAY_CUOI, useNgay } from "@/lib/ngay";
import s from "./NhanMoPhong.module.scss";

export default function NhanMoPhong() {
  const [ngay] = useNgay();
  return (
    <p className={s.nhan} role="note">
      <strong>Dữ liệu mô phỏng ngày {vietNgay(coDuLieuNgay(ngay) ? ngay : NGAY_CUOI)}.</strong> Số đo và lịch bay chưa phải số thật.
    </p>
  );
}
