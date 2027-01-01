import { TEN_MUC, xepMuc } from "@/lib/thong-ke";
import type { MucOn } from "@/types";
import s from "./ThuocDo.module.scss";

const MUC: MucOn[] = ["thap", "trung-binh", "cao", "rat-cao"];
const TU = 35;
const DEN = 95;

// Thước màu cho biết mức ồn đang ở đâu, từ yên (trái) đến rất ồn (phải)
export default function ThuocDo({ db }: { db: number }) {
  const viTri = ((Math.min(DEN, Math.max(TU, db)) - TU) / (DEN - TU)) * 100;
  return (
    <svg viewBox="0 0 100 15" className={s.thuoc} role="img" aria-label={`${db.toFixed(0)} dBA, ${TEN_MUC[xepMuc(db)].toLowerCase()}`}>
      {MUC.map((m, i) => {
        const x = [0, 33.33, 50, 66.67][i];
        const w = [33.33, 16.67, 16.67, 33.33][i];
        return <rect key={m} x={x + 0.4} y={7} width={w - 0.8} height={6} rx={1} className={`${s.thuoc__doan} ${s[`thuoc__doan--${m}`]} ${m === xepMuc(db) ? s["thuoc__doan--nay"] : ""}`} />;
      })}
      <g transform={`translate(${viTri} 0)`} className={s.thuoc__kim}><path d="M-3,0 H3 L0,6 Z M-0.500,6 h1 v7 h-1 Z" /></g>
    </svg>
  );
}
