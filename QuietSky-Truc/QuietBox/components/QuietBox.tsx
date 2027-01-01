"use client";

import { useEffect, useState } from "react";
import { BUOC_MAY_DO } from "@/data/thiet-bi";
import {
  batDauQuietBox,
  buocTiepQuietBox,
  CHU_KY_MS,
  datLaiQuietBox,
  dinhDangGioGiayVN,
  ketNoiLaiQuietBox,
  khoiTaoQuietBox,
  kichHoatMayBayQuietBox,
  laMatKetNoiQua5Phut,
  layThietBiQuietBox,
  ngatKetNoiQuietBox,
  SO_MAU_TOI_DA,
  tamDungQuietBox,
  tinhLaeq60s,
} from "@/lib/quietbox-sim";
import { dinhDangSo, NGUONG_THEO_DOI, TEN_MUC, xepMuc } from "@/lib/thong-ke";
import { useRong } from "@/lib/use-rong";
import type { MauQuietBox, TrangThaiMoPhongQuietBox } from "@/types";
import s from "./QuietBox.module.scss";

interface Props {
  tramId: string;
  ten: string;
  ngay: string;
  mat: boolean;
  doi: () => void;
}

const BIEU_DO_CAO = 200;
const DB_TU = 35;
const DB_DEN = 95;
const LE_TRAI = 40;
const LE_PHAI = 16;
const LE_TREN = 16;
const LE_DUOI = 30;

function nhanWifi(rssi: number): string {
  if (rssi >= -60) return "Mạnh";
  if (rssi >= -70) return "Ổn định";
  return "Trung bình";
}

function QuietBoxSvg({
  maThietBi,
  trangThai,
  mayBay,
}: {
  maThietBi: string;
  trangThai: TrangThaiMoPhongQuietBox["trangThai"];
  mayBay: boolean;
}) {
  const ledClass =
    trangThai === "mat-ket-noi"
      ? s["may__led--do"]
      : trangThai === "tam-dung"
        ? s["may__led--vang"]
        : s["may__led--xanh"];

  return (
    <div className={s.may__hinh}>
      <svg
        viewBox="0 0 300 180"
        role="img"
        aria-label={`Minh họa thiết bị ${maThietBi} với micro INMP441, vi điều khiển ESP32 và Wi-Fi`}
        className={s["may__svg-thiet-bi"]}
      >
        {/* Vỏ hộp IoT QuietBox */}
        <rect x="24" y="28" width="252" height="132" rx="14" className={s["may__vo"]} />
        <rect x="34" y="38" width="232" height="112" rx="9" className={s["may__ruot"]} />

        {/* Nhãn mã thiết bị + đèn LED trạng thái */}
        <text x="48" y="60" className={s["may__ma-svg"]}>{maThietBi}</text>
        <circle cx="246" cy="55" r="7" className={`${s.may__led} ${ledClass}`} />
        <text x="234" y="59" textAnchor="end" className={s["may__chu-nho-svg"]}>LED</text>

        {/* Micro INMP441 */}
        <g transform="translate(46 76)">
          <rect x="0" y="0" width="60" height="58" rx="8" className={s["may__khoi"]} />
          <circle cx="30" cy="22" r="9" className={s["may__mic"]} />
          <line x1="30" y1="31" x2="30" y2="39" className={s["may__net"]} />
          <line x1="22" y1="39" x2="38" y2="39" className={s["may__net"]} />
          <text x="30" y="52" textAnchor="middle" className={s["may__chu-khoi"]}>INMP441</text>
        </g>

        {/* Mũi tên 1 -> 2 */}
        <path d="M110 105 L122 105" className={s["may__day"]} />

        {/* Vi điều khiển ESP32 */}
        <g transform="translate(126 76)">
          <rect x="0" y="0" width="64" height="58" rx="8" className={s["may__khoi"]} />
          <rect x="18" y="12" width="28" height="24" rx="4" className={s["may__chip"]} />
          <line x1="24" y1="18" x2="40" y2="18" className={s["may__chan"]} />
          <line x1="24" y1="24" x2="40" y2="24" className={s["may__chan"]} />
          <line x1="24" y1="30" x2="34" y2="30" className={s["may__chan"]} />
          <text x="32" y="52" textAnchor="middle" className={s["may__chu-khoi"]}>ESP32</text>
        </g>

        {/* Mũi tên 2 -> 3 */}
        <path d="M194 105 L206 105" className={s["may__day"]} />

        {/* Biểu tượng Wi-Fi */}
        <g transform="translate(210 76)">
          <rect x="0" y="0" width="46" height="58" rx="8" className={s["may__khoi"]} />
          <path
            d="M11 22 C17 16, 29 16, 35 22"
            className={trangThai === "mat-ket-noi" ? s["may__wifi--tat"] : s.may__wifi}
          />
          <path
            d="M15 28 C19 24, 27 24, 31 28"
            className={trangThai === "mat-ket-noi" ? s["may__wifi--tat"] : s.may__wifi}
          />
          <circle
            cx="23"
            cy="34"
            r="2.8"
            className={trangThai === "mat-ket-noi" ? s["may__wifi-cham--tat"] : s["may__wifi-cham"]}
          />
          <text x="23" y="52" textAnchor="middle" className={s["may__chu-khoi"]}>Wi-Fi</text>
        </g>

        {/* Máy bay minh họa khi đang chạy kịch bản máy bay đi qua */}
        {mayBay && (
          <g transform="translate(132 4)" className={s["may__may-bay"]}>
            <path
              d="M21 15v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5.5z"
              transform="rotate(90 12 12)"
            />
          </g>
        )}
      </svg>
      {mayBay && (
        <p className={s["may__ghi-chu-bay"]}>
          Kịch bản giả định: máy bay đang bay qua (20–30 giây). Đây không phải kết quả đo thực nghiệm.
        </p>
      )}
    </div>
  );
}

