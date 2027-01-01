import assert from "node:assert/strict";
import { test } from "node:test";
import { KICH_BAN_CHUAN, PHUONG_AN } from "@/data/vat-lieu";
import { compareVerification, optimizeBudget, simulateHome } from "@/lib/cach-am";
import { gioViet, sangOChon, tuOChon } from "@/lib/gio";
import { trangThaiTram } from "@/lib/ket-noi";
import { chuyenQuaKhu, demTheoGio, xepGioTheoLaeq } from "@/lib/lich-bay";
import { laySoDo, mucOnNgoaiGiaiPhap, mucOnNhatNgay, tinhThongKe } from "@/lib/thong-ke";
import type { HoSoNha } from "@/types";

const BINH_SON = "ST-LT-01";
const luc = (gio: string) => new Date(`2026-12-31T${gio}:00+07:00`);

// Các số trong tên bài là mã hạng mục trong file "Danh sách chỉnh sửa website"
test("04: quá 5 phút không gửi số thì báo mất kết nối", () => {
  assert.equal(trangThaiTram(BINH_SON, luc("09:05"), luc("09:00").toISOString()), "hoat-dong");
  assert.equal(trangThaiTram(BINH_SON, luc("09:06"), luc("09:00").toISOString()), "mat-ket-noi");
});

test("05: ngày không có mẫu thì trả về rỗng", () => {
  for (const ngay of ["2026-12-01", "2027-01-01", ""])
    for (const ky of ["gio", "ngay", "tuan", "thang"] as const) assert.equal(laySoDo(BINH_SON, ky, luc("09:00"), ngay).length, 0);
  assert.equal(laySoDo(BINH_SON, "tuan", luc("09:00"), "2026-12-20").at(-1)?.nhan, "12-20");
  assert.equal(laySoDo(BINH_SON, "tuan", luc("09:00"), "2026-12-20").length, 7);
});

test("06: mẫu đúng 65 dBA được đếm ở mọi chế độ xem", () => {
  for (const [id, gio] of [[BINH_SON, "11:00"], ["ST-LT-02", "17:45"], ["ST-LT-04", "19:45"]]) {
    const mau = laySoDo(id, "gio", luc(gio)).find((r) => r.nhan === gio);
    assert.equal(mau?.laeq, 65);
    assert.equal(mau?.soLanVuot, 1);
  }
  for (const id of [BINH_SON, "ST-LT-02", "ST-LT-04"]) {
    const tungGio = Array.from({ length: 24 }, (_, g) => laySoDo(id, "gio", luc(`${String(g).padStart(2, "0")}:00`))).flat();
    const tong = tungGio.reduce((a, r) => a + r.soLanVuot, 0);
    assert.equal(tinhThongKe(laySoDo(id, "ngay", luc("09:00"))).soLanVuot, tong);
    assert.equal(laySoDo(id, "tuan", luc("09:00")).at(-1)?.soLanVuot, tong);
  }
});

test("07: giờ Việt Nam không phụ thuộc múi giờ máy", () => {
  assert.equal(gioViet(new Date("2026-12-31T20:30:00Z")), 3);
  assert.equal(sangOChon(new Date("2026-12-31T20:30:00Z")), "2027-01-01T03:30");
  assert.equal(tuOChon("2027-01-01T03:30").toISOString(), "2026-12-31T20:30:00.000Z");
});

test("08: 6h yên hơn 9h ở Bình Sơn dù có nhiều chuyến hơn", () => {
  const xep = xepGioTheoLaeq(BINH_SON, "2026-12-31");
  const sau = xep.find((g) => g.gio === 6)!;
  const chin = xep.find((g) => g.gio === 9)!;
  assert.equal(sau.laeq.toFixed(2), "58.16");
  assert.equal(chin.laeq.toFixed(2), "69.09");
  assert.deepEqual([sau.soChuyen, chin.soChuyen], [1, 0]);
  assert.ok(xep.indexOf(sau) < xep.indexOf(chin));
  assert.ok(xepGioTheoLaeq(BINH_SON, "2026-12-31", 6, 22).slice(0, 3).some((g) => g.gio === 6));
  assert.ok(!xepGioTheoLaeq(BINH_SON, "2026-12-31", 6, 22).slice(0, 3).some((g) => g.gio === 9));
});

test("09: bảng chuyến và biểu đồ khớp nhau theo ngày", () => {
  for (const ngay of ["2026-12-31", "2026-12-15", "2027-01-05"])
    assert.equal(demTheoGio(BINH_SON, ngay).reduce((a, b) => a + b, 0), chuyenQuaKhu(BINH_SON, ngay).length);
  assert.equal(chuyenQuaKhu(BINH_SON, "2027-01-05").length, 0);
  assert.ok(chuyenQuaKhu(BINH_SON, "2026-12-15").length > 0);
});

const chuan: HoSoNha = { loai: "nha-o", mucOnNgoai: KICH_BAN_CHUAN.ngoai, nguon: "mo-phong", phan: KICH_BAN_CHUAN.phan };
test("12: kịch bản chuẩn ra đúng 3.650.000đ, dư 1.350.000đ, tăng 12,4 dB", () => {
  assert.equal(simulateHome(chuan).rTongHop.toFixed(2), "28.58");
  assert.equal(simulateHome(chuan).yeuNhat, "khe");
  const { totNhat } = optimizeBudget(chuan, KICH_BAN_CHUAN.nganSach);
  assert.deepEqual(totNhat.phuongAn.map((p) => p.id).sort(), ["gioang", "kinh-hop"]);
  assert.equal(totNhat.chiPhi, 3650000);
  assert.equal(totNhat.tienDu, 1350000);
  assert.equal(totNhat.tangR.toFixed(1), "12.4");
  assert.deepEqual(PHUONG_AN.slice(0, 2).map((p) => p.gia), [150000, 1750000]);
});

