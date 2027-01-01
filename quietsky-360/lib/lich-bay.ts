import {SIMULATED_FLIGHT_SCHEDULES} from '@quietsky/data/flight-schedules';
import {getVietnamDateTimeParts} from '@quietsky/noise';
import type {ChuyenBay} from '@/types';
export const LICH_BAY:ChuyenBay[]=SIMULATED_FLIGHT_SCHEDULES.map(f=>{
  const time=getVietnamDateTimeParts(f.scheduledTime);
  if(!time)throw new Error('Lịch mô phỏng có thời gian không hợp lệ.');
  return {ma:f.flightCode,hang:f.airline,phut:time.hour*60+Number(f.scheduledTime.slice(14,16)),
    chieu:f.operationType==='departure'?'cat-canh':'ha-canh',tramIds:f.affectedAreaIds};
});
export const chuyenQuaKhu=(id:string)=>LICH_BAY.filter(f=>f.tramIds.includes(id));
export function demTheoGio(id:string):number[] {
  const result=Array.from({length:24},()=>0);
  for(const flight of chuyenQuaKhu(id))result[Math.floor(flight.phut/60)]++;
  return result;
}
export const dinhDangGio=(minutes:number)=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
