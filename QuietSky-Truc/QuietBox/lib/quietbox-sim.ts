import { SIMULATED_STATIONS } from "@quietsky/data/stations";
import { calculateLAeq } from "@quietsky/noise";
import { DS_TRAM } from "@/data/tram";
import type {
  MauQuietBox,
  ThongTinThietBiQuietBox,
  TrangThaiMoPhongQuietBox,
} from "@/types";
import { DEMO_DATE, DEMO_READINGS } from "./demo-data";

export const CHU_KY_GIAY = 5;
export const CHU_KY_MS = CHU_KY_GIAY * 1000;
export const CUA_SO_GIAY = 60;
export const SO_MAU_TOI_DA = CUA_SO_GIAY / CHU_KY_GIAY; // 12 mẫu cho 60 giây gần nhất
export const NGUONG_MAT_KET_NOI_MS = 5 * 60 * 1000; // 5 phút
export const TUA_NGAT_KET_NOI_MS = 6 * 60 * 1000; // Tua nhanh 6 phút (> 5 phút) khi thử mất kết nối
export const MOC_DONG_HO_MAC_DINH_MS = Date.parse("2026-12-31T09:00:00+07:00");

// Kịch bản giả định máy bay bay qua: 5 bước x 5 giây = 25 giây (nằm trong khoảng 20–30 giây)
// Tăng dần, đạt đỉnh rồi giảm dần về mức nền
const DUONG_BAO_MAY_BAY: readonly number[] = [7.5, 15.0, 19.5, 12.0, 4.5];
export const SO_BUOC_MAY_BAY = DUONG_BAO_MAY_BAY.length;

const LECH_VN_MS = 7 * 3_600_000;

const CAU_HINH_THIET_BI: Readonly<
  Record<string, { maThietBi: string; seed: number; rssiNen: number }>
> = {
  "ST-LT-01": { maThietBi: "QB-LT-001", seed: 20261231, rssiNen: -61 },
  "ST-LT-02": { maThietBi: "QB-LT-002", seed: 20262228, rssiNen: -58 },
  "ST-LT-03": { maThietBi: "QB-LT-003", seed: 20263225, rssiNen: -69 },
  "ST-LT-04": { maThietBi: "QB-LT-004", seed: 20264222, rssiNen: -65 },
};

export const DANH_SACH_QUIETBOX: readonly ThongTinThietBiQuietBox[] =
  SIMULATED_STATIONS.map((st, idx) => {
    const tramUi = DS_TRAM.find((t) => t.id === st.id);
    const cfg = CAU_HINH_THIET_BI[st.id] ?? {
      maThietBi: `QB-LT-00${idx + 1}`,
      seed: 20261231 + idx * 997,
      rssiNen: -64,
    };
    return {
      maThietBi: cfg.maThietBi,
      tramId: st.id,
      tenTram: tramUi?.ten ?? st.areaName,
      viTri: st.areaName,
      viDo: st.latitude,
      kinhDo: st.longitude,
      seed: cfg.seed,
      rssiNen: cfg.rssiNen,
    };
  });

export function layThietBiQuietBox(tramId: string): ThongTinThietBiQuietBox {
  return (
    DANH_SACH_QUIETBOX.find((d) => d.tramId === tramId) ?? DANH_SACH_QUIETBOX[0]
  );
}

/** Bộ sinh số giả ngẫu nhiên có seed (Mulberry32) trả về cặp [giá trị 0..1, trạng thái tiếp theo] */
function buocNgauNhien(seedState: number): [number, number] {
  const nextState = (seedState + 0x6d2b79f5) >>> 0;
  let t = Math.imul(nextState ^ (nextState >>> 15), 1 | nextState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, nextState];
}

function lamTron1(v: number): number {
  return Math.round(v * 10) / 10;
}

function haiChuSo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Định dạng HH:mm:ss theo giờ Việt Nam (UTC+7), độc lập múi giờ máy */
export function dinhDangGioGiayVN(ms: number): string {
  const d = new Date(ms + LECH_VN_MS);
  return `${haiChuSo(d.getUTCHours())}:${haiChuSo(d.getUTCMinutes())}:${haiChuSo(d.getUTCSeconds())}`;
}

