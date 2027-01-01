"use client";

import { useState } from "react";
import { dinhDangSo } from "@/lib/thong-ke";
import { useRong } from "@/lib/use-rong";
import type { MucOn } from "@/types";
import s from "./BieuDo.module.scss";

export interface Cot {
  nhan: string;
  giaTri: number;
  muc?: MucOn;
}

interface Props {
  ten: string;
  duLieu: Cot[];
  donVi: string;
  tu?: number;
  nguong?: number;
  soLe?: number;
  to?: boolean;
}


const LE = { tren: 16, duoi: 28, trai: 36 };

export default function BieuDoCot({ ten, duLieu, donVi, tu = 0, nguong, soLe = 0, to = false }: Props) {
  const CAO = to ? 340 : 240;
  const { ref, rong } = useRong();
  const [chon, setChon] = useState<number | null>(null);
  const lonNhat = Math.max(...duLieu.map((d) => d.giaTri), nguong ?? 0, tu + 1);
  const buoc = Math.max(1, Math.ceil((lonNhat - tu) / 4 / (soLe ? 10 : 1)) * (soLe ? 10 : 1));
  const den = tu + buoc * Math.ceil((lonNhat - tu) / buoc);
  const oRong = (rong - LE.trai) / duLieu.length;
  const cotRong = Math.min(to ? 72 : 24, Math.max(3, oRong - 2));
  const y = (v: number) => LE.tren + (CAO - LE.tren - LE.duoi) * (1 - (Math.max(v, tu) - tu) / (den - tu));
  const cach = Math.ceil((duLieu.length * 38) / (rong - LE.trai));
  const dang = chon === null ? null : duLieu[chon];
  const vach = Array.from({ length: Math.round((den - tu) / buoc) + 1 }, (_, i) => tu + i * buoc);

  return (
    <figure className={s["bieu-do"]}>
      <figcaption className={s["bieu-do__ten"]}>{ten}</figcaption>
      <p className={s["bieu-do__doc"]} aria-live="polite">
        {dang ? `${dang.nhan}: ${dinhDangSo(dang.giaTri, soLe)} ${donVi}` : "Chạm hoặc rê vào cột để xem số."}
      </p>
      <div ref={ref} onMouseLeave={() => setChon(null)}>
        <svg width={rong} height={CAO} role="img" aria-label={ten} className={s["bieu-do__hinh"]}>
          {vach.map((v) => (
            <g key={v}>
              <line x1={LE.trai} x2={rong} y1={y(v)} y2={y(v)} className={s["bieu-do__luoi"]} />
              <text x={LE.trai - 6} y={y(v) + 4} textAnchor="end" className={s["bieu-do__chu"]}>{v}</text>
            </g>
          ))}
          {duLieu.map((d, i) => {
            const x = LE.trai + i * oRong;
            const cao = CAO - LE.duoi - y(d.giaTri);
            const bo = Math.min(4, cao, cotRong / 2);
            const cx = x + (oRong - cotRong) / 2;
            return (
              <g key={`${d.nhan}-${i}`} onMouseEnter={() => setChon(i)} onClick={() => setChon(i)}>
                <rect x={x} y={0} width={oRong} height={CAO} className={s["bieu-do__vung-cham"]} />
                {cao > 0 && (
                  <path
                    d={`M${cx},${CAO - LE.duoi}v${-(cao - bo)}q0,${-bo} ${bo},${-bo}h${cotRong - 2 * bo}q${bo},0 ${bo},${bo}v${cao - bo}z`}
                    className={`${s["bieu-do__cot"]} ${d.muc ? s[`bieu-do__cot--${d.muc}`] : ""} ${chon === i ? s["bieu-do__cot--chon"] : ""}`}
                  />
                )}
                {i % cach === 0 && (
                  <text x={x + oRong / 2} y={CAO - 8} textAnchor="middle" className={s["bieu-do__chu"]}>{d.nhan}</text>
                )}
              </g>
            );
          })}
          {nguong !== undefined && (
            <line x1={LE.trai} x2={rong} y1={y(nguong)} y2={y(nguong)} className={s["bieu-do__nguong"]} />
          )}
        </svg>
      </div>
      <details className={s["bieu-do__bang"]}>
        <summary>Xem dạng bảng</summary>
        <div className={s["bieu-do__cuon"]}>
          <table>
            <thead><tr><th>Lúc</th><th>{donVi}</th></tr></thead>
            <tbody>
              {duLieu.map((d, i) => (
                <tr key={`${d.nhan}-${i}`}><td>{d.nhan}</td><td>{dinhDangSo(d.giaTri, soLe)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
