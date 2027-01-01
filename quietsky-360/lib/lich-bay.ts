import {generateSimulatedFlightSchedules} from '@quietsky/data/flight-schedules';
import {getVietnamDateTimeParts} from '@quietsky/noise';
import type {ChuyenBay} from '@/types';
import {DEMO_DATE} from './demo-data';
import {coDuLieuNgay} from './ngay';
import {laeqTungGio} from './thong-ke';
// Lịch giả lập của một ngày. Ngày nào cũng dùng chung một mẫu lịch.
export const lichNgay=(ngay:string):ChuyenBay[]=>!coDuLieuNgay(ngay)?[]:generateSimulatedFlightSchedules(ngay).map(f=>{
  const time=getVietnamDateTimeParts(f.scheduledTime);
  if(!time)throw new Error('Lịch mô phỏng có thời gian không hợp lệ.');
  return {ma:f.flightCode,hang:f.airline,phut:time.hour*60+Number(f.scheduledTime.slice(14,16)),
    chieu:f.operationType==='departure'?'cat-canh':'ha-canh',tramIds:f.affectedAreaIds};
});
export const LICH_BAY:ChuyenBay[]=lichNgay(DEMO_DATE);
export const chuyenQuaKhu=(id:string,ngay:string=DEMO_DATE)=>lichNgay(ngay).filter(f=>f.tramIds.includes(id));
export function demTheoGio(id:string,ngay:string=DEMO_DATE):number[] {
  const result=Array.from({length:24},()=>0);
  for(const flight of chuyenQuaKhu(id,ngay))result[Math.floor(flight.phut/60)]++;
  return result;
}
export interface GioOn {gio:number;laeq:number;soChuyen:number}
// Xếp giờ yên tới giờ ồn theo LAeq. Số chuyến chỉ để xem thêm, không dùng để xếp.
export function xepGioTheoLaeq(id:string,ngay:string,tu=0,den=24):GioOn[] {
  const dem=demTheoGio(id,ngay);
  return laeqTungGio(id,ngay).flatMap((laeq,gio)=>laeq===null||gio<tu||gio>=den?[]:[{gio,laeq,soChuyen:dem[gio]}])
    .sort((a,b)=>a.laeq-b.laeq);
}
export const dinhDangGio=(minutes:number)=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
