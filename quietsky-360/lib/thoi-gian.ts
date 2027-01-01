import {getVietnamDateTimeParts} from '@quietsky/noise';
export function gioVietNam(value:Date|string) {
  const parts=getVietnamDateTimeParts(typeof value==='string'?value:value.toISOString());
  if(!parts)throw new Error('Thời điểm không hợp lệ.');
  return parts;
}
export function phutVietNam(value:Date):number {
  return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',minute:'2-digit'}).format(value));
}
export function dongHoMoPhong(ngay:string,phut:number):Date {
  return new Date(`${ngay}T${String(Math.floor(phut/60)).padStart(2,'0')}:${String(phut%60).padStart(2,'0')}:00+07:00`);
}
export const hienThoiDiem=(value:string)=>new Date(value).toLocaleString('vi-VN',{
  timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'
})+' (giờ Việt Nam)';
