import {getHourlyStatistics,getDailyStatistics,calculateLAeq,getNoiseLevel,getVietnamDateTimeParts} from '@quietsky/noise';
import {DEMO_READINGS,DEMO_DATE,DEMO_END} from './demo-data';
import {gioViet} from './gio';
import {coDuLieuNgay} from './ngay';
import type {KyXem,MucOn,SoDo,ThongKe} from '@/types';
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
// Đúng 65 dBA cũng tính là đạt ngưỡng, giống cách đếm trong phần của Trúc
const datNguong=(db:number)=>db>=NGUONG_THEO_DOI;
const luiNgay=(ngay:string,so:number)=>new Date(Date.parse(ngay+'T00:00:00Z')-so*86400000).toISOString().slice(0,10);
// Trả về mảng rỗng khi ngày đó không có mẫu hợp lệ
export function laySoDo(stationId:string,period:KyXem,luc:Date,ngay:string=DEMO_DATE):SoDo[] {
  if(!coDuLieuNgay(ngay))return [];
  const readings=DEMO_READINGS.filter(r=>r.stationId===stationId);
  if(period==='gio'){
    const gio=gioViet(luc);
    return readings.filter(r=>{
      const dt=getVietnamDateTimeParts(r.timestamp);
      return dt!==null&&dt.date===ngay&&dt.hour===gio&&r.qualityFlag==='valid'&&!r.isRainingOrWindy&&Number.isFinite(r.laeqDb)&&r.laeqDb>=0;
    })
      .map(r=>{
        const dt=getVietnamDateTimeParts(r.timestamp)!;
        const nhan=`${String(dt.hour).padStart(2,'0')}:${String(dt.minute).padStart(2,'0')}`;
        return {nhan,laeq:r.laeqDb,lmax:r.lmaxDb,soLanVuot:datNguong(r.laeqDb)?1:0,durationSeconds:r.durationSeconds};
      });
  }
  if(period==='ngay')return getHourlyStatistics(readings,{date:ngay})
    .filter(r=>r.laeqDb!==null&&r.lmaxDb!==null)
    .map(r=>({nhan:r.hourLabel,laeq:r.laeqDb!,lmax:r.lmaxDb!,soLanVuot:r.exceedanceCount,durationSeconds:r.sampleCount*900}));
  const tu=luiNgay(ngay,(period==='tuan'?7:30)-1);
  return getDailyStatistics(readings).filter(r=>r.date>=tu&&r.date<=ngay&&r.laeqDb!==null&&r.lmaxDb!==null)
    .map(r=>({nhan:r.date.slice(5),laeq:r.laeqDb!,lmax:r.lmaxDb!,soLanVuot:r.exceedanceCount,durationSeconds:r.sampleCount*900}));
}
export function tinhThongKe(rows:SoDo[]):ThongKe {
  if(!rows.length)throw new Error('Chưa có dữ liệu hợp lệ.');
  const sorted=[...rows].sort((a,b)=>b.laeq-a.laeq);
  return {laeq:trungBinhNangLuong(rows.map(r=>r.laeq),rows.map(r=>r.durationSeconds??1)),lmax:Math.max(...rows.map(r=>r.lmax)),
    soLanVuot:rows.reduce((sum,r)=>sum+r.soLanVuot,0),onNhat:sorted[0],yenNhat:sorted[sorted.length-1]};
}
export const dinhDangSo=(v:number,digits=1)=>v.toLocaleString('vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
// Làm tròn để dễ đọc. Nếu làm tròn mà nhảy sang mức khác (54,6 thành 55) thì giữ 1 số lẻ
export const gonDb=(db:number)=>xepMuc(Math.round(db))===xepMuc(db)?String(Math.round(db)):dinhDangSo(db);
// LAeq từng giờ của một ngày, giờ nào không có mẫu hợp lệ thì là null
export function laeqTungGio(stationId:string,ngay:string=DEMO_DATE):(number|null)[] {
  return getHourlyStatistics(DEMO_READINGS,{stationId,date:ngay}).map(r=>r.laeqDb);
}
export function mucHienTai(stationId:string,hour:number):number {
  const result=laeqTungGio(stationId)[hour];
  if(result===null||result===undefined)throw new Error('Chưa có dữ liệu hợp lệ.');
  return result;
}
export function mucOnNhatNgay(stationId:string,ngay:string=DEMO_DATE):number|null {
  const rows=laySoDo(stationId,'ngay',new Date(DEMO_END),ngay);
  return rows.length?Math.max(...rows.map(r=>r.laeq)):null;
}
// Mức ồn ngoài nhà cho trang Giải pháp: ưu tiên số tự nhập, nếu không thì lấy giờ ồn nhất theo trạm và ngày đã chọn
export function mucOnNgoaiGiaiPhap(stationId:string,ngay:string,tuNhap:string|null):number|null {
  if(tuNhap!==null){
    if(tuNhap.trim()==='')return null;
    const v=Number(tuNhap);
    return Number.isFinite(v)?v:null;
  }
  const muc=mucOnNhatNgay(stationId,ngay);
  return muc===null?null:Math.round(muc);
}
