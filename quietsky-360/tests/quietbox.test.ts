import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_READINGS } from "@/lib/demo-data";
import {
  batDauQuietBox,
  buocTiepQuietBox,
  CHU_KY_MS,
  DANH_SACH_QUIETBOX,
  datLaiQuietBox,
  ketNoiLaiQuietBox,
  khoiTaoQuietBox,
  kichHoatMayBayQuietBox,
  laMatKetNoiQua5Phut,
  layThietBiQuietBox,
  ngatKetNoiQuietBox,
  SO_BUOC_MAY_BAY,
  SO_MAU_TOI_DA,
  tamDungQuietBox,
  tinhLaeq60s,
} from "@/lib/quietbox-sim";

test("QuietBox: ánh xạ đúng 4 trạm QB-LT-001..004 với ST-LT-01..04 và tái lập theo seed", () => {
  assert.equal(DANH_SACH_QUIETBOX.length, 4);
  assert.deepEqual(
    DANH_SACH_QUIETBOX.map((d) => [d.maThietBi, d.tramId]),
    [
      ["QB-LT-001", "ST-LT-01"],
      ["QB-LT-002", "ST-LT-02"],
      ["QB-LT-003", "ST-LT-03"],
      ["QB-LT-004", "ST-LT-04"],
    ]
  );

  for (const tb of DANH_SACH_QUIETBOX) {
    assert.equal(layThietBiQuietBox(tb.tramId).maThietBi, tb.maThietBi);
    const a = buocTiepQuietBox(khoiTaoQuietBox(tb.tramId));
    const b = buocTiepQuietBox(khoiTaoQuietBox(tb.tramId));
    assert.deepEqual(a, b);
  }
});

test("QuietBox: tính LAeq 60s theo trung bình năng lượng (không trung bình cộng dB)", () => {
  assert.equal(tinhLaeq60s([]), null);
  const laeq = tinhLaeq60s([
    { buoc: 1, thoiDiemMs: 1_700_000_000_000, nhanThoiGian: "09:00:00", db: 60, rssiDbm: -60, mayBayQua: false },
    { buoc: 2, thoiDiemMs: 1_700_000_005_000, nhanThoiGian: "09:00:05", db: 70, rssiDbm: -60, mayBayQua: false },
  ]);
  // 10 * log10((10^6 + 10^7) / 2) = 67.40 dBA, khác trung bình cộng 65 dBA
  assert.equal(laeq, 67.4);
  assert.notEqual(laeq, 65);
});

test("QuietBox: cửa sổ 60s giữ tối đa 12 mẫu (5s/mẫu) và không sửa dữ liệu gốc", () => {
  const soMauGoc = DEMO_READINGS.length;
  let state = khoiTaoQuietBox("ST-LT-01");
  for (let i = 0; i < 15; i++) {
    state = buocTiepQuietBox(state);
  }
  assert.equal(state.mau.length, SO_MAU_TOI_DA);
  assert.equal(state.mau[0].buoc, 5);
  assert.equal(state.mau.at(-1)?.buoc, 16);
  assert.equal(state.mau.at(-1)!.thoiDiemMs - state.mau[0].thoiDiemMs, (SO_MAU_TOI_DA - 1) * CHU_KY_MS);
  assert.equal(DEMO_READINGS.length, soMauGoc);
});

test("QuietBox: bắt đầu, tạm dừng giữ dữ liệu và đặt lại khôi phục trạng thái ban đầu", () => {
  const banDau = khoiTaoQuietBox("ST-LT-02");
  const sau1 = buocTiepQuietBox(banDau);
  const dung = tamDungQuietBox(sau1);
  assert.equal(dung.trangThai, "tam-dung");
  assert.equal(dung.mau.length, 2);

  // Khi tạm dừng không sinh thêm mẫu
  const vanDung = buocTiepQuietBox(dung);
  assert.deepEqual(vanDung, dung);

  // Bắt đầu lại thì tiếp tục sinh mẫu
  const chayLai = buocTiepQuietBox(batDauQuietBox(dung));
  assert.equal(chayLai.trangThai, "dang-chay");
  assert.equal(chayLai.mau.length, 3);

  // Đặt lại khớp hoàn toàn trạng thái khởi tạo
  assert.deepEqual(datLaiQuietBox("ST-LT-02"), banDau);
});

test("QuietBox: sự kiện máy bay đi qua tăng dần, đạt đỉnh rồi giảm dần về nền trong 25 giây", () => {
  let state = kichHoatMayBayQuietBox(khoiTaoQuietBox("ST-LT-01"));
  const mucNen = state.mucNenDb;
  const chuoiDb: number[] = [];

  for (let i = 0; i < SO_BUOC_MAY_BAY; i++) {
    state = buocTiepQuietBox(state);
    assert.equal(state.mau.at(-1)?.mayBayQua, true);
    chuoiDb.push(state.mucHienTai);
  }

  // Đỉnh phải cao hơn mức nền rõ rệt (> +10 dB) và nằm ở giữa sự kiện
  const dinh = Math.max(...chuoiDb);
  assert.ok(dinh > mucNen + 10, `Đỉnh ${dinh} phải cao hơn nền ${mucNen} ít nhất 10 dB`);
  assert.ok(chuoiDb[2] > chuoiDb[0], "Mức ồn phải tăng dần tới đỉnh");
  assert.ok(chuoiDb[4] < dinh, "Mức ồn phải giảm dần sau đỉnh");

  // Sau 5 bước (25 giây), cờ mayBayQua trở về false và mức ồn quay dần về nền
  const sauSuKien = buocTiepQuietBox(state);
  assert.equal(sauSuKien.mau.at(-1)?.mayBayQua, false);
  assert.ok(sauSuKien.mucHienTai < dinh);
});

test("QuietBox: mất kết nối quá 5 phút dừng sinh mẫu và kết nối lại khôi phục bình thường", () => {
  const chay = buocTiepQuietBox(khoiTaoQuietBox("ST-LT-04"));
  const ngat = ngatKetNoiQuietBox(chay);

  assert.equal(ngat.trangThai, "mat-ket-noi");
  assert.equal(laMatKetNoiQua5Phut(ngat), true);
  assert.equal(ngat.dongHoMs - ngat.capNhatCuoiMs > 5 * 60 * 1000, true);

  // Khi mất kết nối không sinh mẫu mới
  assert.deepEqual(buocTiepQuietBox(ngat), ngat);

  // Kết nối lại khôi phục trạng thái chạy và tiếp tục nhận mẫu
  const noiLai = ketNoiLaiQuietBox(ngat);
  assert.equal(noiLai.trangThai, "dang-chay");
  assert.equal(laMatKetNoiQua5Phut(noiLai), false);

  const mauMoi = buocTiepQuietBox(noiLai);
  assert.equal(mauMoi.mau.length, chay.mau.length + 1);
});
