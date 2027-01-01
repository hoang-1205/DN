"use client";

import { useState } from "react";
import { timTram } from "@/data/tram";
import { phutTrongNgay, vietNgay } from "@/lib/gio";
import { useKhuVuc } from "@/lib/khu-vuc";
import { chuyenQuaKhu, demTheoGio, dinhDangGio, type GioOn, xepGioTheoLaeq } from "@/lib/lich-bay";
import { NGAY_CUOI, useNgay } from "@/lib/ngay";
import { useBayGio } from "@/lib/use-gio";
import type { ChuyenBay } from "@/types";
import ChonNgay from "./ChonNgay";
import ChonTram from "./ChonTram";
import ChuaCoDuLieu from "./ChuaCoDuLieu";
import DauTrang from "./DauTrang";
import ThoiTiet from "./ThoiTiet";
import l from "./TrangLichBay.module.scss";
import s from "./Trang.module.scss";

const CHIEU: Record<ChuyenBay["chieu"], string> = { "cat-canh": "Cất cánh", "ha-canh": "Hạ cánh" };

type Buoi = "sang" | "chieu" | "toi" | "ca-ngay";
const BUOI: Record<Buoi, { ten: string; tu: number; den: number }> = {
  sang: { ten: "Sáng", tu: 5, den: 12 },
  chieu: { ten: "Chiều", tu: 12, den: 18 },
  toi: { ten: "Tối và đêm", tu: 18, den: 29 },
  "ca-ngay": { ten: "Cả ngày", tu: 0, den: 24 },
};

const conBaoLau = (phut: number) =>
  phut === 0 ? "đang bay qua" : phut < 60 ? `còn ${phut} phút nữa` : `còn ${Math.floor(phut / 60)} giờ ${phut % 60} phút nữa`;

function GoiY({ loai, ten, phu, ds }: { loai: "it" | "nhieu"; ten: string; phu: string; ds: GioOn[] }) {
  return (
    <section className={`${l.lich__goi} ${l[`lich__goi--${loai}`]}`}>
      <h2>{ten}</h2>
      <p>{phu}</p>
      <ul>
        {ds.length > 0 ? ds.map((g) => (
          <li key={g.gio}><strong>{g.gio}h đến {g.gio + 1}h</strong><span>{g.laeq.toFixed(0)} dBA</span><span>{g.soChuyen} chuyến</span></li>
        )) : <li><strong>Chưa đủ dữ liệu</strong><span>Chưa có mẫu LAeq hợp lệ</span></li>}
      </ul>
      <p className={l["lich__ghi-chu"]}>Xếp theo mức ồn trung bình. Ít chuyến chưa chắc đã yên, vì còn tiếng xe cộ.</p>
    </section>
  );
}

