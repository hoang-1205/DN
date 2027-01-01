"use client";

import { useState } from "react";
import { timTram } from "@/data/tram";
import { useKhuVuc } from "@/lib/khu-vuc";
import { chuyenQuaKhu, demTheoGio, dinhDangGio, xepGioTheoLAeq } from "@/lib/lich-bay";
import {useNgayMoPhong} from '@/lib/use-ngay';
import {DEMO_DATES} from '@/lib/demo-data';
import f from './Form.module.scss';
import type { ChuyenBay } from "@/types";
import ChonTram from "./ChonTram";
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

export default function TrangLichBay() {
  const [tramId, setTramId] = useKhuVuc();
  const [buoi, setBuoi] = useState<Buoi>("ca-ngay");
  const [ngay,setNgay]=useNgayMoPhong();
  const tram = timTram(tramId);
  const truong = tram.loai === "truong-hoc";
  const dem = demTheoGio(tramId,ngay);
  const chuyen = chuyenQuaKhu(tramId,ngay);
  const [tu, den] = truong ? [7, 17] : [6, 22];
  const trongNgay = xepGioTheoLAeq(tramId,ngay).filter((g) => g.gio >= tu && g.gio < den);
  const nhieu = [...trongNgay].sort((a, b) => b.laeq - a.laeq).slice(0, 3);
  const it = [...trongNgay].sort((a, b) => a.laeq - b.laeq).slice(0, 3);
  const gioTheoThuTu = (ds: typeof nhieu) => [...ds].sort((a, b) => a.gio - b.gio);

  const phutNay = 9*60;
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
        <div className={s.trang__loc}>
          <ChonTram giaTri={tramId} doi={setTramId} />
          <label className={f.form__o}>Ngày có lịch mô phỏng<select className={f.form__nhap} value={ngay} onChange={e=>setNgay(e.target.value)}>
          {!DEMO_DATES.includes(ngay)&&<option value={ngay}>Chưa có lịch ngày {ngay}</option>}
          {DEMO_DATES.map(d=><option key={d} value={d}>{d.split('-').reverse().join('/')}</option>)}</select></label>
          <ThoiTiet khung canhBao="Trời mưa gió, lịch có thể thay đổi." />
        </div>

        {!chuyen.length&&<p>Chưa có dữ liệu lịch bay cho ngày đã chọn.</p>}
        <p>Giờ Việt Nam · Đồng hồ mô phỏng 09:00, ngày {ngay}. Số chuyến không quyết định mức ồn.</p>
        {tiep && (
          <section className={l["lich__tiep"]} aria-live="polite">
            <div>
              <h2>Chuyến sắp bay qua {tram.ten} (lịch mô phỏng)</h2>
              <p className={s.trang__cau}>{dinhDangGio(tiep.phut)}, {conBaoLau(cho)}</p>
              <p>{tiep.hang}, chuyến {tiep.ma}, {CHIEU[tiep.chieu].toLowerCase()}</p>
            </div>
          </section>
        )}

        <div className={s["trang__hai-cot"]} data-hien="hai-ben">
          <section className={`${l.lich__goi} ${l["lich__goi--it"]}`}>
            <h2>{truong ? "Nên xếp giờ kiểm tra" : "Nên ngủ trưa, học bài"}</h2>
            <p>Giờ yên hơn theo LAeq của khu vực:</p>
            <ul>{gioTheoThuTu(it).map((g) => <li key={g.gio}><strong>{g.gio}h đến {g.gio + 1}h</strong> {g.laeq.toFixed(2)} dBA · {g.soChuyen} chuyến</li>)}</ul>
          </section>
          <section className={`${l.lich__goi} ${l["lich__goi--nhieu"]}`}>
            <h2>{truong ? "Nên học thể dục, sinh hoạt" : "Nên đóng cửa cho đỡ ồn"}</h2>
            <p>Giờ ồn hơn theo LAeq của khu vực:</p>
            <ul>{gioTheoThuTu(nhieu).map((g) => <li key={g.gio}><strong>{g.gio}h đến {g.gio + 1}h</strong> {g.laeq.toFixed(2)} dBA · {g.soChuyen} chuyến</li>)}</ul>
          </section>
        </div>

        <section className={s.trang__khung}>
          <h2>Số chuyến theo từng giờ</h2>
          <div className={l.lich__bieu}>
            {[0, 12].map((dau) => (
              <figure key={dau}>
                <svg viewBox={`0 0 372 ${nhieuNhat * 27 + 34}`} role="img"
                  aria-label={dem.slice(dau, dau + 12).map((so, i) => `${dau + i}h ${so} chuyến`).join(", ")}>
                  {dem.slice(dau, dau + 12).map((so, i) => (
                    <g key={i} transform={`translate(${i * 31} 0)`}>
                      {Math.floor(phutNay/60) === dau + i && <rect width={31} height={nhieuNhat * 27 + 34} rx={8} className={l["lich__gio-nay"]} />}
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
          <p>Mỗi hình máy bay là một chuyến. Cột tô vàng là giờ mô phỏng 09:00.</p>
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
          <p>Lịch có thể đổi do gió, thời tiết hoặc trễ chuyến.</p>
        </section>
      </div>
    </>
  );
}
