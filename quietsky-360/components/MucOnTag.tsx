import { TEN_MUC, xepMuc } from "@/lib/thong-ke";
import s from "./MucOnTag.module.scss";

export default function MucOnTag({ db }: { db: number }) {
  const muc = xepMuc(db);
  return <span className={`${s.tag} ${s[`tag--${muc}`]}`}>{TEN_MUC[muc]}</span>;
}
