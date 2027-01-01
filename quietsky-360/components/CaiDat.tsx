"use client";

import { useEffect } from "react";
import { caiLenMay, type May, useCoTheCai, useMayCanCai } from "@/lib/cai-dat";
import s from "./CaiDat.module.scss";

const CACH: Record<May, string> = {
  iphone: "Mở web bằng Safari, bấm nút Chia sẻ, rồi chọn Thêm vào MH chính.",
  android: "Mở web bằng Chrome, bấm dấu ba chấm ở góc trên, rồi chọn Thêm vào màn hình chính.",
  "may-tinh": "Mở web bằng Chrome hoặc Edge, bấm biểu tượng cài đặt ở cuối thanh địa chỉ.",
};

export default function CaiDat() {
  const may = useMayCanCai();
  const coTheCai = useCoTheCai();

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // không đăng ký được thì web vẫn chạy bình thường
      });
    }
  }, []);

  if (!may) return null;
  return (
    <section className={s.cai}>
      <div className={s.cai__trong}>
        <div>
          <h2>Để QuietSky trên màn hình cho tiện mở</h2>
          <p>
            {coTheCai
              ? "Cài một lần, lần sau bấm biểu tượng là vào. Không cần tải từ kho ứng dụng."
              : CACH[may]}
          </p>
        </div>
        {coTheCai && <button type="button" className={s.cai__nut} onClick={() => caiLenMay()}>Cài lên máy</button>}
      </div>
    </section>
  );
}