function BieuDoQuietBox({
  mau,
  matKetNoi,
}: {
  mau: readonly MauQuietBox[];
  matKetNoi: boolean;
}) {
  const { ref, rong } = useRong();
  const [chon, setChon] = useState<number | null>(null);

  const vungRong = Math.max(120, rong - LE_TRAI - LE_PHAI);
  const vungCao = BIEU_DO_CAO - LE_TREN - LE_DUOI;
  const x = (i: number) => {
    const tong = Math.max(1, mau.length - 1);
    return LE_TRAI + (vungRong * i) / tong;
  };
  const y = (db: number) => {
    const k = (Math.min(DB_DEN, Math.max(DB_TU, db)) - DB_TU) / (DB_DEN - DB_TU);
    return LE_TREN + vungCao * (1 - k);
  };

  const diemChuoi = mau.map((m, i) => `${x(i)},${y(m.db)}`).join(" ");
  const diemChon = chon !== null && mau[chon] ? mau[chon] : mau.at(-1) ?? null;

  return (
    <figure className={`${s["may__bieu-do"]} ${matKetNoi ? s.may__mo : ""}`}>
      <div className={s["may__bieu-dau"]}>
        <figcaption className={s["may__bieu-ten"]}>
          Diễn biến 60 giây gần nhất (cập nhật mỗi 5 giây, tối đa {SO_MAU_TOI_DA} mẫu)
        </figcaption>
        {diemChon && (
          <p className={s["may__chi-tiet"]} aria-live="polite">
            <strong>{diemChon.nhanThoiGian}</strong>: {dinhDangSo(diemChon.db)} dBA (
            {TEN_MUC[xepMuc(diemChon.db)]})
            {diemChon.mayBayQua ? " · Kịch bản máy bay" : ""}
          </p>
        )}
      </div>

      <div ref={ref} className={s["may__khung-svg"]}>
        <svg
          width={rong}
          height={BIEU_DO_CAO}
          role="img"
          aria-label="Biểu đồ đường mức ồn mô phỏng QuietBox trong 60 giây gần nhất"
          className={s["may__svg-bieu-do"]}
        >
          {[40, 55, 65, 75, 90].map((v) => (
            <g key={v}>
              <line
                x1={LE_TRAI}
                x2={rong - LE_PHAI}
                y1={y(v)}
                y2={y(v)}
                className={v === NGUONG_THEO_DOI ? s["may__nguong"] : s["may__luoi"]}
              />
              <text
                x={LE_TRAI - 6}
                y={y(v) + 4}
                textAnchor="end"
                className={v === NGUONG_THEO_DOI ? s["may__chu-nguong"] : s["may__chu-truc"]}
              >
                {v}
              </text>
            </g>
          ))}

          {mau.length > 1 && <polyline points={diemChuoi} className={s["may__duong"]} />}

          {mau.map((m, i) => {
            const muc = xepMuc(m.db);
            const active = chon === i || (chon === null && i === mau.length - 1);
            return (
              <g key={`${m.buoc}-${m.thoiDiemMs}`}>
                <circle
                  cx={x(i)}
                  cy={y(m.db)}
                  r={active ? 7 : 5}
                  className={`${s["may__diem"]} ${s[`may__diem--${muc}`]}`}
                  onMouseEnter={() => setChon(i)}
                  onMouseLeave={() => setChon(null)}
                  onClick={() => setChon(i)}
                >
                  <title>{`${m.nhanThoiGian}: ${dinhDangSo(m.db)} dBA`}</title>
                </circle>
              </g>
            );
          })}

          {mau.length > 0 && (
            <>
              <text x={LE_TRAI} y={BIEU_DO_CAO - 8} className={s["may__chu-truc"]}>
                {mau[0].nhanThoiGian}
              </text>
              {mau.length > 2 && (
                <text
                  x={LE_TRAI + vungRong / 2}
                  y={BIEU_DO_CAO - 8}
                  textAnchor="middle"
                  className={s["may__chu-truc"]}
                >
                  {mau[Math.floor(mau.length / 2)].nhanThoiGian}
                </text>
              )}
              {mau.length > 1 && (
                <text
                  x={rong - LE_PHAI}
                  y={BIEU_DO_CAO - 8}
                  textAnchor="end"
                  className={s["may__chu-truc"]}
                >
                  {mau[mau.length - 1].nhanThoiGian}
                </text>
              )}
            </>
          )}
        </svg>
      </div>
      <p className={s["may__chu-thich"]}>
        Đường gạch cam là ngưỡng theo dõi {NGUONG_THEO_DOI} dBA của dự án (không phải quy chuẩn pháp lý).
        Rê chuột hoặc chạm vào từng điểm để xem giá trị chi tiết.
      </p>
    </figure>
  );
}

