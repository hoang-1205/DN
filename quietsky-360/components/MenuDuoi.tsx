"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import IconMenu, { MENU } from "./IconMenu";
import s from "./MenuDuoi.module.scss";

// Menu dưới cùng, chỉ hiện trên điện thoại
export default function MenuDuoi() {
  const duongDan = usePathname();
  return (
    <nav className={s.menu} aria-label="Menu dưới">
      {MENU.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          aria-current={duongDan === m.href ? "page" : undefined}
          className={`${s.menu__nut} ${duongDan === m.href ? s["menu__nut--dang-mo"] : ""}`}
        >
          <IconMenu href={m.href} />
          {m.ten}
        </Link>
      ))}
    </nav>
  );
}
