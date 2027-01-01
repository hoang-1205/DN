"use client";

import { useState } from "react";
import { timTram } from "@/data/tram";
import { useKhuVuc } from "@/lib/khu-vuc";
import { dinhDangSo, gonNhan, laySoDo, mucHienTai, NGUONG_THEO_DOI, TA_MUC, tinhThongKe, xepMuc } from "@/lib/thong-ke";
import { useBayGio } from "@/lib/use-gio";
import type { KyXem } from "@/types";
import BieuDoCot from "./BieuDoCot";
import BieuDoDuong from "./BieuDoDuong";
import ChonTram from "./ChonTram";
import ChuThich from "./ChuThich";
import f from "./Form.module.scss";
import DauTrang from "./DauTrang";
import QuietBox from "./QuietBox";
import ThuocDo from "./ThuocDo";
import s from "./Trang.module.scss";

const KY: Record<KyXem, string> = { gio: "Trong giờ này", ngay: "Trong 24 giờ", tuan: "Trong 7 ngày", thang: "Trong 30 ngày" };

const NUT_KY: Record<KyXem, string> = { gio: "60 phút", ngay: "24 giờ", tuan: "7 ngày", thang: "30 ngày" };

function GioNay({ tramId, luc }: { tramId: string; luc: Date }) {
  const gio = luc.getHours();
  const db = mucHienTai(tramId, gio);
  const muc = xepMuc(db);
  return (
    <section className={s.trang__khung}>
      <h2>Lúc {gio}h</h2>
      <p className={s["trang__so-lon"]}>{db.toFixed(0)} <small>dBA, {TA_MUC[muc].cau.toLowerCase()}</small></p>
      <ThuocDo db={db} />
      <p>{TA_MUC[muc].nhu}</p>
      <BieuDoDuong ten={`Từ ${gio}h đến ${gio + 1}h, 15 phút đo một lần`} duLieu={laySoDo(tramId, "gio", luc).map((d) => d.laeq)} nguong={NGUONG_THEO_DOI} />
      <p>
        {db > NGUONG_THEO_DOI ? "Đang vượt" : "Đang dưới"} mức theo dõi {NGUONG_THEO_DOI} dBA do nhóm đặt.
      </p>
    </section>
  );
}

const KHOANG: Record<KyXem, string> = { gio: "Lúc", ngay: "Khoảng", tuan: "Ngày", thang: "Ngày" };

export default function TrangTheoDoi() {
  const [tramId, setTramId] = useKhuVuc();
  const [ky, setKy] = useState<KyXem>("ngay");
  const bayGio = useBayGio();
  const tram = timTram(tramId);

  const noiDung = () => {
    if (!bayGio) return <p>Đang tải số liệu...</p>;
    const ds = laySoDo(tramId, ky, bayGio);
    const tk = tinhThongKe(ds);
    const lech =
      tinhThongKe(laySoDo(tramId, "ngay", bayGio)).laeq - tinhThongKe(laySoDo(tramId, "tuan", bayGio)).laeq;
    const soSanh = Math.abs(lech) < 1 ? "Gần như mọi ngày" : lech > 0 ? "Ồn hơn mọi ngày" : "Yên hơn mọi ngày";
    return (
      <>
        <div className={s["trang__hai-cot"]} data-hien="hai-ben">
          {tram.trangThai === "hoat-dong" ? (
            <GioNay tramId={tramId} luc={bayGio} />
          ) : (
            <section className={s.trang__khung}>
              <h2>Ngay lúc này</h2>
              <p className={s.trang__cau}>Mất kết nối</p>
              <p>Trạm này quá 5 phút chưa gửi số đo. Các số trên trang là số đã lưu.</p>
            </section>
          )}
          <section className={s.trang__khung}>
            <h2>{KY[ky]} ở {tram.ten}</h2>
            <ul className={s.trang__ds}>
              <li>Ồn nhất<br /><strong className={s.trang__cau}>{KHOANG[ky]} {gonNhan(tk.onNhat.nhan)}</strong><br />trung bình {tk.onNhat.laeq.toFixed(0)} dBA</li>
              <li>Yên nhất<br /><strong className={s.trang__cau}>{KHOANG[ky]} {gonNhan(tk.yenNhat.nhan)}</strong><br />trung bình {tk.yenNhat.laeq.toFixed(0)} dBA</li>
              <li>24 giờ so với cả tuần<br /><strong className={s.trang__cau}>{soSanh}</strong><br />chênh {dinhDangSo(Math.abs(lech))} dB</li>
            </ul>
          </section>
        </div>
        <div className={s.trang__luoi} data-hien>
          <div className={s["trang__o-so"]}><p>Mức trung bình</p><strong>{dinhDangSo(tk.laeq)} dBA</strong><p>còn gọi là LAeq</p></div>
          <div className={s["trang__o-so"]}><p>Mức cao nhất</p><strong>{dinhDangSo(tk.lmax)} dBA</strong><p>{TA_MUC[xepMuc(tk.lmax)].cau.toLowerCase()}</p></div>
          <div className={s["trang__o-so"]}><p>Số lần quá ồn</p><strong>{tk.soLanVuot} lần</strong><p>mỗi lần đo 15 phút, vượt {NGUONG_THEO_DOI} dBA</p></div>
        </div>
        <section className={s.trang__khung}>
          <BieuDoCot
            ten={`Mức ồn ${KY[ky].toLowerCase()} (dBA)`}
            duLieu={ds.map((d) => ({ nhan: gonNhan(d.nhan), giaTri: d.laeq, muc: xepMuc(d.laeq) }))}
            donVi="dBA"
            tu={30}
            nguong={NGUONG_THEO_DOI}
            soLe={1}
          />
          <ChuThich />
          <p>Cột càng cao là càng ồn. Đường gạch là mức theo dõi {NGUONG_THEO_DOI} dBA do nhóm đặt, không phải quy chuẩn. Trục bắt đầu từ 30 dBA.</p>
        </section>
      </>
    );
  };

  return (
    <>
      <DauTrang anh="quoc-lo" ten="Giờ nào ồn, giờ nào yên?" moTa="Chọn khu của bạn để biết lúc nào nên cho trẻ học bài, lúc nào nên nghỉ." />
      <div className={s.trang} data-hien>
        <div className={s.trang__loc}>
          <ChonTram giaTri={tramId} doi={setTramId} />
          <fieldset className={f.form__chia}>
            <legend>Muốn xem trong</legend>
            <div>
              {(Object.keys(NUT_KY) as KyXem[]).map((k) => (
                <label key={k}>
                  <input type="radio" name="ky" checked={ky === k} onChange={() => setKy(k)} />
                  {NUT_KY[k]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        {noiDung()}
        <QuietBox />
      </div>
    </>
  );
}
