import { vietNgay } from "@/lib/gio";
import { NGAY_CUOI, NGAY_DAU } from "@/lib/ngay";
import s from "./Trang.module.scss";

export default function ChuaCoDuLieu({ veNgayCuoi }: { veNgayCuoi: () => void }) {
  return (
    <section className={s.trang__khung}>
      <p className={s.trang__cau}>Chưa có dữ liệu</p>
      <p>Web chỉ có số mô phỏng từ {vietNgay(NGAY_DAU)} đến {vietNgay(NGAY_CUOI)}.</p>
      <button type="button" className={s.trang__nut} onClick={veNgayCuoi}>Xem ngày {vietNgay(NGAY_CUOI)}</button>
    </section>
  );
}
