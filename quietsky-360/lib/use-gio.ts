import { useEffect, useState, useSyncExternalStore } from "react";
import type { TaiThoiTiet } from "@/types";
import { layThoiTiet } from "./thoi-tiet";
import {useKhuVuc} from './khu-vuc';

const nghePhut = (f: () => void) => {
  const id = window.setInterval(f, 20000);
  return () => window.clearInterval(id);
};

// Trên server chưa biết giờ của người xem nên trả về null
export function useBayGio(): Date | null {
  const phut = useSyncExternalStore(nghePhut, () => Math.floor(Date.now() / 60000), () => null);
  return phut === null ? null : new Date(phut * 60000);
}

export function useThoiTiet(): TaiThoiTiet {
  const [stationId]=useKhuVuc();
  const [result, setResult] = useState<{stationId:string;value:TaiThoiTiet}>({stationId:'',value:{trangThai:'dang-tai'}});
  useEffect(() => {
    let con = true;
    layThoiTiet(stationId)
      .then((duLieu) => con && setResult({stationId,value:{ trangThai: "xong", duLieu }}))
      .catch(() => con && setResult({stationId,value:{ trangThai: "loi" }}));
    return () => {
      con = false;
    };
  }, [stationId]);
  return result.stationId===stationId?result.value:{trangThai:'dang-tai'};
}
