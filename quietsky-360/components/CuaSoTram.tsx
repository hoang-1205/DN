import Link from "next/link";
import { useEffect, useRef } from "react";
import { SAN_BAY, timTram } from "@/data/tram";
import { DEMO_DATE } from "@/lib/demo-data";
import { vietNgay } from "@/lib/gio";
import { gonDb, mucHienTai, TA_MUC, xepMuc } from "@/lib/thong-ke";
import s from "./BanDo.module.scss";
import NhanPhatLai from "./NhanPhatLai";

interface Props {
  tramId: string;
  gio: number;
  matKetNoi: boolean;
  dong: () => void;
}

// Cửa sổ mở ở góc đối diện để không che trạm vừa bấm
export default function CuaSoTram({ tramId, gio, matKetNoi, dong }: Props) {
  const tram = timTram(tramId);
  const khung = useRef<HTMLDivElement>(null);
  useEffect(() => {
    khung.current?.scrollIntoView({ block: "nearest" });
  }, [tramId]);
  const db = mucHienTai(tramId, gio);
  const [vi, kinh] = tram.viTri;
  return (
    <div role="dialog" ref={khung} aria-label={`Trạm ${tram.ten}`}
      className={`${s["ban-do__cua-so"]} ${vi < SAN_BAY[0] ? s["ban-do__cua-so--tren"] : ""} ${kinh > SAN_BAY[1] ? s["ban-do__cua-so--trai"] : ""}`}>
      <button type="button" className={s["ban-do__dong"]} onClick={dong} aria-label="Đóng">×</button>
      <h3>{tram.ten}</h3>
      <NhanPhatLai chu={matKetNoi ? "Mất kết nối, số cũ" : undefined} />
      <p><strong>{gonDb(db)} dBA</strong> {TA_MUC[xepMuc(db)].cau.toLowerCase()}</p>
      <p className={s["ban-do__mau"]}>LAeq từ {gio}h đến {gio + 1}h, mẫu ngày {vietNgay(DEMO_DATE)}</p>
      <div className={s["ban-do__nut"]}>
        <Link href="/theo-doi">Xem chi tiết</Link>
        <Link href="/giai-phap">Tìm giải pháp</Link>
      </div>
    </div>
  );
}
