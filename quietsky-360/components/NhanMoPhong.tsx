import s from "./NhanMoPhong.module.scss";

export default function NhanMoPhong() {
  return (
    <p className={s.nhan} role="note">
      <strong>Dữ liệu mô phỏng · 31/12/2026.</strong> Số đo và lịch bay thuộc kịch bản mẫu, không phải theo dõi trực tiếp. Thời tiết lấy riêng từ Open-Meteo.
    </p>
  );
}
