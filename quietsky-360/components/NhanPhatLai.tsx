import s from "./NhanPhatLai.module.scss";

export default function NhanPhatLai({ chu = "Phát lại dữ liệu mô phỏng" }: { chu?: string }) {
  return <span className={s.nhan}>{chu}</span>;
}
