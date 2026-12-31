import s from "@/components/HieuUng.module.scss";

export default function Loading() {
  return (
    <div className={`${s.cho} ${s["cho--trang"]}`} role="status">
      <span className={s.cho__vong} />
      Đang mở trang
    </div>
  );
}
