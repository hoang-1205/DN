import MucOnTag from "./MucOnTag";
import s from "./MucOnTag.module.scss";

const MUC = [
  { db: 50, khoang: "dưới 55 dBA" },
  { db: 60, khoang: "55 đến dưới 65" },
  { db: 70, khoang: "65 đến dưới 75" },
  { db: 80, khoang: "từ 75 dBA" },
];

export default function ChuThich() {
  return (
    <ul className={s["chu-thich"]} aria-label="Ý nghĩa màu">
      {MUC.map((m) => (
        <li key={m.db}><MucOnTag db={m.db} /> <span>{m.khoang}</span></li>
      ))}
    </ul>
  );
}
