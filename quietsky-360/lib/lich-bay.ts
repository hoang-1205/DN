import { DS_TRAM } from "@/data/tram";
import type { ChuyenBay } from "@/types";
import { ngauNhien } from "./so-ngau-nhien";

// Số chuyến giả lập cho từng giờ trong ngày
const SO_CHUYEN = [1, 1, 0, 0, 1, 2, 4, 6, 8, 7, 4, 3, 2, 3, 4, 6, 7, 8, 6, 5, 4, 3, 2, 1];
const HANG = ["Hãng A", "Hãng B"];

export const LICH_BAY: ChuyenBay[] = SO_CHUYEN.flatMap((so, gio) =>
  Array.from({ length: so }, (_, i): ChuyenBay => {
    const khoa = `${gio}-${i}`;
    const catCanh = ngauNhien(`${khoa}c`) > 0.5;
    return {
      ma: `${ngauNhien(khoa) > 0.5 ? "A" : "B"}${100 + gio * 10 + i}`,
      hang: HANG[ngauNhien(khoa) > 0.5 ? 0 : 1],
      phut: gio * 60 + Math.floor(((i + ngauNhien(`${khoa}p`) * 0.7) * 60) / so),
      chieu: catCanh ? "cat-canh" : "ha-canh",
      tramIds: DS_TRAM.filter((t) => ngauNhien(`${khoa}${t.id}`) < (t.mucMayBay - 72) / 30).map((t) => t.id),
    };
  }),
).sort((a, b) => a.phut - b.phut);

export const chuyenQuaKhu = (tramId: string): ChuyenBay[] =>
  LICH_BAY.filter((c) => c.tramIds.includes(tramId));

export function demTheoGio(tramId: string): number[] {
  const dem = Array.from({ length: 24 }, () => 0);
  chuyenQuaKhu(tramId).forEach((c) => {
    dem[Math.floor(c.phut / 60)]++;
  });
  return dem;
}

export const dinhDangGio = (phut: number): string =>
  `${String(Math.floor(phut / 60)).padStart(2, "0")}:${String(phut % 60).padStart(2, "0")}`;