/**
 * Lấy mức ồn nền mô phỏng của đúng trạm từ dữ liệu mô phỏng gốc của Trúc
 * (chỉ đọc, không sửa dữ liệu gốc, không trộn mẫu 5 giây vào dữ liệu 15 phút).
 */
export function layMucNenTram(tramId: string, ngay: string = DEMO_DATE): number {
  const laeqNgay = calculateLAeq(DEMO_READINGS, {
    stationId: tramId,
    date: ngay,
  });
  if (laeqNgay !== null) return lamTron1(laeqNgay);

  const laeqTram = calculateLAeq(DEMO_READINGS, { stationId: tramId });
  return laeqTram !== null ? lamTron1(laeqTram) : 58.0;
}

/**
 * Tính LAeq trung bình năng lượng cho cửa sổ 60 giây gần nhất (mỗi mẫu 5 giây).
 * Dùng trực tiếp công thức `calculateLAeq` của Trúc, tuyệt đối không lấy trung bình cộng dB.
 * Trả về null khi chưa có mẫu nào.
 */
export function tinhLaeq60s(mau: readonly MauQuietBox[]): number | null {
  if (mau.length === 0) return null;
  const readings = mau.map((m, idx) => ({
    id: `qb-${m.buoc}-${idx}`,
    stationId: "quietbox-sim",
    timestamp: new Date(m.thoiDiemMs).toISOString(),
    laeqDb: m.db,
    lmaxDb: m.db,
    durationSeconds: CHU_KY_GIAY,
    isRainingOrWindy: false,
    qualityFlag: "valid" as const,
    dataSource: "simulated" as const,
  }));
  return calculateLAeq(readings);
}

/** Khởi tạo trạng thái mô phỏng QuietBox cho một trạm (tái lập theo seed, an toàn SSR/hydration) */
export function khoiTaoQuietBox(
  tramId: string,
  mocThoiGianMs: number = MOC_DONG_HO_MAC_DINH_MS,
  ngay: string = DEMO_DATE
): TrangThaiMoPhongQuietBox {
  const thietBi = layThietBiQuietBox(tramId);
  const mucNenDb = layMucNenTram(thietBi.tramId, ngay);
  const [r1, s1] = buocNgauNhien(thietBi.seed);
  const [r2, s2] = buocNgauNhien(s1);

  const dbDau = lamTron1(Math.max(35, Math.min(95, mucNenDb + (r1 - 0.5) * 2.4)));
  const rssiDau = Math.round(
    Math.max(-88, Math.min(-45, thietBi.rssiNen + (r2 - 0.5) * 4))
  );

  const mauDau: MauQuietBox = {
    buoc: 1,
    thoiDiemMs: mocThoiGianMs,
    nhanThoiGian: dinhDangGioGiayVN(mocThoiGianMs),
    db: dbDau,
    rssiDbm: rssiDau,
    mayBayQua: false,
  };

  return {
    tramId: thietBi.tramId,
    trangThai: "dang-chay",
    buoc: 1,
    seedState: s2,
    dongHoMs: mocThoiGianMs,
    capNhatCuoiMs: mocThoiGianMs,
    mucHienTai: dbDau,
    rssiDbm: rssiDau,
    mayBayConBuoc: 0,
    mayBayTongBuoc: SO_BUOC_MAY_BAY,
    mau: [mauDau],
    lmaxTheoDoi: dbDau,
    mucNenDb,
  };
}

/**
 * Sinh mẫu tiếp theo sau mỗi 5 giây bằng quá trình hồi quy về mức nền (mean-reverting AR(1))
 * có tính liên tục giữa các mẫu và tái lập theo seed.
 * - Khi đang tạm dừng hoặc mất kết nối: tuyệt đối không sinh mẫu mới.
 */
