import type { TenAnh } from "@/data/anh";
import Anh from "./Anh";
import s from "./DauTrang.module.scss";

export default function DauTrang({ ten, moTa, anh }: { ten: string; moTa: string; anh: TenAnh }) {
  return (
    <div className={s.dau}>
      <div className={s.dau__chu}>
        <h1 className={s["dau__tieu-de"]}>{ten}</h1>
        <p>{moTa}</p>
      </div>
      <div className={s.dau__anh}><Anh ten={anh} dong uuTien /></div>
    </div>
  );
}
