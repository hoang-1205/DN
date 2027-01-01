import { SIMULATED_STATIONS } from "@quietsky/data/stations";
import { getStationStatus } from "@quietsky/noise";
import type { TrangThaiTram } from "@/types";
import { taoKho, useKho } from "./kho";

// Dữ liệu mô phỏng được phát lại liên tục nên bình thường trạm luôn vừa gửi số.
// Kho này ghi lần gửi cuối của trạm đang được cho thử mất kết nối.
const khoLanCuoi = taoKho<Record<string, string>>("qs-lan-cuoi", {});

export function trangThaiTram(id: string, dongHo: Date, lanCuoi?: string): TrangThaiTram {
  const tram = SIMULATED_STATIONS.find((t) => t.id === id);
  if (!tram) return "mat-ket-noi";
  const luc = dongHo.toISOString();
  return getStationStatus({ ...tram, lastUpdatedAt: lanCuoi ?? luc }, luc) === "offline" ? "mat-ket-noi" : "hoat-dong";
}

export function useKetNoi(dongHo: Date | null) {
  const lanCuoi = useKho(khoLanCuoi);
  return {
    lanCuoi,
    matKetNoi: (id: string) => dongHo !== null && trangThaiTram(id, dongHo, lanCuoi[id]) === "mat-ket-noi",
    thuNgat: (id: string) => {
      if (dongHo) khoLanCuoi.dat({ ...lanCuoi, [id]: new Date(dongHo.getTime() - 6 * 60000).toISOString() });
    },
    noiLai: (id: string) => khoLanCuoi.dat(Object.fromEntries(Object.entries(lanCuoi).filter(([t]) => t !== id))),
  };
}
