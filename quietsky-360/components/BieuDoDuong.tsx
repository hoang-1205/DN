"use client";

import { useRong } from "@/lib/use-rong";
import s from "./BieuDo.module.scss";

interface Props {
  ten: string;
  duLieu: number[];
  nguong: number;
}

const CAO = 160;
const TU = 35;
const DEN = 95;
const TRAI = 36;

export default function BieuDoDuong({ ten, duLieu, nguong }: Props) {
  const { ref, rong } = useRong();
  const y = (v: number) => 8 + (CAO - 16) * (1 - (Math.min(DEN, Math.max(TU, v)) - TU) / (DEN - TU));
  const x = (i: number) => TRAI + ((rong - TRAI - 8) * i) / 39;
  const lech = 40 - duLieu.length;
  const diem = duLieu.map((v, i) => `${x(i + lech)},${y(v)}`).join(" ");
  const cuoi = duLieu[duLieu.length - 1];

  return (
    <figure className={s["bieu-do"]}>
      <figcaption className={s["bieu-do__ten"]}>{ten}</figcaption>
      <div ref={ref}>
        <svg width={rong} height={CAO} role="img" aria-label={ten} className={s["bieu-do__hinh"]}>
          {[40, 60, 80].map((v) => (
            <g key={v}>
              <line x1={TRAI} x2={rong} y1={y(v)} y2={y(v)} className={s["bieu-do__luoi"]} />
              <text x={TRAI - 6} y={y(v) + 4} textAnchor="end" className={s["bieu-do__chu"]}>{v}</text>
            </g>
          ))}
          <line x1={TRAI} x2={rong} y1={y(nguong)} y2={y(nguong)} className={s["bieu-do__nguong"]} />
          <polyline points={diem} className={s["bieu-do__duong"]} />
          {cuoi !== undefined && <circle cx={x(39)} cy={y(cuoi)} r={5} className={s["bieu-do__diem"]} />}
        </svg>
      </div>
    </figure>
  );
}
