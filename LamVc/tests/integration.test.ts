import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GET,POST} from '../src/app/api/[...path]/route';
import {DS_TRAM} from '../src/data/tram';
import {AREA_BY_STATION,DEMO_READINGS,stationRows,DEMO_END} from '../src/lib/demo-data';
import {LICH_BAY} from '../src/lib/lich-bay';
import {toStoredHome,fromStoredHome} from '../src/lib/model';
import {PHAN_MAC_DINH,PHUONG_AN,VAT_LIEU} from '../src/data/vat-lieu';
import {ACOUSTIC_MATERIALS} from '@quietsky/data/materials';
import {DEFAULT_UPGRADE_CATALOG} from '@quietsky/data/upgrades';
import {laySoDo,tinhThongKe} from '../src/lib/thong-ke';
import {calculateLAeq} from '@quietsky/noise';
import {compareVerification,optimizeBudget} from '../src/lib/cach-am';
import {handleApi} from '@backend/core/api.mjs';
import {validateHome} from '@backend/core/validation.mjs';
import type {HoSoNha} from '../src/types';

test('integrated route exposes canonical station IDs, sources and timestamps',async()=>{
  const response=await GET(new Request('http://localhost/api/stations'));
  assert.equal(response.status,200);
  const body=await response.json();
  assert.deepEqual(body.data.map((s:{id:string})=>s.id),DS_TRAM.map(t=>t.id));
  for(const row of stationRows()){
    assert.equal(row.areaId,AREA_BY_STATION[row.id]);
    assert.equal(row.observedAt,DEMO_END);
    assert.equal(row.intervalSeconds,900);
    assert.equal(row.source,'simulation');
  }
  const areas=await (await GET(new Request('http://localhost/api/areas'))).json();
  for(const id of Object.values(AREA_BY_STATION))assert.ok(areas.data.some((a:{id:string})=>a.id===id));
  assert.notEqual(AREA_BY_STATION['ST-LT-03'],'long-phuoc');
  for(const flight of LICH_BAY)for(const id of flight.tramIds)assert.ok(DS_TRAM.some(t=>t.id===id));
});
test('frontend profile round trips through backend validation and API with verified owner',async()=>{
  const home:HoSoNha={loai:'truong-hoc',mucOnNgoai:75,phan:PHAN_MAC_DINH['truong-hoc'],nguon:'nhap-tay'};
  const stored=toStoredHome(home);
  assert.deepEqual(fromStoredHome(validateHome(stored)),home);
  let written:Record<string,unknown>|undefined;
  const response=await handleApi(new Request('http://localhost/api/homes',{method:'POST',headers:{Authorization:'Bearer token','Content-Type':'application/json'},
    body:JSON.stringify({name:'Lớp học',areaId:'long-an',home:stored,user_id:'forged'})}),{
    env:{SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'test-key'},
    fetcher:async(url:string,options:RequestInit)=>{
      if(url.endsWith('/auth/v1/user'))return Response.json({id:'verified-user'});
      written=JSON.parse(String(options.body));return Response.json([written],{status:201});
    }
  });
  assert.equal(response.status,201);
  assert.equal(written!.user_id,'verified-user');
  assert.deepEqual(written!.home,stored);
});
test('integrated private endpoints refuse anonymous access and unknown paths',async()=>{
  for(const path of ['homes','reflections','me'])assert.equal((await GET(new Request('http://localhost/api/'+path))).status,401);
  assert.equal((await POST(new Request('http://localhost/api/reflections',{method:'POST'}))).status,401);
  assert.equal((await GET(new Request('http://localhost/api/unknown'))).status,404);
});
test('statistics use core samples, retain period weights and do not relabel dates',()=>{
  for(const station of DS_TRAM){
    const rows=laySoDo(station.id,'thang',new Date('2030-01-01'));
    assert.equal(rows.length,30);
    assert.equal(rows.at(-1)!.nhan,'12-31');
    const actual=tinhThongKe(rows).laeq;
    const expected=calculateLAeq(DEMO_READINGS,{stationId:station.id});
    assert.ok(expected!==null&&Math.abs(actual-expected)<0.03);
    for(const period of ['gio','ngay','tuan'] as const)assert.ok(laySoDo(station.id,period,new Date()).length>0);
  }
});
test('budget and verification reject bad inputs and preserve provenance',()=>{
  const home:HoSoNha={loai:'nha-o',mucOnNgoai:75,phan:PHAN_MAC_DINH['nha-o'],nguon:'mo-phong'};
  assert.throws(()=>optimizeBudget(home,Infinity));
  assert.throws(()=>compareVerification({ngoai:-1,trong:20},{ngoai:70,trong:40},10,'nhap-tay'));
  assert.equal(compareVerification({ngoai:70,trong:50},{ngoai:80,trong:50},10,'nhap-tay').nguon,'nhap-tay');
  assert.throws(()=>toStoredHome({...home,nguon:'thiet-bi'}));
});
test('simulated stations stay online per simulated clock and frontend/core catalogs stay synced',()=>{
  const rows=stationRows();
  assert.equal(rows.length,4);
  // Không để 4 trạm mẫu đồng loạt offline khi ngày thực tế sang năm 2027
  assert.ok(rows.some(r=>r.status==='online'));
  assert.ok(rows.every(r=>r.status!=='offline'));

  // Toàn bộ vật liệu và giải pháp frontend khớp với danh mục dùng chung trong core
  for(const vl of VAT_LIEU){
    assert.ok(ACOUSTIC_MATERIALS.some(m=>m.soundReductionDb===vl.r),`Thiếu vật liệu có R=${vl.r} trong core`);
  }
  const upgradeMap:Record<string,string>={gioang:'upg_gap_seal_basic','kinh-hop':'upg_window_double_glazed',vach:'upg_wall_acoustic_lining',tran:'upg_roof_acoustic_ceiling'};
  for(const pa of PHUONG_AN){
    const coreUpg=DEFAULT_UPGRADE_CATALOG.find(u=>u.id===upgradeMap[pa.id]);
    assert.ok(coreUpg,`Thiếu giải pháp ${pa.id} trong core`);
    assert.equal(pa.gia,coreUpg.unitCostVnd);
    assert.equal(pa.rMoi,coreUpg.afterSoundReductionDb);
    assert.equal(pa.theoM2,coreUpg.pricingMode==='per_sqm');
  }
});
