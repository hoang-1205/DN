"use client";

import Link from "next/link";
import { useState } from "react";
import Anh from "@/components/Anh";
import BanDo from "@/components/BanDo";
import CaiDat from "@/components/CaiDat";
import ChuThich from "@/components/ChuThich";
import ThoiTiet from "@/components/ThoiTiet";
import ThuocDo from "@/components/ThuocDo";
import type { TenAnh } from "@/data/anh";
import { DS_TRAM, timTram } from "@/data/tram";
import { useKhuVuc } from "@/lib/khu-vuc";
import { demTheoGio } from "@/lib/lich-bay";
import { mucHienTai, TA_MUC, TEN_MUC, xepMuc } from "@/lib/thong-ke";
import { useBayGio } from "@/lib/use-gio";
import {gioVietNam} from '@/lib/thoi-gian';
import {useNgayMoPhong} from '@/lib/use-ngay';
import s from "./page.module.scss";

const boDau = (chu: string) =>
  chu.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

const VIEC: { href: string; ten: string; moTa: string; anh: TenAnh }[] = [
  { href: "/theo-doi", ten: "Xem giờ nào ồn, giờ nào yên", moTa: "Số đo trong ngày, tuần và tháng.", anh: "quoc-lo" },
  { href: "/lich-bay", ten: "Xem mấy giờ có máy bay", moTa: "Chuyến sắp bay qua khu của bạn.", anh: "tan-son-nhat" },
  { href: "/giai-phap", ten: "Tìm cách cho nhà bớt ồn", moTa: "Có 500 nghìn thì nên sửa chỗ nào trước?", anh: "nha-dan" },
  { href: "/phan-anh", ten: "Gửi phản ánh tiếng ồn", moTa: "Không cần ghi tên hay địa chỉ nhà.", anh: "duong-lang" },
];

export default function TrangChu() {
  const bayGio = useBayGio();
  const [chon, setChon] = useKhuVuc();
  const [tim, setTim] = useState("");
  const gio = bayGio?gioVietNam(bayGio).hour:null;
  const [ngay]=useNgayMoPhong();
  const tram = timTram(chon);
  const ketQua = tim.trim() ? DS_TRAM.filter((t) => boDau(t.ten).includes(boDau(tim))) : [];
  const db = gio === null ? null : mucHienTai(chon, gio,ngay);
  const muc = xepMuc(db??0);
  const soChuyen = gio === null ? 0 : demTheoGio(chon,ngay)[gio];

  return (
    <>
      <div className={s["trang-chu__bia"]}>
        <Anh ten="san-bay" dong uuTien />
        <div className={s["trang-chu__bia-chu"]}>
          <h1 className={s["trang-chu__tieu-de"]}>Nhà bạn gần sân bay Long Thành có ồn không?</h1>
          <p>Chọn khu bạn ở để xem mức ồn, giờ có máy bay và cách cho nhà bớt ồn.</p>
        </div>
      </div>

      <div className={s["trang-chu__chinh"]} data-hien="hai-ben">
        <section className={s["trang-chu__khu"]}>
          <div className={s["trang-chu__tim"]}>
            <label htmlFor="chon-khu">Bạn ở khu nào?</label>
            <select id="chon-khu" value={chon} onChange={(e) => setChon(e.target.value)}>
              {DS_TRAM.map((t) => <option key={t.id} value={t.id}>{t.ten}</option>)}
            </select>
            <input type="search" value={tim} onChange={(e) => setTim(e.target.value)} aria-label="Tìm khu vực hoặc trường học"
              placeholder="Hoặc gõ tên khu, tên trường" autoComplete="off" />
            {tim.trim() && (
              <ul className={s["trang-chu__ket-qua"]}>
                {ketQua.map((t) => (
                  <li key={t.id}><button type="button" onClick={() => { setChon(t.id); setTim(""); }}>{t.ten}</button></li>
                ))}
                {ketQua.length === 0 && <li>Chưa có trạm tên này. Hãy bấm khu gần nhà nhất trên bản đồ.</li>}
              </ul>
            )}
          </div>

          <div className={s["trang-chu__ket-luan"]} aria-live="polite">
            <p>Dữ liệu mô phỏng ngày {ngay} · giờ Việt Nam</p>
            <h2>{tram.ten}{gio !== null && ` lúc ${gio}h`}</h2>
            {gio === null ? <p>Đang xem...</p> : db === null ? (
              <>
                <p className={s["trang-chu__cau"]}>Chưa có dữ liệu</p>
                <p>Không có mẫu hợp lệ cho giờ và ngày đang chọn.</p>
              </>
            ) : (
              <>
                <p className={s["trang-chu__cau"]}>{TA_MUC[muc].cau} <small>{db.toFixed(0)} dBA, {TEN_MUC[muc].toLowerCase()}</small></p>
                <ThuocDo db={db} />
                <p>
                  {TA_MUC[muc].nhu} {soChuyen > 0 ? `Giờ này có khoảng ${soChuyen} chuyến bay qua.` : "Giờ này không có chuyến bay nào trong lịch."}
                </p>
              </>
            )}
          </div>
          <ThoiTiet canhBao="Trời đang mưa gió nên số đo chỉ để tham khảo." />
        </section>

        <div className={s["trang-chu__ban-do"]}>
          {gio === null ? <div className={s["trang-chu__cho"]}>Đang mở bản đồ...</div> : <BanDo ngay={ngay} gio={gio} chon={chon} doi={setChon} />}
        </div>
      </div>
      <div className={s["trang-chu__chu-giai"]} data-hien>
        <ChuThich />
        <p>
          Bấm vào một khu trên bản đồ để xem. Màu do nhóm tự chia, không phải quy chuẩn. Số đo đang mô phỏng,{" "}
          <Link href="/theo-doi">máy đo QuietBox</Link> sẽ gắn sau vòng sơ khảo.
        </p>
      </div>

      <section className={s["trang-chu__viec"]} data-hien>
        <h2 className={s["trang-chu__tieu-de-hai"]}>Bạn muốn làm gì tiếp?</h2>
        <div className={s["trang-chu__ds"]} data-hien="hai-ben">
          {VIEC.map((v) => (
            <Link key={v.href} href={v.href} className={s["trang-chu__muc"]}>
              <span className={s["trang-chu__muc-anh"]}><Anh ten={v.anh} /></span>
              <span><strong>{v.ten}</strong>{v.moTa}</span>
            </Link>
          ))}
        </div>
      </section>
      <CaiDat />
    </>
  );
}
