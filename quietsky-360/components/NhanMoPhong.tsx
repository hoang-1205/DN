import s from "./NhanMoPhong.module.scss";

export default function NhanMoPhong() {
  return (
    <p className={s.nhan} role="note">
      <strong>Dữ liệu mô phỏng ngày 31/12/2026.</strong> Số đo và lịch bay chưa phải số thật.
    </p>
  );
}
