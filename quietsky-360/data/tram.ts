import type {TramDo} from '@/types';
import {SIMULATED_STATIONS} from '@quietsky/data/stations';
// Tên ngắn để không bị cắt trên bản đồ, tên đầy đủ nằm ở dữ liệu của Trúc
const TEN_NGAN:Record<string,string>={'ST-LT-01':'Bình Sơn','ST-LT-02':'Trường học Lộc An','ST-LT-03':'Long An','ST-LT-04':'Cẩm Đường'};
// Shared station IDs and coordinates from Truc; never identify Long An as Long Phuoc.
export const SAN_BAY:[number,number]=[10.7758,107.0395];
export const DS_TRAM:TramDo[]=SIMULATED_STATIONS.map(t=>({
  id:t.id,ten:TEN_NGAN[t.id]??t.areaName,loai:t.areaType==='school'?'truong-hoc':'khu-dan-cu',
  viTri:[t.latitude,t.longitude],trangThai:t.status==='offline'?'mat-ket-noi':'hoat-dong',
  nenNgay:0,nenDem:0,mucMayBay:0
}));
export const timTram=(id:string):TramDo=>DS_TRAM.find(t=>t.id===id)??DS_TRAM[0];
