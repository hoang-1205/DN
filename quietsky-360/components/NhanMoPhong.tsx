import s from "./NhanMoPhong.module.scss";

export default function NhanMoPhong() {
  return (
    <p className={s.nhan} role="note">
      <strong>Dữ liệu mô phỏng.</strong> Số đo và lịch bay trên web chưa phải số liệu thật.
    </p>
  );
}
