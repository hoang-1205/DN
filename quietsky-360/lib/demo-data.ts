import {SIMULATED_STATIONS} from '@quietsky/data/stations';
import {generateSimulatedNoiseReadings} from '@quietsky/data/noise-readings';
import {getStationStatus} from '@quietsky/noise';
export const DEMO_DATE='2026-12-31';
export const DEMO_END='2026-12-31T23:45:00+07:00';
export const AREA_BY_STATION:Record<string,string>={'ST-LT-01':'binh-son','ST-LT-02':'loc-an','ST-LT-03':'long-an','ST-LT-04':'cam-duong'};
export const AREA_NAMES:Record<string,string>={'binh-son':'Bình Sơn','loc-an':'Lộc An','long-an':'Long An','cam-duong':'Cẩm Đường','long-phuoc':'Long Phước'};
export const stationForArea=(area:string)=>Object.keys(AREA_BY_STATION).find(id=>AREA_BY_STATION[id]===area)??'ST-LT-01';
export const DEMO_READINGS=generateSimulatedNoiseReadings(20261231,{referenceEndDate:DEMO_DATE,days:30});
export const DEMO_DATES=[...new Set(DEMO_READINGS.map(r=>r.timestamp.slice(0,10)))].sort();
export function mauTaiThoiDiem(stationId:string,clock:Date) {
  const station=SIMULATED_STATIONS.find(s=>s.id===stationId);
  const sample=DEMO_READINGS.filter(r=>r.stationId===stationId&&Date.parse(r.timestamp)<=clock.getTime()).at(-1)??null;
  const status=station&&sample?getStationStatus({...station,lastUpdatedAt:sample.timestamp},clock.toISOString()):'offline';
  return {sample,status};
}
export function stationRows() {
  return SIMULATED_STATIONS.map(station=>{
    const last=DEMO_READINGS.filter(r=>r.stationId===station.id).at(-1)!;
    return {id:station.id,areaId:AREA_BY_STATION[station.id],name:station.name,
      lat:station.latitude,lon:station.longitude,laeqDba:last.laeqDb,maxDba:last.lmaxDb,
      observedAt:last.timestamp,intervalSeconds:last.durationSeconds,source:'simulation',
      quality:last.qualityFlag==='valid'?'valid':'wind',
      status:getStationStatus(station,new Date().toISOString()),
      method:'Kịch bản Trúc ngày '+DEMO_DATE,locationNote:'Tọa độ mô phỏng, không phải trạm thật'};
  });
}
