import type {ThoiTiet,WeatherRow} from '@/types';
import {hienThoiDiem} from './thoi-gian';
import {api} from './backend';
import {AREA_BY_STATION} from './demo-data';
export async function layThoiTiet(stationId='ST-LT-01'):Promise<ThoiTiet> {
  const area=AREA_BY_STATION[stationId];
  if(!area)throw new Error('Chọn khu vực hợp lệ.');
  const value=await api<WeatherRow>('/api/weather?areaId='+encodeURIComponent(area));
  if(![value.temperatureC,value.precipitationMm,value.windKmh,value.windDirectionDeg].every(Number.isFinite)||!Number.isFinite(Date.parse(value.observedAt))||!Number.isFinite(Date.parse(value.fetchedAt)))throw new Error('Thời tiết thiếu dữ liệu hợp lệ.');
  return {capNhat:hienThoiDiem(value.fetchedAt),nhietDo:value.temperatureC,mua:value.precipitationMm,gio:value.windKmh,huongGio:value.windDirectionDeg,
    luc:hienThoiDiem(value.observedAt)};
}
export const coMuaGio=(value:ThoiTiet)=>value.mua>0||value.gio>=20;
