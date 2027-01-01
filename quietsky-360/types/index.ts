export type MucOn = "thap" | "trung-binh" | "cao" | "rat-cao";
export type TrangThaiTram = "hoat-dong" | "mat-ket-noi" | "bao-tri";
export type LoaiKhu = "khu-dan-cu" | "truong-hoc";
export type Nguon = "mo-phong" | "nhap-tay" | "thiet-bi";
export type KyXem = "gio" | "ngay" | "tuan" | "thang";

export interface TramDo {
  id: string;
  ten: string;
  loai: LoaiKhu;
  viTri: [number, number];
}

export interface SoDo {
  nhan: string;
  laeq: number;
  lmax: number;
  soLanVuot: number;
  durationSeconds?:number;
}

export interface ThongKe {
  laeq: number;
  lmax: number;
  soLanVuot: number;
  onNhat: SoDo;
  yenNhat: SoDo;
}

export interface ChuyenBay {
  ma: string;
  hang: string;
  phut: number;
  chieu: "cat-canh" | "ha-canh";
  tramIds: string[];
}

export type LoaiCongTrinh = "nha-o" | "truong-hoc";
export type BoPhan = "tuong" | "mai" | "cua-so" | "khe";

export interface VatLieu {
  id: string;
  ten: string;
  boPhan: BoPhan;
  r: number;
}

export interface PhanNha {
  boPhan: BoPhan;
  vatLieuId: string;
  dienTich: number;
  r: number;
}

export interface HoSoNha {
  loai: LoaiCongTrinh;
  mucOnNgoai: number;
  phan: PhanNha[];
  nguon: Nguon;
}

export interface DongGop {
  boPhan: BoPhan;
  tyLe: number;
}

export interface KetQuaNha {
  rTongHop: number;
  mucTrongNha: number;
  dongGop: DongGop[];
  yeuNhat: BoPhan;
}

export interface PhuongAn {
  id: string;
  ten: string;
  boPhan: BoPhan;
  gia: number;
  theoM2: boolean;
  khoang: string;
  rMoi: number;
  moRong: boolean; // false: thuộc kịch bản chuẩn
}

export interface ToHop {
  phuongAn: PhuongAn[];
  chiPhi: number;
  tienDu: number;
  tangR: number;
  sau: KetQuaNha;
}

export interface KetQuaNganSach {
  totNhat: ToHop;
  reHon: ToHop | null;
  giaiThich: string;
}

export interface CapMucOn {
  ngoai: number;
  trong: number;
}

export interface KetQuaSoSanh {
  dTruoc: number;
  dSau: number;
  caiThien: number;
  doLech: number;
  nguon: Nguon;
}

export interface ThoiTiet {
  capNhat:string;
  nhietDo: number;
  mua: number;
  gio: number;
  huongGio: number;
  luc: string;
}

export type TaiThoiTiet =
  | { trangThai: "dang-tai" }
  | { trangThai: "xong"; duLieu: ThoiTiet }
  | { trangThai: "loi" };

export type LoaiTaiKhoan = "nguoi-dan" | "truong-hoc" | "quan-ly";

export interface NguoiDung {
  hoTen: string;
  email: string;
  khuVuc: string;
  loai: LoaiTaiKhoan;
}

export type KhoChiu = "it" | "vua" | "nhieu";

export interface PhanAnh {
  attachContext?:boolean;
  id: string;
  email: string;
  tramId: string;
  luc: string;
  lucGui: string;
  khoChiu: KhoChiu;
  noiDung: string;
  mucOnTram: number | null;
  coMuaGio: boolean | null;
}

export type KetQuaGui = { ok: true; thongBao?:string; choXacNhan?:boolean } | { ok: false; loi: string };

export interface ApiResult<T> { data:T; error?:{code:string;message:string} }
export interface ReflectionRow { id:string; area_id:string; occurred_at:string; created_at:string; annoyance:number; content:string; status:string; station_snapshot:{laeq_dba?:number;laeqDba?:number}|null }
export interface SummaryRow {area_id:string;total:number}
export interface WeatherRow {temperatureC:number;precipitationMm:number;windKmh:number;windDirectionDeg:number;observedAt:string;fetchedAt:string}
export interface GioTheoMucOn {gio:number;laeq:number;soChuyen:number}
export interface BanDoProps {gio:number;chon:string;doi:(id:string)=>void;ngay?:string}
export type DanhMucGiaiPhap='chuan'|'mo-rong';

export type TrangThaiQuietBox = "dang-chay" | "tam-dung" | "mat-ket-noi";

export interface ThongTinThietBiQuietBox {
  maThietBi: string;
  tramId: string;
  tenTram: string;
  viTri: string;
  viDo: number;
  kinhDo: number;
  seed: number;
  rssiNen: number;
}

export interface MauQuietBox {
  buoc: number;
  thoiDiemMs: number;
  nhanThoiGian: string;
  db: number;
  rssiDbm: number;
  mayBayQua: boolean;
}

export interface TrangThaiMoPhongQuietBox {
  tramId: string;
  trangThai: TrangThaiQuietBox;
  buoc: number;
  seedState: number;
  dongHoMs: number;
  capNhatCuoiMs: number;
  mucHienTai: number;
  rssiDbm: number;
  mayBayConBuoc: number;
  mayBayTongBuoc: number;
  mau: MauQuietBox[];
  lmaxTheoDoi: number | null;
  mucNenDb: number;
}
