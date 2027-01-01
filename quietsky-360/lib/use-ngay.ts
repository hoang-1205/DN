import {taoKho,useKho} from './kho';
import {DEMO_DATE} from './demo-data';
const khoNgay=taoKho('qs-ngay-mo-phong',DEMO_DATE);
export const useNgayMoPhong=():[string,(value:string)=>void]=>[useKho(khoNgay),khoNgay.dat];
