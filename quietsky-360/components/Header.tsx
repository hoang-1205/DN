"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect,useState } from "react";
import { dangXuat, useNguoiDung } from "@/lib/auth";
import { taoKho, useKho } from "@/lib/kho";
import IconMenu, { MENU } from "./IconMenu";
import s from "./Header.module.scss";

const khoChuTo = taoKho<boolean>("qs-chu-to", false, true);

export default function Header() {
  const duongDan = usePathname();
  const nguoiDung = useNguoiDung();
  const chuTo = useKho(khoChuTo);
  const [loi,setLoi]=useState('');

  useEffect(() => {
    document.documentElement.dataset.chu = chuTo ? "to" : "";
  }, [chuTo]);

  return (
    <header className={s.header}>
      <div className={s.header__trong}>
        <Link href="/" className={s.header__ten}>QuietSky 360</Link>
        <nav aria-label="Menu chính" className={s.header__menu}>
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={duongDan === m.href ? "page" : undefined}
              className={`${s.header__link} ${duongDan === m.href ? s["header__link--dang-mo"] : ""}`}
            >
              <IconMenu href={m.href} />
              {m.ten}
            </Link>
          ))}
        </nav>
        <div className={s.header__phai}>
          <button type="button" className={s.header__nut} aria-pressed={chuTo} onClick={() => khoChuTo.dat(!chuTo)}>
            {chuTo ? "Chữ vừa" : "Chữ to"}
          </button>
          {nguoiDung ? (
            <button type="button" className={s.header__nut} onClick={() => {setLoi('');dangXuat().catch(error=>setLoi(error instanceof Error?error.message:'Không đăng xuất được.'));}}>Đăng xuất</button>
          ) : (
            <Link href="/dang-nhap" className={s.header__nut}>Đăng nhập</Link>
          )}
        </div>
        {loi&&<p role="alert">{loi}</p>}
      </div>
    </header>
  );
}
