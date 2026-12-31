import Image from "next/image";
import { ANH, type TenAnh } from "@/data/anh";
import s from "./Anh.module.scss";

interface Props {
  ten: TenAnh;
  dong?: boolean;
  uuTien?: boolean;
}

// Ảnh phủ kín khung cha. dong: ảnh phóng to thu nhỏ thật chậm
export default function Anh({ ten, dong = false, uuTien = false }: Props) {
  return (
    <span className={s.anh}>
      <Image src={ANH[ten].src} alt={ANH[ten].moTa} fill sizes="(min-width: 768px) 100vw, 220vw" preload={uuTien}
        className={`${s.anh__hinh} ${dong ? s["anh__hinh--dong"] : ""}`} />
    </span>
  );
}