export function buocTiepQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai !== "dang-chay") {
    return state;
  }

  const thietBi = layThietBiQuietBox(state.tramId);
  const [rDb, s1] = buocNgauNhien(state.seedState);
  const [rRssi, s2] = buocNgauNhien(s1);

  // Xác định thành phần đường bao máy bay (nếu đang trong kịch bản giả định 25 giây)
  let deltaMayBay = 0;
  let dangCoMayBay = false;
  let mayBayConSau = state.mayBayConBuoc;
  if (state.mayBayConBuoc > 0) {
    const chiSo = state.mayBayTongBuoc - state.mayBayConBuoc;
    deltaMayBay = DUONG_BAO_MAY_BAY[chiSo] ?? 0;
    dangCoMayBay = true;
    mayBayConSau = state.mayBayConBuoc - 1;
  }

  const mucMucTieu = state.mucNenDb + deltaMayBay;
  // Tính liên tục: kéo dần từ mức hiện tại về mức mục tiêu + dao động nhỏ có seed
  const heSoKeo = dangCoMayBay ? 0.72 : 0.35;
  const nhieuNho = (rDb - 0.5) * 3.2;
  const dbMoi = lamTron1(
    Math.max(
      35,
      Math.min(96, state.mucHienTai + (mucMucTieu - state.mucHienTai) * heSoKeo + nhieuNho)
    )
  );

  // Tín hiệu Wi-Fi dao động liên tục nhẹ quanh ngưỡng nền của trạm
  const rssiMoi = Math.round(
    Math.max(
      -88,
      Math.min(
        -45,
        state.rssiDbm + (thietBi.rssiNen - state.rssiDbm) * 0.4 + (rRssi - 0.5) * 4
      )
    )
  );

  const thoiDiemMoi = state.dongHoMs + CHU_KY_MS;
  const buocMoi = state.buoc + 1;
  const mauMoi: MauQuietBox = {
    buoc: buocMoi,
    thoiDiemMs: thoiDiemMoi,
    nhanThoiGian: dinhDangGioGiayVN(thoiDiemMoi),
    db: dbMoi,
    rssiDbm: rssiMoi,
    mayBayQua: dangCoMayBay,
  };

  // Giữ đúng cửa sổ 60 giây gần nhất (tối đa 12 mẫu)
  const danhSachMoi = [...state.mau, mauMoi].slice(-SO_MAU_TOI_DA);
  const lmaxMoi =
    state.lmaxTheoDoi === null ? dbMoi : Math.max(state.lmaxTheoDoi, dbMoi);

  return {
    ...state,
    buoc: buocMoi,
    seedState: s2,
    dongHoMs: thoiDiemMoi,
    capNhatCuoiMs: thoiDiemMoi,
    mucHienTai: dbMoi,
    rssiDbm: rssiMoi,
    mayBayConBuoc: mayBayConSau,
    mau: danhSachMoi,
    lmaxTheoDoi: lmaxMoi,
  };
}

export function batDauQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai === "mat-ket-noi") return state;
  return { ...state, trangThai: "dang-chay" };
}

export function tamDungQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai !== "dang-chay") return state;
  return { ...state, trangThai: "tam-dung" };
}

export function kichHoatMayBayQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai === "mat-ket-noi") return state;
  return {
    ...state,
    trangThai: "dang-chay",
    mayBayConBuoc: SO_BUOC_MAY_BAY,
    mayBayTongBuoc: SO_BUOC_MAY_BAY,
  };
}

export function ngatKetNoiQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai === "mat-ket-noi") return state;
  return {
    ...state,
    trangThai: "mat-ket-noi",
    mayBayConBuoc: 0,
    dongHoMs: state.capNhatCuoiMs + TUA_NGAT_KET_NOI_MS,
  };
}

export function ketNoiLaiQuietBox(
  state: TrangThaiMoPhongQuietBox
): TrangThaiMoPhongQuietBox {
  if (state.trangThai !== "mat-ket-noi") return state;
  return {
    ...state,
    trangThai: "dang-chay",
    capNhatCuoiMs: state.dongHoMs,
  };
}

export function datLaiQuietBox(
  tramId: string,
  mocThoiGianMs: number = MOC_DONG_HO_MAC_DINH_MS,
  ngay: string = DEMO_DATE
): TrangThaiMoPhongQuietBox {
  return khoiTaoQuietBox(tramId, mocThoiGianMs, ngay);
}

export function laMatKetNoiQua5Phut(state: TrangThaiMoPhongQuietBox): boolean {
  return (
    state.trangThai === "mat-ket-noi" ||
    state.dongHoMs - state.capNhatCuoiMs > NGUONG_MAT_KET_NOI_MS
  );
}
