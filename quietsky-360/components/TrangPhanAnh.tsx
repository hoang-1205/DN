"use client";

import Link from "next/link";
import { useState } from "react";
import { timTram } from "@/data/tram";
import { useNguoiDung } from "@/lib/auth";
import { useKhuVuc } from "@/lib/khu-vuc";
import { taoKho, useKho } from "@/lib/kho";
import { guiPhanAnh, usePhanAnhCuaToi, useTongHop } from "@/lib/phan-anh";
import { coMuaGio } from "@/lib/thoi-tiet";
import { mucHienTai } from "@/lib/thong-ke";
import { useBayGio, useThoiTiet } from "@/lib/use-gio";
import type { KhoChiu } from "@/types";
import {AREA_NAMES} from '@/lib/demo-data';
import ChonTram from "./ChonTram";
import DauTrang from "./DauTrang";
import f from "./Form.module.scss";
import p from "./TrangPhanAnh.module.scss";
import s from "./Trang.module.scss";

const KHO_CHIU: Record<KhoChiu, { ten: string; vach: number }> = {
  it: { ten: "Hơi khó chịu", vach: 1 },
  vua: { ten: "Khó chịu", vach: 2 },
  nhieu: { ten: "Rất khó chịu", vach: 3 },
};

interface BanNhap {
  khoChiu: KhoChiu;
  gioKhac: string | null;
  noiDung: string;
}
const NHAP_TRONG: BanNhap = { khoChiu: "vua", gioKhac: null, noiDung: "" };
// Giữ lại chữ đang viết khi người dùng qua trang đăng nhập rồi quay lại
const khoNhap = taoKho<BanNhap>("qs-nhap-phan-anh", NHAP_TRONG);

