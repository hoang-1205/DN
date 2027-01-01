import { PHUONG_AN, TEN_BO_PHAN } from "@/data/vat-lieu";
import type {
  CapMucOn, HoSoNha, KetQuaNganSach, KetQuaNha, KetQuaSoSanh, Nguon, PhanNha, PhuongAn, ToHop,
} from "@/types";

// Bản tạm để giao diện chạy được. Trúc kiểm tra lại hoặc thay, giữ nguyên tên hàm.

const truyenAm = (p: PhanNha) => p.dienTich * 10 ** (-p.r / 10);

export function simulateHome(nha: HoSoNha): KetQuaNha {
  const tongS = nha.phan.reduce((t, p) => t + p.dienTich, 0);
  const tongTruyen = nha.phan.reduce((t, p) => t + truyenAm(p), 0);
  if (!(tongS > 0) || nha.phan.some((p) => !(p.dienTich >= 0)) || !Number.isFinite(nha.mucOnNgoai)) {
    throw new Error("Diện tích và mức ồn phải là số hợp lệ");
  }
  const rTongHop = -10 * Math.log10(tongTruyen / tongS);
  const dongGop = nha.phan
    .map((p) => ({ boPhan: p.boPhan, tyLe: truyenAm(p) / tongTruyen }))
    .sort((a, b) => b.tyLe - a.tyLe);
  return { rTongHop, mucTrongNha: Math.max(0, nha.mucOnNgoai - rTongHop), dongGop, yeuNhat: dongGop[0].boPhan };
}

export function tinhGia(pa: PhuongAn, nha: HoSoNha): number {
  const s = nha.phan.find((p) => p.boPhan === pa.boPhan)?.dienTich ?? 0;
  return pa.theoM2 ? pa.gia * s : pa.gia;
}

export function suaNha(nha: HoSoNha, ds: PhuongAn[]): HoSoNha {
  return {
    ...nha,
    phan: nha.phan.map((p) => {
      const pa = ds.find((x) => x.boPhan === p.boPhan);
      return pa ? { ...p, r: Math.max(p.r, pa.rMoi) } : p;
    }),
  };
}

export function optimizeBudget(nha: HoSoNha, nganSach: number, luaChon: PhuongAn[] = PHUONG_AN): KetQuaNganSach {
  if (!Number.isFinite(nganSach) || nganSach < 0) throw new Error("Số tiền phải từ 0 đồng trở lên");
  const truoc = simulateHome(nha);
  const coIch = luaChon.filter((pa) =>
    nha.phan.some((p) => p.boPhan === pa.boPhan && p.dienTich > 0 && p.r < pa.rMoi));

  const dsToHop: ToHop[] = [];
  for (let i = 0; i < 2 ** coIch.length; i++) {
    const chon = coIch.filter((_, k) => i & (1 << k));
    if (new Set(chon.map((p) => p.boPhan)).size < chon.length) continue;
    const chiPhi = chon.reduce((t, p) => t + tinhGia(p, nha), 0);
    if (chiPhi > nganSach) continue;
    const sau = simulateHome(suaNha(nha, chon));
    dsToHop.push({ phuongAn: chon, chiPhi, tienDu: nganSach - chiPhi, tangR: sau.rTongHop - truoc.rTongHop, sau });
  }
  dsToHop.sort((a, b) => (Math.abs(b.tangR - a.tangR) > 0.05 ? b.tangR - a.tangR : a.chiPhi - b.chiPhi));

  const totNhat = xepUuTien(nha, dsToHop[0]);
  const reHon = dsToHop.find((t) => t.chiPhi > 0 && t.chiPhi < totNhat.chiPhi) ?? null;
  const suaChoYeu = coIch.find((p) => p.boPhan === truoc.yeuNhat);
  const giaiThich =
    totNhat.phuongAn.length > 0 && suaChoYeu && !totNhat.phuongAn.includes(suaChoYeu)
      ? `Chỗ lọt ồn nhiều nhất là ${TEN_BO_PHAN[truoc.yeuNhat].toLowerCase()}, nhưng sửa chỗ đó cần khoảng ${Math.round(tinhGia(suaChoYeu, nha)).toLocaleString("vi-VN")}đ. Với số tiền này, bạn làm trước:`
      : totNhat.phuongAn.length > 0
      ? `Làm "${totNhat.phuongAn[0].ten}" trước vì giúp bớt ồn nhiều nhất so với các việc còn lại.`
      : coIch.length > 0
        ? "Số tiền này chưa đủ để sửa. Hãy thử các cách không tốn tiền bên dưới."
        : "Các bộ phận đã cản âm tốt, chưa cần sửa thêm.";
  return { totNhat, reHon, giaiThich };
}

function xepUuTien(nha: HoSoNha, th: ToHop): ToHop {
  const conLai = [...th.phuongAn];
  const thuTu: PhuongAn[] = [];
  while (conLai.length > 0) {
    conLai.sort(
      (a, b) =>
        simulateHome(suaNha(nha, [...thuTu, b])).rTongHop - simulateHome(suaNha(nha, [...thuTu, a])).rTongHop,
    );
    thuTu.push(...conLai.splice(0, 1));
  }
  return { ...th, phuongAn: thuTu };
}

export function compareVerification(truoc: CapMucOn, sau: CapMucOn, duTinh: number, nguon: Nguon): KetQuaSoSanh {
  if (![truoc.ngoai, truoc.trong, sau.ngoai, sau.trong, duTinh].every(Number.isFinite)) {
    throw new Error("Nhập đủ 4 mức ồn bằng số");
  }
  const dTruoc = truoc.ngoai - truoc.trong;
  const dSau = sau.ngoai - sau.trong;
  const caiThien = dSau - dTruoc;
  return { dTruoc, dSau, caiThien, doLech: Math.abs(caiThien - duTinh), nguon };
}
