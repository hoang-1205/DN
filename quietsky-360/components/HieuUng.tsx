"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import s from "./HieuUng.module.scss";

const CHO = 500; // vòng tròn chờ hiện nửa giây, khớp với $tg-cho
const TU: Record<string, string> = { len: "0, 2.5rem", trai: "-3rem, 0", phai: "3rem, 0" };

// Đặt data-hien vào khung nào thì các mục bên trong khung đó bay ra khi lướt tới.
// data-hien="hai-ben": mục bên trái bay từ trái, bên phải bay từ phải.
export default function HieuUng() {
  const duongDan = usePathname();
  const lucDoi = useRef(0);

  useEffect(() => {
    lucDoi.current = performance.now();
  }, [duongDan]);

  useEffect(() => {
    const goc = document.querySelector("main");
    if (!goc || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const daXem = new WeakSet<Element>();
    const dangCho = new Map<Element, Animation>();
    const mat = new IntersectionObserver((ds) => {
      for (const { target, isIntersecting } of ds) {
        if (!isIntersecting) continue;
        dangCho.get(target)?.play();
        dangCho.delete(target);
        mat.unobserve(target);
      }
    }, { rootMargin: "0px 0px -6% 0px" });

    const quet = (lanDau: boolean) => {
      for (const muc of dangCho.keys()) if (!muc.isConnected) dangCho.delete(muc);
      goc.querySelectorAll<HTMLElement>("[data-hien] > *:not([data-hien])").forEach((muc) => {
        if (daXem.has(muc)) return;
        daXem.add(muc);
        const o = muc.getBoundingClientRect();
        // Lần đầu mở web, mục đã thấy trên màn hình thì để yên cho khỏi chớp
        if (lanDau && o.top < window.innerHeight) return;
        const thuTu = [...(muc.parentElement?.children ?? [])].indexOf(muc);
        const haiBen = muc.parentElement?.dataset.hien === "hai-ben" && window.innerWidth >= 1024;
        const huong = haiBen ? (thuTu % 2 ? "phai" : "trai") : "len";
        const conCho = o.top < window.innerHeight ? Math.max(0, CHO - (performance.now() - lucDoi.current)) : 0;
        const bay = muc.animate(
          [{ opacity: 0, transform: `translate(${TU[huong]})` }, { opacity: 1, transform: "none" }],
          { duration: 650, delay: conCho + (thuTu % 4) * 80, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" },
        );
        bay.pause();
        dangCho.set(muc, bay);
        mat.observe(muc);
      });
    };

    quet(true);
    const theoDoi = new MutationObserver(() => quet(false));
    theoDoi.observe(goc, { childList: true, subtree: true });
    return () => {
      theoDoi.disconnect();
      mat.disconnect();
      dangCho.forEach((bay) => bay.cancel());
    };
  }, []);

  // key đổi theo trang nên mỗi lần qua trang vòng tròn chạy lại từ đầu
  return (
    <div key={duongDan} className={s.cho} aria-hidden="true">
      <span className={s.cho__vong} />
      Đang mở trang
    </div>
  );
}
