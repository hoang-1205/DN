import { SAN_BAY } from "@/data/tram";
import type { ThoiTiet } from "@/types";
import { taoKho } from "./kho";

interface OpenMeteo {
  current: {
    time: string;
    temperature_2m: number;
    precipitation: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
}

const HAN_NHO = 15 * 60000;
const khoNho = taoKho<{ luc: number; duLieu: ThoiTiet } | null>("qs-thoi-tiet", null);

// Nhớ lại 15 phút để không gọi Open-Meteo quá nhiều lần
export async function layThoiTiet(): Promise<ThoiTiet> {
  const nho = khoNho.lay();
  if (nho && Date.now() - nho.luc < HAN_NHO) return nho.duLieu;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${SAN_BAY[0]}&longitude=${SAN_BAY[1]}` +
    "&current=temperature_2m,precipitation,wind_speed_10m,wind_direction_10m&timezone=Asia%2FHo_Chi_Minh";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Không lấy được thời tiết");
  const { current } = (await res.json()) as OpenMeteo;
  const duLieu: ThoiTiet = {
    nhietDo: current.temperature_2m,
    mua: current.precipitation,
    gio: current.wind_speed_10m,
    huongGio: current.wind_direction_10m,
    luc: current.time.slice(11, 16),
  };
  khoNho.dat({ luc: Date.now(), duLieu });
  return duLieu;
}

export const coMuaGio = (t: ThoiTiet): boolean => t.mua >= 0.5 || t.gio >= 30;