export default function TrangLichBay() {
  const [tramId, setTramId] = useKhuVuc();
  const [buoi, setBuoi] = useState<Buoi>("ca-ngay");
  const bayGio = useBayGio();
  const tram = timTram(tramId);
  const truong = tram.loai === "truong-hoc";
  const [ngay, setNgay] = useNgay();
  const dem = demTheoGio(tramId, ngay);
  const chuyen = chuyenQuaKhu(tramId, ngay);
  // Xếp theo mức ồn LAeq, không xếp theo số chuyến
  const gioXep = xepGioTheoLaeq(tramId, ngay, ...(truong ? ([7, 17] as const) : ([6, 22] as const)));
  const theoGio = (ds: GioOn[]) => [...ds].sort((a, b) => a.gio - b.gio);
  const yen = theoGio(gioXep.slice(0, 3));
  const on = theoGio(gioXep.slice(-3));

  const phutNay = bayGio ? phutTrongNgay(bayGio) : null;
  const tiep = phutNay === null ? null : (chuyen.find((c) => c.phut >= phutNay) ?? chuyen[0] ?? null);
  const cho = tiep && phutNay !== null ? (tiep.phut - phutNay + 1440) % 1440 : 0;
  const loc = chuyen.filter(({ phut }) => {
    const gio = phut / 60;
    const { tu: a, den: b } = BUOI[buoi];
    return (gio >= a && gio < b) || (gio + 24 >= a && gio + 24 < b);
  });
  const nhieuNhat = Math.max(1, ...dem);

  return (
    <>
      <DauTrang anh="tan-son-nhat" ten="Mấy giờ có máy bay qua?" moTa="Lịch giả lập với Hãng A, Hãng B. Đây không phải lịch bay thật hay dự báo chính thức." />
      <div className={s.trang} data-hien>
        <div className={s["trang__loc-ba"]}>
          <ChonTram giaTri={tramId} doi={setTramId} />
          <ChonNgay giaTri={ngay} doi={setNgay} />
          <ThoiTiet khung canhBao="lịch có thể thay đổi." />
        </div>

        {tiep && (
          <section className={l["lich__tiep"]} aria-live="polite">
            <div>
              <h2>Chuyến sắp bay qua {tram.ten} (lịch mô phỏng)</h2>
              <p className={s.trang__cau}>{dinhDangGio(tiep.phut)}, {conBaoLau(cho)}</p>
              <p>{tiep.hang}, chuyến {tiep.ma}, {CHIEU[tiep.chieu].toLowerCase()}</p>
            </div>
          </section>
        )}

        {chuyen.length === 0 && <ChuaCoDuLieu veNgayCuoi={() => setNgay(NGAY_CUOI)} />}

        {chuyen.length > 0 && <>
        <div className={s["trang__hai-cot"]} data-hien="hai-ben">
          <GoiY loai="it" ten={truong ? "Nên xếp giờ kiểm tra" : "Nên nghỉ ngơi, học bài"} phu="Những giờ yên nhất ở khu này:" ds={yen} />
          <GoiY loai="nhieu" ten={truong ? "Nên học thể dục, sinh hoạt" : "Nên đóng cửa cho đỡ ồn"} phu="Những giờ ồn nhất ở khu này:" ds={on} />
        </div>

        <section className={s.trang__khung}>
          <h2>Số chuyến theo từng giờ, ngày {vietNgay(ngay)}</h2>
          <div className={l.lich__bieu}>
            {[0, 12].map((dau) => (
              <figure key={dau}>
                <svg viewBox={`0 0 372 ${nhieuNhat * 27 + 34}`} role="img"
                  aria-label={dem.slice(dau, dau + 12).map((so, i) => `${dau + i}h ${so} chuyến`).join(", ")}>
                  {dem.slice(dau, dau + 12).map((so, i) => (
                    <g key={i} transform={`translate(${i * 31} 0)`}>
                      {phutNay !== null && Math.floor(phutNay / 60) === dau + i && <rect width={31} height={nhieuNhat * 27 + 34} rx={8} className={l["lich__gio-nay"]} />}
                      {Array.from({ length: so }, (_, k) => (
                        <path key={k} transform={`translate(3 ${(nhieuNhat - k - 1) * 27 + 2}) scale(1.04)`} className={l["lich__may-bay"]}
                          d="M21 15v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V8l-8 5v2l8-2.500V18l-2 1.500V21l3.500-1 3.500 1v-1.500L13 18v-5.500z" />
                      ))}
                      <text x={15} y={nhieuNhat * 27 + 26} textAnchor="middle" className={l["lich__so-gio"]}>{dau + i}h</text>
                    </g>
                  ))}
                </svg>
                <figcaption>{dau === 0 ? "Từ nửa đêm đến trưa" : "Từ trưa đến nửa đêm"}</figcaption>
              </figure>
            ))}
          </div>
          <p>Mỗi hình máy bay là một chuyến. Cột tô vàng là giờ hiện tại.</p>
        </section>

        <section className={s.trang__khung}>
          <h2>Danh sách chuyến ({loc.length})</h2>
          <div className={l.lich__buoi} role="group" aria-label="Chọn buổi">
            {(Object.keys(BUOI) as Buoi[]).map((b) => (
              <button key={b} type="button" aria-pressed={buoi === b} onClick={() => setBuoi(b)}>{BUOI[b].ten}</button>
            ))}
          </div>
          <div className={s.trang__cuon}>
            <table className={s.trang__bang}>
              <thead><tr><th>Giờ</th><th>Chuyến</th><th>Hãng</th><th>Loại</th></tr></thead>
              <tbody>
                {loc.map((c) => (
                  <tr key={`${c.ma}-${c.phut}`} className={c === tiep ? l["lich__dong-tiep"] : undefined}>
                    <td>{dinhDangGio(c.phut)}</td><td>{c.ma}</td><td>{c.hang}</td><td>{CHIEU[c.chieu]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Lịch giả lập, ngày nào cũng dùng chung một mẫu. Lịch thật có thể đổi do gió, thời tiết hoặc trễ chuyến.</p>
        </section>
        </>}
      </div>
    </>
  );
}
