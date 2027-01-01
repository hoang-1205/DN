"use client";

import { useEffect, useState } from "react";
import { timTram } from "@/data/tram";
import { useKhuVuc } from "@/lib/khu-vuc";
import { dinhDangSo, gonNhan, laySoDo, NGUONG_THEO_DOI, TA_MUC, tinhThongKe, xepMuc } from "@/lib/thong-ke";
import {useNgayMoPhong} from '@/lib/use-ngay';
import {dongHoMoPhong,hienThoiDiem} from '@/lib/thoi-gian';
import {mauTaiThoiDiem} from '@/lib/demo-data';
import type { KyXem } from "@/types";
import BieuDoCot from "./BieuDoCot";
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
  const {sample,status}=mauTaiThoiDiem(tramId,luc);
  const valid=sample?.qualityFlag==='valid'&&!sample.isRainingOrWindy;
  return <section className={s.trang__khung}>
    <h2>Phát lại dữ liệu mô phỏng</h2>
    <p>Đồng hồ mô phỏng: {hienThoiDiem(luc.toISOString())}</p>
    <p role="status">{status==='offline'?'Mất kết nối — quá 5 phút chưa có mẫu mới':'Đang nhận mẫu mô phỏng'}</p>
    {sample&&valid?<>
      <p className={s['trang__so-lon']}>{sample.laeqDb.toFixed(1)} <small>dBA{status==='offline'?' · Số cũ':''}</small></p>
      <p>Mẫu lúc {hienThoiDiem(sample.timestamp)}; chu kỳ {sample.durationSeconds/60} phút.</p>
      <ThuocDo db={sample.laeqDb}/>
      <p>{sample.laeqDb>=NGUONG_THEO_DOI?'Đạt hoặc vượt':'Dưới'} mức theo dõi {NGUONG_THEO_DOI} dBA.</p>
    </>:<p>Chưa có dữ liệu hợp lệ tại thời điểm này.</p>}
  </section>;
}
export default function TrangTheoDoi(){
  const [tramId,setTramId]=useKhuVuc();
  const [ky,setKy]=useState<KyXem>('ngay');
  const [ngay,setNgay]=useNgayMoPhong();
  const [phut,setPhut]=useState(540);
  const [phat,setPhat]=useState(false);
  useEffect(()=>{if(!phat)return;const timer=setInterval(()=>setPhut(v=>(v+1)%1440),1000);return ()=>clearInterval(timer);},[phat]);
  const luc=dongHoMoPhong(ngay,phut);
  const ds=laySoDo(tramId,ky,luc,ngay);
  const tk=ds.length?tinhThongKe(ds):null;
  const tram=timTram(tramId);
  const trongNgay=laySoDo(tramId,'ngay',luc,ngay),trongTuan=laySoDo(tramId,'tuan',luc,ngay);
  const lech=trongNgay.length&&trongTuan.length?tinhThongKe(trongNgay).laeq-tinhThongKe(trongTuan).laeq:null;
  return <>
    <DauTrang anh="quoc-lo" ten="Giờ nào ồn, giờ nào yên?" moTa="Chọn khu vực, ngày và giờ Việt Nam để xem dữ liệu mô phỏng."/>
    <div className={s.trang} data-hien>
      <div className={s.trang__loc}>
        <ChonTram giaTri={tramId} doi={setTramId}/>
        <label className={f.form__o}>Ngày mô phỏng<input className={f.form__nhap} type="date" value={ngay} onChange={e=>{if(e.target.value)setNgay(e.target.value);}}/></label>
        <label className={f.form__o}>Giờ mô phỏng (Việt Nam)<input className={f.form__nhap} type="time" value={String(Math.floor(phut/60)).padStart(2,'0')+':'+String(phut%60).padStart(2,'0')} onChange={e=>{if(e.target.value){const [h,m]=e.target.value.split(':').map(Number);setPhut(h*60+m);setPhat(false);}}}/></label>
        <button className={f['form__nut-phu']} type="button" aria-pressed={phat} onClick={()=>setPhat(!phat)}>{phat?'Tạm dừng':'Phát lại dữ liệu mô phỏng'}</button>
        <fieldset className={f.form__chia}><legend>Muốn xem trong</legend><div>
          {(Object.keys(NUT_KY) as KyXem[]).map(k=><label key={k}><input type="radio" name="ky" checked={ky===k} onChange={()=>setKy(k)}/>{NUT_KY[k]}</label>)}
        </div></fieldset>
      </div>
      <p>Dữ liệu mô phỏng từ 02/12/2026 đến 31/12/2026. Khi phát lại, mỗi giây tương ứng một phút mô phỏng; mẫu được tạo mỗi 15 phút.</p>
      {!tk?<p role="status">Chưa có dữ liệu hợp lệ cho khu vực, ngày và khoảng giờ đã chọn.</p>:<>
        <div className={s['trang__hai-cot']}>
          <GioNay tramId={tramId} luc={luc}/>
          <section className={s.trang__khung}><h2>{KY[ky]} ở {tram.ten}</h2>
            <ul className={s.trang__ds}>
              <li>Ồn nhất: <strong>{gonNhan(tk.onNhat.nhan)}</strong> · {dinhDangSo(tk.onNhat.laeq)} dBA</li>
              <li>Yên nhất: <strong>{gonNhan(tk.yenNhat.nhan)}</strong> · {dinhDangSo(tk.yenNhat.laeq)} dBA</li>
            {lech!==null&&<li>24 giờ so với cả tuần: <strong>{Math.abs(lech)<1?'Gần như mọi ngày':lech>0?'Ồn hơn mọi ngày':'Yên hơn mọi ngày'}</strong>, chênh {dinhDangSo(Math.abs(lech))} dB.</li>}
            </ul>
          </section>
        </div>
        <div className={s.trang__luoi}>
          <div className={s['trang__o-so']}><p>Mức trung bình LAeq</p><strong>{dinhDangSo(tk.laeq)} dBA</strong></div>
          <div className={s['trang__o-so']}><p>Mức cao nhất</p><strong>{dinhDangSo(tk.lmax)} dBA</strong><p>{TA_MUC[xepMuc(tk.lmax)].cau}</p></div>
          <div className={s['trang__o-so']}><p>Số mẫu đạt ngưỡng</p><strong>{tk.soLanVuot} lần</strong><p>Mẫu 15 phút, từ {NGUONG_THEO_DOI} dBA trở lên.</p></div>
        </div>
        <section className={s.trang__khung}>
          <BieuDoCot ten={'Mức ồn '+KY[ky].toLowerCase()+' (dBA)'} duLieu={ds.map(d=>({nhan:gonNhan(d.nhan),giaTri:d.laeq,muc:xepMuc(d.laeq)}))} donVi="dBA" tu={30} nguong={NGUONG_THEO_DOI} soLe={1}/>
          <ChuThich/><p>Chỉ dùng mẫu hợp lệ, không bị mưa gió. Đường gạch là ngưỡng theo dõi do nhóm đặt, không phải quy chuẩn.</p>
        </section>
      </>}
      <QuietBox/>
    </div>
  </>;
}
