import assert from "node:assert/strict";
import { test } from "node:test";
import { compareVerification, optimizeBudget, simulateHome, suaNha } from "@/lib/cach-am";
import { PHUONG_AN, taoPhan } from "@/data/vat-lieu";
import type { HoSoNha } from "@/types";

// Ví dụ trang 6 của kế hoạch: tường 10 m2, cửa sổ 2 m2, khe 0,01 m2
const nha: HoSoNha = {
  loai: "nha-o",
  mucOnNgoai: 75,
  nguon: "mo-phong",
  phan: [taoPhan("gach-day", 10), taoPhan("kinh-don", 2), taoPhan("ho-it", 0)],
};
const [gioang, kinh] = PHUONG_AN;
const r = (n: HoSoNha) => simulateHome(n).rTongHop.toFixed(1);

test("đúng 4 kết quả trong bảng", () => {
  assert.equal(r(nha), "28.6");
  assert.equal(r(suaNha(nha, [kinh])), "30.4");
  assert.equal(r(suaNha(nha, [gioang])), "32.6");
  assert.equal(r(suaNha(nha, [gioang, kinh])), "41.0");
});

test("ngân sách 0 đồng, thiếu tiền, đủ tiền", () => {
  assert.equal(optimizeBudget(nha, 0).totNhat.phuongAn.length, 0);
  assert.equal(optimizeBudget(nha, 149999).totNhat.phuongAn.length, 0);
  assert.deepEqual(optimizeBudget(nha, 500000).totNhat.phuongAn.map((p) => p.id), ["gioang"]);
  for (const tien of [0, 1e6, 8e6, 9e6, 3e7]) assert.ok(optimizeBudget(nha, tien).totNhat.chiPhi <= tien);
});

test("nhập sai thì báo lỗi", () => {
  assert.throws(() => optimizeBudget(nha, -1));
  assert.throws(() => simulateHome({ ...nha, mucOnNgoai: NaN }));
  assert.throws(() => simulateHome({ ...nha, phan: [] }));
});

test("ví dụ QuietVerify", () => {
  const kq = compareVerification({ ngoai: 75, trong: 53 }, { ngoai: 75, trong: 45 }, 10, "mo-phong");
  assert.equal(kq.caiThien, 8);
  assert.equal(kq.doLech, 2);
});
