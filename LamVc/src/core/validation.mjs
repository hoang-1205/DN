import {areas} from './data.mjs';
export class ApiError extends Error { constructor(status,code,message){super(message);this.status=status;this.code=code;} }
export function requireArea(id){const area=areas.find(a=>a.id===id);if(!area)throw new ApiError(400,'INVALID_AREA','Khu vực không hợp lệ.');return area;}
export function object(value){if(!value||Array.isArray(value)||typeof value!=='object')throw new ApiError(400,'INVALID_INPUT','Dữ liệu phải là một đối tượng.');return value;}
export function number(value,min,max,label){if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw new ApiError(400,'INVALID_INPUT',`${label} phải từ ${min} đến ${max}.`);return value;}
export function text(value,min,max,label){if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)throw new ApiError(400,'INVALID_INPUT',`${label} cần ${min}–${max} ký tự.`);return value.trim();}
export function validateVoice(input,now = new Date()){
  const v=object(input);requireArea(v.areaId);const time=Date.parse(v.occurredAt);
  if(typeof v.occurredAt!=='string'||!/(Z|[+-]\d\d:\d\d)$/.test(v.occurredAt)||!Number.isFinite(time)||time>now.getTime()+60000||time<now.getTime()-30*86400000)throw new ApiError(400,'INVALID_TIME','Chọn thời gian trong 30 ngày gần nhất, có múi giờ.');
  number(v.annoyance,1,5,'Mức khó chịu');if(!Number.isInteger(v.annoyance))throw new ApiError(400,'INVALID_INPUT','Mức khó chịu phải là số nguyên.');
  if(v.attachContext!==undefined&&typeof v.attachContext!=='boolean')throw new ApiError(400,'INVALID_INPUT','Lựa chọn đính kèm không hợp lệ.');
  return {areaId:v.areaId,occurredAt:new Date(time).toISOString(),annoyance:v.annoyance,content:text(v.content,10,1000,'Nội dung'),attachContext:v.attachContext===true};
}
export function validateHome(input){
  const v=object(input);if(!['home','school'].includes(v.kind)||!['simulation','manual'].includes(v.source))throw new ApiError(400,'INVALID_HOME','Loại công trình hoặc nguồn không hợp lệ.');
  number(v.outdoorDb,0,140,'Mức ồn ngoài nhà');
  if(!Array.isArray(v.components)||v.components.length<1||v.components.length>20)throw new ApiError(400,'INVALID_HOME','Cần 1–20 bộ phận.');
  const ids=new Set();const components=v.components.map(c=>{
    object(c);const id=text(c.id,1,40,'Mã bộ phận');
    if(ids.has(id))throw new ApiError(400,'INVALID_HOME','Mã bộ phận bị trùng.');
    ids.add(id);
    if(!['wall','roof','window','door','gap'].includes(c.kind))throw new ApiError(400,'INVALID_HOME','Bộ phận không hợp lệ.');
    const metadata={};
    if(c.label!==undefined)metadata.label=text(c.label,1,100,'Tên bộ phận');
    if(c.materialId!==undefined)metadata.materialId=text(c.materialId,1,100,'Mã vật liệu');
    if(c.colorHex!==undefined){
      if(typeof c.colorHex!=='string'||!/^#[0-9a-f]{6}$/i.test(c.colorHex))throw new ApiError(400,'INVALID_HOME','Màu vật liệu không hợp lệ.');
      metadata.colorHex=c.colorHex;
    }
    return {id,kind:c.kind,material:text(c.material,1,100,'Vật liệu'),areaM2:number(c.areaM2,0.000001,10000,'Diện tích'),reductionDb:number(c.reductionDb,0,100,'Chỉ số cản âm'),...metadata};
  });
  const metadata={};
  if(v.hasMetalRoof!==undefined){
    if(typeof v.hasMetalRoof!=='boolean')throw new ApiError(400,'INVALID_HOME','Thông tin mái tôn không hợp lệ.');
    metadata.hasMetalRoof=v.hasMetalRoof;
  }
  if(v.roomPurpose!==undefined){
    if(!['bedroom','living_room','classroom','general'].includes(v.roomPurpose))throw new ApiError(400,'INVALID_HOME','Mục đích phòng không hợp lệ.');
    metadata.roomPurpose=v.roomPurpose;
  }
  return {kind:v.kind,source:v.source,outdoorDb:v.outdoorDb,components,...metadata};
}
