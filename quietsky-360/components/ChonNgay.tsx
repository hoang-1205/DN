import { NGAY_CUOI, NGAY_DAU } from "@/lib/ngay";
import { vietNgay } from "@/lib/gio";
import s from "./Form.module.scss";

export default function ChonNgay({ giaTri, doi }: { giaTri: string; doi: (ngay: string) => void }) {
  return (
    <label className={s.form__o}>
      Ngày
      <input type="date" className={s.form__nhap} value={giaTri} onChange={(e) => doi(e.target.value)}
        title={`Có số mô phỏng từ ${vietNgay(NGAY_DAU)} đến ${vietNgay(NGAY_CUOI)}`} />
    </label>
  );
}