export default function QuietBox({ tramId, ten, ngay, mat, doi }: Props) {
  const [sim, setSim] = useState<TrangThaiMoPhongQuietBox>(() =>
    khoiTaoQuietBox(tramId, undefined, ngay)
  );

  // Một timer duy nhất mỗi 5 giây khi đang chạy mô phỏng, luôn dọn dẹp khi dừng hoặc rời trang
  useEffect(() => {
    if (sim.trangThai !== "dang-chay") return;
    const id = window.setInterval(() => {
      setSim((cu) => buocTiepQuietBox(cu));
    }, CHU_KY_MS);
    return () => window.clearInterval(id);
  }, [sim.trangThai, sim.tramId]);

  const thietBi = layThietBiQuietBox(sim.tramId);
  const matMoPhong = laMatKetNoiQua5Phut(sim);
  const dangChay = sim.trangThai === "dang-chay";
  const dangTamDung = sim.trangThai === "tam-dung";
  const dangCoMayBay =
    sim.mayBayConBuoc > 0 || (sim.mau.at(-1)?.mayBayQua ?? false);
  const laeq60s = tinhLaeq60s(sim.mau);
  const mucHienTai = xepMuc(sim.mucHienTai);

  const nhanTrangThai = matMoPhong
    ? "Mất kết nối mô phỏng"
    : dangTamDung
      ? "Tạm dừng mô phỏng"
      : "Đang chạy mô phỏng";

  const nhanKetNoi = matMoPhong
    ? "Mất kết nối mô phỏng (> 5 phút)"
    : dangTamDung
      ? "Đã tạm dừng nhận mẫu"
      : "Đang kết nối (mô phỏng)";

  const nhanCamBien = matMoPhong
    ? "Không có tín hiệu từ cảm biến"
    : dangTamDung
      ? "INMP441 tạm dừng (giả lập)"
      : "INMP441 đang hoạt động (giả lập)";

  const xuLyNgat = () => {
    setSim((cu) => ngatKetNoiQuietBox(cu));
    if (!mat) doi();
  };

  const xuLyNoiLai = () => {
    setSim((cu) => ketNoiLaiQuietBox(cu));
    if (mat) doi();
  };

  const xuLyDatLai = () => {
    setSim(datLaiQuietBox(tramId, undefined, ngay));
    if (mat) doi();
  };

  return (
    <section className={s.may} id="may-do">
      <div className={s.may__dau}>
        <h2>Máy đo QuietBox (IoT)</h2>
        <p
          className={`${s["may__trang-thai"]} ${
            matMoPhong
              ? s["may__trang-thai--loi"]
              : dangTamDung
                ? s["may__trang-thai--tam-dung"]
                : s["may__trang-thai--chay"]
          }`}
        >
          {nhanTrangThai}
        </p>
      </div>

      <p className={s["may__canh-bao"]}>
        Dữ liệu mô phỏng hoạt động của thiết bị QuietBox. Chưa kết nối cảm biến vật lý.
      </p>

      <div className={s.may__than}>
        <QuietBoxSvg
          maThietBi={thietBi.maThietBi}
          trangThai={sim.trangThai}
          mayBay={dangCoMayBay}
        />

        <dl className={`${s["may__thong-so"]} ${matMoPhong ? s.may__mo : ""}`}>
          <div>
            <dt>Mã thiết bị</dt>
            <dd>{thietBi.maThietBi}</dd>
          </div>
          <div>
            <dt>Trạm và vị trí</dt>
            <dd>
              {ten} · {thietBi.viTri} ({thietBi.viDo.toFixed(4)}, {thietBi.kinhDo.toFixed(4)})
            </dd>
          </div>
          <div>
            <dt>Trạng thái kết nối mô phỏng</dt>
            <dd>{nhanKetNoi}</dd>
          </div>
          <div>
            <dt>Mức ồn mẫu hiện tại</dt>
            <dd className={s[`may__gia-tri--${mucHienTai}`]}>
              {dinhDangSo(sim.mucHienTai)} dBA
            </dd>
          </div>
          <div>
            <dt>LAeq 60 giây gần nhất</dt>
            <dd>
              {laeq60s !== null
                ? `${dinhDangSo(laeq60s)} dBA (${sim.mau.length * 5}s)`
                : "Chưa đủ dữ liệu"}
            </dd>
          </div>
          <div>
            <dt>Mức ồn cao nhất theo dõi</dt>
            <dd>
              {sim.lmaxTheoDoi !== null
                ? `${dinhDangSo(sim.lmaxTheoDoi)} dBA`
                : "Chưa có dữ liệu"}
            </dd>
          </div>
          <div>
            <dt>Tín hiệu Wi-Fi giả lập</dt>
            <dd>
              {matMoPhong
                ? "Mất tín hiệu"
                : `${sim.rssiDbm} dBm (${nhanWifi(sim.rssiDbm)})`}
            </dd>
          </div>
          <div>
            <dt>Cập nhật gần nhất (giờ VN)</dt>
            <dd>{dinhDangGioGiayVN(sim.capNhatCuoiMs)}</dd>
          </div>
          <div>
            <dt>Trạng thái cảm biến mô phỏng</dt>
            <dd>{nhanCamBien}</dd>
          </div>
        </dl>
      </div>

      <BieuDoQuietBox mau={sim.mau} matKetNoi={matMoPhong} />

      <div className={s["may__dieu-khien"]} role="group" aria-label="Điều khiển mô phỏng QuietBox">
        <button
          type="button"
          className={s["may__nut-chinh"]}
          disabled={dangChay || matMoPhong}
          onClick={() => setSim((cu) => batDauQuietBox(cu))}
        >
          Bắt đầu mô phỏng
        </button>
        <button
          type="button"
          className={s.may__nut}
          disabled={!dangChay}
          onClick={() => setSim((cu) => tamDungQuietBox(cu))}
        >
          Tạm dừng
        </button>
        <button
          type="button"
          className={s.may__nut}
          disabled={matMoPhong}
          onClick={() => setSim((cu) => kichHoatMayBayQuietBox(cu))}
        >
          Mô phỏng máy bay đi qua
        </button>
        <button
          type="button"
          className={s.may__nut}
          disabled={matMoPhong}
          onClick={xuLyNgat}
        >
          Thử mất kết nối
        </button>
        <button
          type="button"
          className={s.may__nut}
          disabled={!matMoPhong}
          onClick={xuLyNoiLai}
        >
          Kết nối lại
        </button>
        <button type="button" className={s.may__nut} onClick={xuLyDatLai}>
          Đặt lại
        </button>
      </div>

      <ol className={`${s.may__buoc} ${dangChay ? s["may__buoc--chay"] : ""}`}>
        {BUOC_MAY_DO.map((b) => (
          <li key={b.ten}>
            <strong>{b.ten}</strong>
            {b.moTa}
          </li>
        ))}
      </ol>
      <p className={s["may__luu-y"]}>
        Mô phỏng này chạy hoàn toàn bằng dữ liệu mẫu có seed, không dùng micro thật, không xin quyền ghi âm và không thu thập giọng nói người dùng.
      </p>
    </section>
  );
}
