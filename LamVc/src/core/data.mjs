// Public area coordinates used by weather and forms.
export const areas = [
  {id:'binh-son',name:'Bình Sơn',lat:10.8085,lon:107.0182},
  {id:'loc-an',name:'Lộc An',lat:10.8012,lon:106.9865},
  {id:'long-an',name:'Long An',lat:10.7426,lon:106.9924},
  {id:'cam-duong',name:'Cẩm Đường',lat:10.7854,lon:107.0718},
  {id:'long-phuoc',name:'Long Phước',lat:10.75,lon:106.97},
];
// Three sample stations for the standalone preview; the Next.js app passes its own dataset to handleApi.
const previewAreas=['binh-son','long-phuoc','loc-an'].map(id=>areas.find(a=>a.id===id));
export function stations(now = new Date()) {
  return previewAreas.map((a,i)=>({id:`demo-${i+1}`,areaId:a.id,name:`Trạm mẫu ${i+1} · ${a.name}`,lat:a.lat,lon:a.lon,laeqDba:[61.2,53.8,68.4][i],maxDba:[74.1,65.3,79.2][i],observedAt:new Date(now.getTime()-(i===2?7*60:30)*1000).toISOString(),intervalSeconds:60,source:'simulation',quality:i===2?'missing':'valid',status:i===2?'offline':'online',method:'Kịch bản mẫu, không phải phép đo',locationNote:'Vị trí minh họa, không phải trạm thật'}));
}
export const defaultHome = {kind:'home',outdoorDb:75,source:'simulation',components:[{id:'wall',kind:'wall',material:'Tường mẫu',areaM2:10,reductionDb:45},{id:'window',kind:'window',material:'Kính mẫu',areaM2:2,reductionDb:25},{id:'gap',kind:'gap',material:'Khe hở mẫu',areaM2:0.01,reductionDb:0}]};
export const simulationNotice = 'Dữ liệu mô phỏng — không dùng để kết luận mức phơi nhiễm hoặc vi phạm quy chuẩn.';
