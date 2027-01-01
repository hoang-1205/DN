import { DS_TRAM } from "@/data/tram";
import s from "./Form.module.scss";

interface Props {
  giaTri: string;
  doi: (id: string) => void;
  nhan?: string;
}

export default function ChonTram({ giaTri, doi, nhan = "Khu vực hoặc trường học" }: Props) {
  return (
    <label className={s.form__o}>
      {nhan}
      <select value={giaTri} onChange={(e) => doi(e.target.value)} className={s.form__nhap}>
        <optgroup label="Khu dân cư">
          {DS_TRAM.filter((t) => t.loai === "khu-dan-cu").map((t) => (
            <option key={t.id} value={t.id}>{t.ten}</option>
          ))}
        </optgroup>
        <optgroup label="Trường học">
          {DS_TRAM.filter((t) => t.loai === "truong-hoc").map((t) => (
            <option key={t.id} value={t.id}>{t.ten}</option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}
