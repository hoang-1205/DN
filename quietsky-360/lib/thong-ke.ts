import { timTram } from "@/data/tram";
import type { KyXem, MucOn, SoDo, ThongKe } from "@/types";
import { demTheoGio } from "./lich-bay";
import { ngauNhien } from "./so-ngau-nhien";

export const NGUONG_THEO_DOI = 65;

export function xepMuc(db: number): MucOn {
  if (db < 55) return "thap";
  if (db < 65) return "trung-binh";
  if (db < 75) return "cao";
  return "rat-cao";
}

export const TEN_MUC: Record<MucOn, string> = {
  thap: "Mức thấp",
  "trung-binh": "Mức trung bình",
  cao: "Mức cao",
  "rat-cao": "Mức rất cao",
};

// Tả bằng lời cho dễ hình dung, chỉ là so sánh gần đúng
export const TA_MUC: Record<MucOn, { cau: string; nhu: string }> = {
  thap: { cau: "Khá yên", nhu: "Như tiếng nói chuyện nhỏ trong nhà." },
  "trung-binh": { cau: "Hơi ồn", nhu: "Như mấy người nói chuyện gần bạn." },
  cao: { cau: "Ồn", nhu: "Như đứng cạnh đường đông xe." },
  "rat-cao": { cau: "Rất ồn", nhu: "Phải nói to mới nghe được nhau." },
};

// dB không cộng trung bình thường được, phải đổi về năng lượng âm
export const trungBinhNangLuong = (ds: number[]): number =>
  10 * Math.log10(ds.reduce((t, db) => t + 10 ** (db / 10), 0) / ds.length);

function soDoMotGio(tramId: string, ngayTruoc: number, gio: number): SoDo {
  const tram = timTram(tramId);
  const nen = (gio >= 6 && gio < 22 ? tram.nenNgay : tram.nenDem) + ngauNhien(`${tramId}${ngayTruoc}${gio}`) * 4 - 2;
  const lech = ngayTruoc === 0 ? 0 : Math.round(ngauNhien(`${ngayTruoc}${gio}n`) * 2 - 1);
  const soChuyen = Math.max(0, demTheoGio(tramId)[gio] + lech);
  const mayBay = soChuyen > 0 ? tram.mucMayBay + 10 * Math.log10(soChuyen) - 35.6 : 0;
  return {
    nhan: `${gio}h`,
    laeq: 10 * Math.log10(10 ** (nen / 10) + 10 ** (mayBay / 10)),
    lmax: soChuyen > 0 ? Math.max(nen + 8, tram.mucMayBay - 11) : nen + 8,
    soLanVuot: tram.mucMayBay - 11 > NGUONG_THEO_DOI ? soChuyen : 0,
  };
}

function gopNgay(tramId: string, ngayTruoc: number, nhan: string): SoDo {
  const gio = Array.from({ length: 24 }, (_, g) => soDoMotGio(tramId, ngayTruoc, g));
  return {
    nhan,
    laeq: trungBinhNangLuong(gio.map((g) => g.laeq)),
    lmax: Math.max(...gio.map((g) => g.lmax)),
    soLanVuot: gio.reduce((t, g) => t + g.soLanVuot, 0),
  };
}

export function laySoDo(tramId: string, ky: KyXem, luc: Date): SoDo[] {
  if (ky === "ngay") {
    // 24 giờ gần nhất, giờ lớn hơn hiện tại là của hôm qua
    return Array.from({ length: 24 }, (_, i) => {
      const gio = (luc.getHours() + 1 + i) % 24;
      return soDoMotGio(tramId, gio > luc.getHours() ? 1 : 0, gio);
    });
  }
  if (ky === "gio") {
    const goc = soDoMotGio(tramId, 0, luc.getHours());
    return Array.from({ length: 12 }, (_, i) => {
      const lech = ngauNhien(`${tramId}${luc.getHours()}${i}m`) * 8 - 4;
      const laeq = goc.laeq + lech;
      const moc = new Date(luc.getTime() - (11 - i) * 5 * 60000);
      const nhan = moc.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      return { nhan, laeq, lmax: laeq + 7, soLanVuot: laeq + 7 > NGUONG_THEO_DOI ? 1 : 0 };
    });
  }
  const soNgay = ky === "tuan" ? 7 : 30;
  return Array.from({ length: soNgay }, (_, i) => {
    const truoc = soNgay - 1 - i;
    const ngay = new Date(luc.getFullYear(), luc.getMonth(), luc.getDate() - truoc);
    return gopNgay(tramId, truoc, `${ngay.getDate()}/${ngay.getMonth() + 1}`);
  });
}

export function tinhThongKe(ds: SoDo[]): ThongKe {
  const xep = [...ds].sort((a, b) => b.laeq - a.laeq);
  return {
    laeq: trungBinhNangLuong(ds.map((d) => d.laeq)),
    lmax: Math.max(...ds.map((d) => d.lmax)),
    soLanVuot: ds.reduce((t, d) => t + d.soLanVuot, 0),
    onNhat: xep[0],
    yenNhat: xep[xep.length - 1],
  };
}

export const dinhDangSo = (v: number, soLe = 1): string =>
  v.toLocaleString("vi-VN", { minimumFractionDigits: soLe, maximumFractionDigits: soLe });

export const mucHienTai = (tramId: string, gio: number): number => soDoMotGio(tramId, 0, gio).laeq;

export const mucOnNhatNgay = (tramId: string): number =>
  Math.max(...Array.from({ length: 24 }, (_, g) => mucHienTai(tramId, g)));