// Giờ địa phương theo dạng ô chọn ngày giờ của trình duyệt cần
const choOChon = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function TrangPhanAnh() {
  const nguoiDung = useNguoiDung();
  const thoiTiet = useThoiTiet();
  const bayGio = useBayGio();
  const {rows:cuaToi,error:loiCuaToi,loading:taiCuaToi} = usePhanAnhCuaToi(nguoiDung?.email);
  const {rows:tongHop,error:loiTongHop,loading:taiTongHop} = useTongHop();
  const [tramId, setTramId] = useKhuVuc();
  const nhap = useKho(khoNhap);
  const { khoChiu, gioKhac, noiDung } = nhap;
  const ghi = (moi: Partial<BanNhap>) => khoNhap.dat({ ...nhap, ...moi });
  const [kemSoDo, setKemSoDo] = useState(true);
  const [thongBao, setThongBao] = useState<{ ok: boolean; chu: string } | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const nhieuNhat = Math.max(1, ...tongHop.map((t) => t.so));

  const gui = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nguoiDung) return;
    const luc = gioKhac === null ? new Date() : new Date(gioKhac);
    if (Number.isNaN(luc.getTime()) || luc.getTime() > Date.now()) {
      setThongBao({ ok: false, chu: "Thời gian chưa đúng. Hãy chọn lúc đã xảy ra." });
      return;
    }
    setDangGui(true);
    const coSoDo = kemSoDo && timTram(tramId).trangThai === "hoat-dong";
    const kq = await guiPhanAnh({
      email: nguoiDung.email,
      tramId,
      luc: luc.toISOString(),
      khoChiu,
      noiDung: noiDung.trim(),
      mucOnTram: coSoDo ? Math.round(mucHienTai(tramId, luc.getHours())) : null,
      coMuaGio: kemSoDo && gioKhac === null && thoiTiet.trangThai === "xong" ? coMuaGio(thoiTiet.duLieu) : null,
    });
    setDangGui(false);
    setThongBao(kq.ok ? { ok: true, chu: "Đã gửi phản ánh, đang chờ duyệt." } : { ok: false, chu: kq.loi });
    if (kq.ok) khoNhap.dat(NHAP_TRONG);
  };

  return (
    <>
      <DauTrang anh="duong-lang" ten="Ồn quá? Hãy nói cho chúng tôi" moTa="Người khác chỉ thấy số phản ánh của từng khu, không thấy tên và nội dung bạn viết." />
      <div className={s.trang} data-hien>
        <div className={s["trang__hai-cot"]} data-hien="hai-ben">
          <section className={`${s.trang__khung} ${p["phan-anh__cot"]}`}>
            <h2>Gửi phản ánh</h2>
            <form className={`${f.form} ${p["phan-anh__form"]}`} onSubmit={gui}>
              <ChonTram giaTri={tramId} doi={setTramId} nhan="Ồn ở khu nào?" />
              <fieldset className={f.form__nhom}>
                <legend>Ồn lúc nào?</legend>
                <label className={f.form__chon}><input type="radio" name="luc" checked={gioKhac === null} onChange={() => ghi({ gioKhac: null })} /> Ngay lúc này</label>
                <label className={f.form__chon}><input type="radio" name="luc" checked={gioKhac !== null} onChange={() => ghi({ gioKhac: choOChon(new Date()) })} /> Lúc khác</label>
              </fieldset>
              {gioKhac !== null && (
                <label className={f.form__o}>
                  Chọn ngày giờ
                  <input className={f.form__nhap} type="datetime-local" required max={bayGio ? choOChon(bayGio) : undefined}
                    value={gioKhac} onChange={(e) => ghi({ gioKhac: e.target.value })} />
                </label>
              )}
              <fieldset className={p["phan-anh__mat"]}>
                <legend>Bạn thấy thế nào?</legend>
                {(Object.keys(KHO_CHIU) as KhoChiu[]).map((k) => (
                  <label key={k}>
                    <input type="radio" name="kho-chiu" checked={khoChiu === k} onChange={() => ghi({ khoChiu: k })} />
                    <svg viewBox="0 0 48 28" aria-hidden="true">
                      {[1, 2, 3].map((v) => (
                        <rect key={v} x={(v - 1) * 17} y={28 - v * 9} width={13} height={v * 9} rx={2}
                          className={v <= KHO_CHIU[k].vach ? p[`phan-anh__vach--${k}`] : p["phan-anh__vach"]} />
                      ))}
                    </svg>
                    {KHO_CHIU[k].ten}
                  </label>
                ))}
              </fieldset>
              <label className={f.form__o}>
                Kể thêm vài dòng
                <textarea className={f.form__nhap} rows={3} minLength={10} maxLength={1000} required value={noiDung}
                  placeholder="Ví dụ: máy bay bay thấp, con tôi giật mình" onChange={(e) => ghi({ noiDung: e.target.value })} />
                <span className={f["form__goi-y"]}>Không cần ghi tên hay địa chỉ nhà.</span>
              </label>
              <label className={f.form__chon}>
                <input type="checkbox" checked={kemSoDo} onChange={(e) => setKemSoDo(e.target.checked)} />
                Gửi kèm số đo của trạm trong khu (số mô phỏng)
              </label>
              {nguoiDung ? (
                <button type="submit" className={f.form__nut} disabled={dangGui}>Gửi phản ánh</button>
              ) : (
                <>
                  <Link href="/dang-nhap?ve=/phan-anh" className={f.form__nut}>Đăng nhập để gửi</Link>
                  <p className={f["form__goi-y"]}>Cần đăng nhập để tránh tin giả. Những gì bạn vừa điền vẫn còn nguyên.</p>
                </>
              )}
              {thongBao && <p role="status" className={thongBao.ok ? f.form__xong : f.form__loi}>{thongBao.chu}</p>}
            </form>
          </section>
          <section className={`${s.trang__khung} ${p["phan-anh__cot"]}`}>
            <h2>Khu nào phản ánh nhiều?</h2>
            {taiTongHop && <p>Đang tải...</p>}
            {loiTongHop && <p role="alert">Chưa tải được số phản ánh. Bạn thử lại sau nhé.</p>}
            {!taiTongHop && !loiTongHop && !tongHop.length && <p>Chưa có khu nào đủ 3 người gửi. Bạn có thể là người đầu tiên.</p>}
            {!taiTongHop && !tongHop.length && (
              <ol className={p["phan-anh__duong-di"]}>
                <li><strong>Bạn gửi phản ánh</strong>Chọn khu, lúc nào ồn và kể vài dòng. Mỗi ngày gửi được 5 lần.</li>
                <li><strong>Nhóm đọc và duyệt</strong>Bỏ tin giả, tin trùng. Bạn xem được tin của mình đã duyệt hay chưa.</li>
                <li><strong>Số phản ánh hiện ở đây</strong>Khi một khu có từ 3 người gửi. Không hiện tên hay nội dung bạn viết.</li>
              </ol>
            )}
            {tongHop.length > 0 && <ul className={p["phan-anh__khu"]}>
              {tongHop.map((t) => (
                <li key={t.tramId}>
                  <span>{t.ten}</span><strong>{t.so}</strong>
                  <svg aria-hidden="true"><rect width={`${(t.so / nhieuNhat) * 100}%`} height="100%" /></svg>
                </li>
              ))}
            </ul>}
            <p>Đây là cảm nhận của người dân, để riêng với số đo của trạm.</p>
          </section>
        </div>
        {nguoiDung && (
          <section className={s.trang__khung}>
            <h2>Phản ánh của tôi</h2>
            {loiCuaToi&&<p role="alert" className={f.form__loi}>{loiCuaToi}</p>}
            {taiCuaToi ? <p>Đang tải…</p> : cuaToi.length === 0 ? <p>{loiCuaToi?'Chưa tải được phản ánh.':'Bạn chưa gửi phản ánh nào.'}</p> : (
              <ul className={s.trang__ds}>
                {cuaToi.map((x) => (
                  <li key={x.id}>
                    <strong>{AREA_NAMES[x.area_id]??x.area_id}</strong>, {new Date(x.occurred_at).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}. {x.annoyance >= 4 ? KHO_CHIU.nhieu.ten : x.annoyance >= 2 ? KHO_CHIU.vua.ten : KHO_CHIU.it.ten}.
                    <br />{x.status==='pending'?'Chờ duyệt':x.status==='approved'?'Đã duyệt':'Không được duyệt'}: {x.content}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </>
  );
}