test("13: không vượt ngân sách, 0 đồng thì không gợi ý mua gì", () => {
  for (const tien of [0, 500000, 5000000, 10000000]) {
    const kq = optimizeBudget(chuan, tien);
    assert.ok(kq.totNhat.chiPhi <= tien && (kq.reHon?.chiPhi ?? 0) <= tien);
  }
  const khong = optimizeBudget(chuan, 0);
  assert.equal(khong.totNhat.phuongAn.length, 0);
  assert.equal(khong.reHon, null);
});

test("14: kết quả xấu đi và dự tính đổi theo hồ sơ", () => {
  const xau = compareVerification({ ngoai: 75, trong: 50 }, { ngoai: 75, trong: 55 }, 10, "nhap-tay");
  assert.equal(xau.caiThien, -5);
  assert.equal(xau.doLech, 15);
  assert.equal(compareVerification({ ngoai: 75, trong: 53 }, { ngoai: 75, trong: 45 }, 6, "nhap-tay").doLech, 2);
  assert.throws(() => compareVerification({ ngoai: 75, trong: -1 }, { ngoai: 75, trong: 45 }, 10, "nhap-tay"));
});

test("21: trang Giải pháp đồng bộ ngày và trạm, không ghi đè mức ồn tự nhập và xử lý ngày không có dữ liệu", () => {
  // Kiểm tra mucOnNhatNgay phản ánh đúng giờ ồn nhất theo từng (trạm, ngày)
  const ngayA = "2026-12-31";
  const ngayB = "2026-12-28";
  const mucA = mucOnNhatNgay(BINH_SON, ngayA);
  const mucB = mucOnNhatNgay(BINH_SON, ngayB);
  const expectedA = Math.max(...laySoDo(BINH_SON, "ngay", luc("09:00"), ngayA).map((r) => r.laeq));
  const expectedB = Math.max(...laySoDo(BINH_SON, "ngay", luc("09:00"), ngayB).map((r) => r.laeq));
  assert.equal(mucA, expectedA);
  assert.equal(mucB, expectedB);
  assert.ok(mucA !== null && mucB !== null);

  // Tìm một ngày trong chuỗi 30 ngày có mức ồn đỉnh khác với 31/12/2026 để xác nhận không bị khóa cứng ngày mặc định
  const ngayKhac = Array.from({ length: 29 }, (_, i) => `2026-12-${String(i + 2).padStart(2, "0")}`)
    .find((d) => {
      const m = mucOnNhatNgay(BINH_SON, d);
      return m !== null && Math.round(m) !== Math.round(mucA);
    });
  assert.ok(ngayKhac, "Phải có ngày trong chuỗi 30 ngày có mức ồn đỉnh khác 31/12/2026");

  const ngoaiMacDinh = mucOnNgoaiGiaiPhap(BINH_SON, ngayA, null);
  const ngoaiNgayKhac = mucOnNgoaiGiaiPhap(BINH_SON, ngayKhac, null);
  assert.equal(ngoaiMacDinh, Math.round(mucA));
  assert.equal(ngoaiNgayKhac, Math.round(mucOnNhatNgay(BINH_SON, ngayKhac)!));
  assert.notEqual(ngoaiMacDinh, ngoaiNgayKhac);

  // Đổi trạm cũng cập nhật đúng mức ồn của trạm đó trong cùng ngày
  const ngoaiLongAn = mucOnNgoaiGiaiPhap("ST-LT-03", ngayA, null);
  assert.equal(ngoaiLongAn, Math.round(mucOnNhatNgay("ST-LT-03", ngayA)!));

  // Không ghi đè mức ồn người dùng tự nhập dù đổi ngày (kể cả ngày không có dữ liệu) hay đổi trạm
  assert.equal(mucOnNgoaiGiaiPhap(BINH_SON, ngayA, "72"), 72);
  assert.equal(mucOnNgoaiGiaiPhap(BINH_SON, ngayKhac, "72"), 72);
  assert.equal(mucOnNgoaiGiaiPhap("ST-LT-03", "2027-01-05", "72"), 72);
  assert.equal(mucOnNgoaiGiaiPhap(BINH_SON, ngayA, ""), null);

  // Ngày không có dữ liệu trả về null (không trả -Infinity hay 0 dBA)
  for (const ngayTrong of ["2026-12-01", "2027-01-05", ""]) {
    assert.equal(mucOnNhatNgay(BINH_SON, ngayTrong), null);
    assert.equal(mucOnNgoaiGiaiPhap(BINH_SON, ngayTrong, null), null);
  }

  // Kiểm tra xuyên suốt QuietTwin -> QuietBudget khi đổi ngày đồng bộ
  const kqNgayA = simulateHome({ ...chuan, mucOnNgoai: ngoaiMacDinh! });
  const kqNgayKhac = simulateHome({ ...chuan, mucOnNgoai: ngoaiNgayKhac! });
  assert.equal(kqNgayA.rTongHop, kqNgayKhac.rTongHop);
  assert.notEqual(kqNgayA.mucTrongNha, kqNgayKhac.mucTrongNha);
});
