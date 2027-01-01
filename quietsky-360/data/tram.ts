import type {TramDo} from '@/types';
import {SIMULATED_STATIONS} from '@quietsky/data/stations';
// Shared station IDs and coordinates from Truc; never identify Long An as Long Phuoc.
export const SAN_BAY:[number,number]=[10.7758,107.0395];
export const DS_TRAM:TramDo[]=SIMULATED_STATIONS.map(t=>({
  id:t.id,ten:t.areaName,loai:t.areaType==='school'?'truong-hoc':'khu-dan-cu',
  viTri:[t.latitude,t.longitude],trangThai:t.status==='offline'?'mat-ket-noi':'hoat-dong',
  nenNgay:0,nenDem:0,mucMayBay:0
}));
export const timTram=(id:string):TramDo=>DS_TRAM.find(t=>t.id===id)??DS_TRAM[0];
