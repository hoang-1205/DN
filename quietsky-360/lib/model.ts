import {VAT_LIEU,TEN_BO_PHAN} from '@/data/vat-lieu';
import type {BoPhan,HoSoNha} from '@/types';
import type {HomeInput,ComponentInput} from '@backend/shared/contracts';
export const COMPONENT_KIND:Record<BoPhan,ComponentInput['kind']>={tuong:'wall',mai:'roof','cua-so':'window',khe:'gap'};
export function toStoredHome(home:HoSoNha):HomeInput {
  if(home.nguon==='thiet-bi')throw new Error('Chưa hỗ trợ nhập dữ liệu thiết bị.');
  return {kind:home.loai==='truong-hoc'?'school':'home',source:home.nguon==='nhap-tay'?'manual':'simulation',
    outdoorDb:home.mucOnNgoai,hasMetalRoof:home.phan.some(p=>p.vatLieuId==='ton'),
    roomPurpose:home.loai==='truong-hoc'?'classroom':'general',
    components:home.phan.map(p=>({id:p.boPhan,kind:COMPONENT_KIND[p.boPhan],material:VAT_LIEU.find(v=>v.id===p.vatLieuId)?.ten??TEN_BO_PHAN[p.boPhan],
      materialId:p.vatLieuId,label:TEN_BO_PHAN[p.boPhan],areaM2:p.dienTich,reductionDb:p.r}))};
}
export function fromStoredHome(home:HomeInput):HoSoNha {
  return {loai:home.kind==='school'?'truong-hoc':'nha-o',nguon:home.source==='manual'?'nhap-tay':'mo-phong',
    mucOnNgoai:home.outdoorDb,phan:home.components.map(c=>{
      const kind=(Object.keys(COMPONENT_KIND) as BoPhan[]).find(k=>COMPONENT_KIND[k]===c.kind);
      if(!kind)throw new Error('Hồ sơ có cấu kiện chưa được giao diện hỗ trợ.');
      return {boPhan:kind,vatLieuId:c.materialId??'',dienTich:c.areaM2,r:c.reductionDb};
    })};
}
