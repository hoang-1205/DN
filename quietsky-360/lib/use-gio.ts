import { useEffect, useState, useSyncExternalStore } from "react";
import type { TaiThoiTiet, ThoiTiet } from "@/types";
import { layThoiTiet } from "./thoi-tiet";

const nghePhut = (f: () => void) => {
  const id = window.setInterval(f, 20000);
  return () => window.clearInterval(id);
};

// Trên server chưa biết giờ của người xem nên trả về null
export function useBayGio(): Date | null {
  const phut = useSyncExternalStore(nghePhut, () => Math.floor(Date.now() / 60000), () => null);
  return phut === null ? null : new Date(phut * 60000);
}

let dangGoi: Promise<ThoiTiet> | null = null;

export function useThoiTiet(): TaiThoiTiet {
  const [tt, setTt] = useState<TaiThoiTiet>({ trangThai: "dang-tai" });
  useEffect(() => {
    let con = true;
    dangGoi ??= layThoiTiet().finally(() => {
      dangGoi = null;
    });
    dangGoi
      .then((duLieu) => con && setTt({ trangThai: "xong", duLieu }))
      .catch(() => con && setTt({ trangThai: "loi" }));
    return () => {
      con = false;
    };
  }, []);
  return tt;
}
