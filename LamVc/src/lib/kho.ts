import { useSyncExternalStore } from "react";

export interface Kho<T> {
  lay: () => T;
  dat: (giaTri: T) => void;
  dangKy: (nghe: () => void) => () => void;
  banDau: T;
}

// Kho nhỏ lưu tạm trên trình duyệt, dùng khi chưa nối Supabase
// lauDai: nhớ cả sau khi đóng web, chỉ dùng cho lựa chọn hiển thị
export function taoKho<T>(khoa: string, banDau: T, lauDai = false): Kho<T> {
  let giaTri = banDau;
  let daDoc = false;
  const noiLuu = () => (lauDai ? window.localStorage : window.sessionStorage);
  const nguoiNghe = new Set<() => void>();
  return {
    banDau,
    lay: () => {
      if (!daDoc && typeof window !== "undefined") {
        daDoc = true;
        try {
          const luu = noiLuu().getItem(khoa);
          if (luu) giaTri = JSON.parse(luu) as T;
        } catch {
          giaTri = banDau;
        }
      }
      return giaTri;
    },
    dat: (moi) => {
      giaTri = moi;
      daDoc = true;
      try {
        noiLuu().setItem(khoa, JSON.stringify(moi));
      } catch {
        // trình duyệt chặn lưu thì chỉ giữ trong lúc mở trang
      }
      nguoiNghe.forEach((f) => f());
    },
    dangKy: (nghe) => {
      nguoiNghe.add(nghe);
      return () => nguoiNghe.delete(nghe);
    },
  };
}

export const useKho = <T,>(kho: Kho<T>): T =>
  useSyncExternalStore(kho.dangKy, kho.lay, () => kho.banDau);
