import type {ThoiTiet,WeatherRow} from '@/types';
import {api} from './backend';
import {AREA_BY_STATION} from './demo-data';
export async function layThoiTiet(stationId='ST-LT-01'):Promise<ThoiTiet> {
  const area=AREA_BY_STATION[stationId];
  if(!area)throw new Error('Chọn khu vực hợp lệ.');
  const value=await api<WeatherRow>('/api/weather?areaId='+encodeURIComponent(area));
  return {nhietDo:value.temperatureC,mua:value.precipitationMm,gio:value.windKmh,huongGio:value.windDirectionDeg,
    luc:new Date(value.observedAt).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'})};
}
export const coMuaGio=(value:ThoiTiet)=>value.mua>0||value.gio>=20;
