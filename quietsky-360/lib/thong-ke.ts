import {getHourlyStatistics,getDailyStatistics,calculateLAeq,getNoiseLevel} from '@quietsky/noise';
import {DEMO_READINGS,DEMO_DATE,DEMO_END} from './demo-data';
import type {KyXem,MucOn,SoDo,ThongKe} from '@/types';
import {gioVietNam} from './thoi-gian';
export const NGUONG_THEO_DOI=65;
export const xepMuc=(db:number):MucOn=>({green:'thap',yellow:'trung-binh',orange:'cao',red:'rat-cao'} as const)[getNoiseLevel(Math.max(0,db)).color];
export const TEN_MUC:Record<MucOn,string>={thap:'Mức thấp','trung-binh':'Mức trung bình',cao:'Mức cao','rat-cao':'Mức rất cao'};
export const TA_MUC:Record<MucOn,{cau:string;nhu:string}>={thap:{cau:'Khá yên',nhu:'Như tiếng nói chuyện nhỏ trong nhà.'},'trung-binh':{cau:'Hơi ồn',nhu:'Như mấy người nói chuyện gần bạn.'},cao:{cau:'Ồn',nhu:'Như đứng cạnh đường đông xe.'},'rat-cao':{cau:'Rất ồn',nhu:'Phải nói to mới nghe được nhau.'}};
export function trungBinhNangLuong(values:number[],durations:number[]=values.map(()=>1)):number {
  const result=calculateLAeq(values.map((value,i)=>({id:String(i),stationId:'aggregate',timestamp:new Date(Date.parse(DEMO_END)-i*86400000).toISOString(),
    laeqDb:value,lmaxDb:value,durationSeconds:durations[i],isRainingOrWindy:false,qualityFlag:'valid' as const,dataSource:'simulated' as const})));
  if(result===null)throw new Error('Chưa có dữ liệu hợp lệ.');
  return result;
}
// 17:00 thành 17h, 12-31 thành 31/12
export function gonNhan(nhan:string):string {
  if(nhan.endsWith(':00'))return Number(nhan.slice(0,2))+'h';
  return nhan.includes('-')?nhan.split('-').reverse().join('/'):nhan;
}
export function laySoDo(stationId:string,period:KyXem,luc:Date,ngay=DEMO_DATE):SoDo[] {
  const end=Date.parse(ngay+'T23:59:59+07:00');
  if(!Number.isFinite(end)||!DEMO_READINGS.some(r=>r.timestamp.startsWith(ngay)))return [];
  const days=period==='tuan'?7:period==='thang'?30:1;
  const start=Date.parse(ngay+'T00:00:00+07:00')-(days-1)*86400000;
  const readings=DEMO_READINGS.filter(r=>r.stationId===stationId&&Date.parse(r.timestamp)>=start&&Date.parse(r.timestamp)<=end);
  const hour=String(gioVietNam(luc).hour).padStart(2,'0');
  if(period==='gio')return readings.filter(r=>r.timestamp.startsWith(ngay+'T'+hour+':')&&r.qualityFlag==='valid'&&!r.isRainingOrWindy)
    .map(r=>({nhan:r.timestamp.slice(11,16),laeq:r.laeqDb,lmax:r.lmaxDb,soLanVuot:r.laeqDb>=NGUONG_THEO_DOI?1:0,durationSeconds:r.durationSeconds}));
  if(period==='ngay')return getHourlyStatistics(readings)
    .filter(r=>r.laeqDb!==null&&r.lmaxDb!==null)
    .map(r=>({nhan:r.hourLabel,laeq:r.laeqDb!,lmax:r.lmaxDb!,soLanVuot:r.exceedanceCount,durationSeconds:r.sampleCount*900}));
  return getDailyStatistics(readings).slice(period==='tuan'?-7:-30).filter(r=>r.laeqDb!==null&&r.lmaxDb!==null)
    .map(r=>({nhan:r.date.slice(5),laeq:r.laeqDb!,lmax:r.lmaxDb!,soLanVuot:r.exceedanceCount,durationSeconds:r.sampleCount*900}));
}
export function tinhThongKe(rows:SoDo[]):ThongKe {
  if(!rows.length)throw new Error('Chưa có dữ liệu hợp lệ.');
  const sorted=[...rows].sort((a,b)=>b.laeq-a.laeq);
  return {laeq:trungBinhNangLuong(rows.map(r=>r.laeq),rows.map(r=>r.durationSeconds??1)),lmax:Math.max(...rows.map(r=>r.lmax)),
    soLanVuot:rows.reduce((sum,r)=>sum+r.soLanVuot,0),onNhat:sorted[0],yenNhat:sorted[sorted.length-1]};
}
export const dinhDangSo=(v:number,digits=1)=>v.toLocaleString('vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
export function mucHienTai(stationId:string,hour:number,ngay=DEMO_DATE):number|null {
  const rows=getHourlyStatistics(DEMO_READINGS.filter(r=>r.stationId===stationId&&r.timestamp.startsWith(ngay)));
  const result=rows[hour]?.laeqDb;
  return result??null;
}
export const mucOnNhatNgay=(stationId:string)=>Math.max(...laySoDo(stationId,'ngay',new Date(DEMO_END)).map(r=>r.laeq));
