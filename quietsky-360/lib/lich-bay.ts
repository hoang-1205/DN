import {generateSimulatedFlightSchedules} from '@quietsky/data/flight-schedules';
import {getHourlyStatistics} from '@quietsky/noise';
import {DEMO_DATE,DEMO_DATES,DEMO_READINGS} from './demo-data';
import {gioVietNam,phutVietNam} from './thoi-gian';
import type {ChuyenBay,GioTheoMucOn} from '@/types';
const cache=new Map<string,ChuyenBay[]>();
export function lichNgay(ngay=DEMO_DATE):ChuyenBay[] {
  if(!DEMO_DATES.includes(ngay))return [];
  let flights=cache.get(ngay);
  if(!flights){
    flights=generateSimulatedFlightSchedules(ngay).map(f=>({ma:f.flightCode,hang:f.airline,
      phut:gioVietNam(f.scheduledTime).hour*60+phutVietNam(new Date(f.scheduledTime)),
      chieu:f.operationType==='departure'?'cat-canh':'ha-canh',tramIds:f.affectedAreaIds}));
    cache.set(ngay,flights);
  }
  return flights;
}
export const LICH_BAY=lichNgay();
export const chuyenQuaKhu=(id:string,ngay=DEMO_DATE)=>lichNgay(ngay).filter(f=>f.tramIds.includes(id));
export function demTheoGio(id:string,ngay=DEMO_DATE):number[] {
  const result=Array.from({length:24},()=>0);
  for(const flight of chuyenQuaKhu(id,ngay))result[Math.floor(flight.phut/60)]++;
  return result;
}
export function xepGioTheoLAeq(id:string,ngay=DEMO_DATE):GioTheoMucOn[] {
  const counts=demTheoGio(id,ngay);
  return getHourlyStatistics(DEMO_READINGS.filter(r=>r.stationId===id&&r.timestamp.startsWith(ngay)))
    .filter(r=>r.laeqDb!==null).map(r=>({gio:r.hour,laeq:r.laeqDb!,soChuyen:counts[r.hour]}))
    .sort((a,b)=>a.laeq-b.laeq||a.gio-b.gio);
}
export const dinhDangGio=(minutes:number)=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
