import {requireArea,ApiError} from './validation.mjs';
const cache=new Map();
export function weatherWarnings(precipitationMm,windKmh){return [...(precipitationMm>0?['Có mưa: dữ liệu âm thanh cần kiểm tra riêng.']:[]),...(windKmh>=20?['Gió từ 20 km/h: ngưỡng cảnh báo nội bộ, không phải quy chuẩn.']:[])];}
export async function getWeather(areaId,{fetcher=fetch,now=Date.now(),useCache=true}={}){
  const area=requireArea(areaId),cached=cache.get(areaId);if(useCache&&cached&&now-cached.savedAt<600000)return cached.value;
  const url=new URL('https://api.open-meteo.com/v1/forecast');url.search=new URLSearchParams({latitude:String(area.lat),longitude:String(area.lon),current:'temperature_2m,precipitation,wind_speed_10m,wind_direction_10m',timezone:'Asia/Ho_Chi_Minh',wind_speed_unit:'kmh',timeformat:'unixtime'}).toString();
  try{
    const res=await fetcher(url,{signal:AbortSignal.timeout(6000)});if(!res.ok)throw new Error();const raw=await res.json(),c=raw.current;
    if(!c||!['time','temperature_2m','precipitation','wind_speed_10m','wind_direction_10m'].every(k=>typeof c[k]==='number'&&Number.isFinite(c[k])))throw new Error();
    if(c.precipitation<0||c.wind_speed_10m<0||Math.abs(now-c.time*1000)>7200000)throw new Error();
    const value={areaId,source:'open-meteo',sourceUrl:'https://open-meteo.com/',dataKind:'weather-model',observedAt:new Date(c.time*1000).toISOString(),fetchedAt:new Date(now).toISOString(),temperatureC:c.temperature_2m,precipitationMm:c.precipitation,windKmh:c.wind_speed_10m,windDirectionDeg:c.wind_direction_10m,warnings:weatherWarnings(c.precipitation,c.wind_speed_10m),note:'Dữ liệu mô hình thời tiết; không phải phép đo tại trạm âm thanh.'};
    if(useCache)cache.set(areaId,{savedAt:now,value});return value;
  }catch{throw new ApiError(503,'WEATHER_UNAVAILABLE','Chưa lấy được thời tiết. Không thay thế bằng dữ liệu giả.');}
}
