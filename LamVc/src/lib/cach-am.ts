import {PHUONG_AN,TEN_BO_PHAN} from '@/data/vat-lieu';
import {simulateHome as coreSimulate} from '@quietsky/acoustics';
import {optimizeBudget as coreBudget} from '@quietsky/budget';
import {verifyImprovement} from '@quietsky/verification';
import {createQuietSkyEngine} from '@backend/lib/quietsky-adapter';
import type {TwinResult,BudgetResult} from '@backend/shared/contracts';
import type {CapMucOn,HoSoNha,KetQuaNganSach,KetQuaNha,KetQuaSoSanh,Nguon,BoPhan,PhuongAn,ToHop} from '@/types';
import {toStoredHome} from './model';
const engine=createQuietSkyEngine({simulateHome:coreSimulate,optimizeBudget:coreBudget,verifyImprovement});
function viewTwin(result:TwinResult):KetQuaNha {
  const dongGop=result.contributions.map(c=>({boPhan:c.componentId as BoPhan,tyLe:c.share})).sort((a,b)=>b.tyLe-a.tyLe);
  return {rTongHop:result.reductionDb,mucTrongNha:result.estimatedIndoorDb,dongGop,yeuNhat:dongGop[0].boPhan};
}
export const simulateHome=(home:HoSoNha):KetQuaNha=>viewTwin(engine.simulateHome(toStoredHome(home)));
export function tinhGia(option:PhuongAn,home:HoSoNha):number {
  return option.gia*(option.theoM2?(home.phan.find(p=>p.boPhan===option.boPhan)?.dienTich??0):1);
}
export function suaNha(home:HoSoNha,options:PhuongAn[]):HoSoNha {
  return {...home,phan:home.phan.map(p=>{
    const option=options.find(o=>o.boPhan===p.boPhan);
    return option?{...p,r:Math.max(p.r,option.rMoi)}:{...p};
  })};
}
// Lời giải thích ngắn cho người dân, số liệu và cảnh báo đã có sẵn trên trang
function taGon(home:HoSoNha,result:BudgetResult,chon:PhuongAn[],coThe:PhuongAn[]):string {
  const yeu=viewTwin(result.before).yeuNhat;
  const suaChoYeu=coThe.find(o=>o.boPhan===yeu);
  if(!chon.length){
    const conSuaDuoc=coThe.some(o=>home.phan.some(p=>p.boPhan===o.boPhan&&p.r<o.rMoi));
    return conSuaDuoc?'Số tiền này chưa đủ để sửa. Hãy thử các cách không tốn tiền bên dưới.':'Các bộ phận đã cản âm tốt, chưa cần sửa thêm.';
  }
  if(suaChoYeu&&!chon.includes(suaChoYeu))return `Chỗ lọt ồn nhiều nhất là ${TEN_BO_PHAN[yeu].toLowerCase()}, nhưng sửa chỗ đó cần khoảng ${Math.round(tinhGia(suaChoYeu,home)).toLocaleString('vi-VN')}đ. Với số tiền này, bạn làm trước:`;
  return 'Với số tiền này, bạn nên làm theo thứ tự:';
}
export function optimizeBudget(home:HoSoNha,budget:number,options:PhuongAn[]=PHUONG_AN):KetQuaNganSach {
  const available=options.filter(o=>home.phan.some(p=>p.boPhan===o.boPhan));
  const result=engine.optimizeBudget(toStoredHome(home),budget,available.map(o=>({
    id:o.id,componentId:o.boPhan,label:o.ten,costVnd:tinhGia(o,home),reductionDb:o.rMoi,
    assumption:'Giá và chỉ số cản âm giả định của danh mục giao diện, chưa phải báo giá/đo kiểm.'
  })));
  const view=(r:BudgetResult):ToHop=>({
    phuongAn:r.selectedOptionIds.map(id=>available.find(o=>o.id===id)!),
    chiPhi:r.costVnd,tienDu:r.remainingVnd,tangR:r.improvementDb,sau:viewTwin(r.after)
  });
  const cheaper=result.alternatives?.find(r=>r.costVnd<result.costVnd&&r.costVnd>0);
  return {totNhat:view(result),reHon:cheaper?view(cheaper):null,giaiThich:taGon(home,result,view(result).phuongAn,available)};
}
export function compareVerification(before:CapMucOn,after:CapMucOn,expected:number,source:Nguon):KetQuaSoSanh {
  if(source==='thiet-bi')throw new Error('Chưa hỗ trợ nhập dữ liệu thiết bị.');
  const provenance=source==='nhap-tay'?'manual':'simulation';
  const value=engine.compareVerification({outdoorDb:before.ngoai,indoorDb:before.trong,source:provenance},
    {outdoorDb:after.ngoai,indoorDb:after.trong,source:provenance},expected);
  return {dTruoc:value.beforeDifferenceDb,dSau:value.afterDifferenceDb,caiThien:value.improvementDb,doLech:value.deviationDb,nguon:source};
}
