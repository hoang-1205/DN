import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_DATE,DEMO_READINGS,DEMO_DATES,mauTaiThoiDiem} from '../src/lib/demo-data';
import {laySoDo,mucHienTai,xepMuc} from '../src/lib/thong-ke';
import {dongHoMoPhong,gioVietNam,phutVietNam} from '../src/lib/thoi-gian';
import {chuyenQuaKhu,demTheoGio,xepGioTheoLaeq} from '../src/lib/lich-bay';
import {KICH_BAN_CHUAN,PHUONG_AN,PHAN_MAC_DINH} from '../src/data/vat-lieu';
import {simulateHome,optimizeBudget,compareVerification} from '../src/lib/cach-am';
import {coMuaGio,layThoiTiet} from '../src/lib/thoi-tiet';
import type {HoSoNha} from '../src/types';

test('three exact 65 dBA samples count in hour/day/week/month',()=>{
  for(const [id,time] of [['ST-LT-01','11:00'],['ST-LT-02','17:45'],['ST-LT-04','19:45']]){
    const stamp=DEMO_DATE+'T'+time;
    const exact=DEMO_READINGS.find(r=>r.stationId===id&&r.timestamp.startsWith(stamp))!;
    assert.equal(exact.laeqDb,65);
    assert.equal(exact.qualityFlag,'valid');
    const clock=new Date(stamp+':00+07:00');
    const hour=laySoDo(id,'gio',clock);
    assert.equal(hour.find(r=>r.nhan===time)!.soLanVuot,1);
    for(const period of ['ngay','tuan','thang'] as const){
      const days=period==='ngay'?1:period==='tuan'?7:30;
      const start=Date.parse(DEMO_DATE+'T00:00:00+07:00')-(days-1)*86400000;
      const expected=DEMO_READINGS.filter(r=>r.stationId===id&&Date.parse(r.timestamp)>=start&&r.qualityFlag==='valid'&&!r.isRainingOrWindy&&r.laeqDb>=65).length;
      assert.equal(laySoDo(id,period,clock).reduce((n,r)=>n+r.soLanVuot,0),expected);
    }
  }
});

test('Vietnam time remains identical across machine timezones',()=>{
  const previous=process.env.TZ;
  try{for(const tz of ['UTC','America/Los_Angeles','Asia/Ho_Chi_Minh']){
    process.env.TZ=tz;
    const clock=new Date('2026-12-31T02:06:00Z');
    assert.equal(gioVietNam(clock).hour,9);assert.equal(phutVietNam(clock),6);
    assert.equal(laySoDo('ST-LT-01','gio',clock)[0].nhan,'09:00');
  }}finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});

test('offline boundary uses simulated clock, with old sample retained',()=>{
  assert.notEqual(mauTaiThoiDiem('ST-LT-01',dongHoMoPhong(DEMO_DATE,545)).status,'offline');
  const stale=mauTaiThoiDiem('ST-LT-01',dongHoMoPhong(DEMO_DATE,546));
  assert.equal(stale.status,'offline');assert.ok(stale.sample?.timestamp.includes('09:00'));
  assert.notEqual(mauTaiThoiDiem('ST-LT-01',dongHoMoPhong(DEMO_DATE,555)).status,'offline');
});

test('date/station filtering distinguishes missing data and ranks noise independently of flights',()=>{
  assert.deepEqual(laySoDo('ST-LT-01','ngay',new Date(),'2030-01-01'),[]);
  assert.deepEqual(laySoDo('missing','ngay',new Date()),[]);
  assert.throws(()=>mucHienTai('missing',9),/Chưa có dữ liệu/);
  assert.deepEqual(chuyenQuaKhu('ST-LT-01','2030-01-01'),[]);
  for(const date of [DEMO_DATES[0],DEMO_DATE]){
    assert.equal(demTheoGio('ST-LT-01',date).reduce((a,b)=>a+b,0),chuyenQuaKhu('ST-LT-01',date).length);
    const ranked=xepGioTheoLaeq('ST-LT-01',date);
    assert.ok(ranked.every((r,i)=>!i||r.laeq>=ranked[i-1].laeq));
  }
  const ranked=xepGioTheoLaeq('ST-LT-01',DEMO_DATE);
  const six=ranked.find(r=>r.gio===6)!,nine=ranked.find(r=>r.gio===9)!;
  assert.equal(six.soChuyen,1);assert.equal(nine.soChuyen,0);
  assert.equal(six.laeq.toFixed(2),'58.16');assert.equal(nine.laeq.toFixed(2),'69.09');
  assert.ok(ranked.indexOf(six)<ranked.indexOf(nine));
});

test('standard benchmark and both catalogs obey every requested budget',()=>{
  const home:HoSoNha={loai:'nha-o',mucOnNgoai:75,nguon:'mo-phong',phan:KICH_BAN_CHUAN.phan};
  const before=simulateHome(home),result=optimizeBudget(home,5e6,PHUONG_AN).totNhat;
  assert.equal(before.rTongHop.toFixed(2),'28.58');assert.equal(before.yeuNhat,'khe');
  assert.equal(result.chiPhi,3650000);assert.equal(result.tienDu,1350000);assert.equal(result.tangR.toFixed(1),'12.4');
  for(const budget of [0,500000,5000000,10000000]){
    for(const value of [optimizeBudget(home,budget,PHUONG_AN),optimizeBudget({...home,loai:'truong-hoc',phan:PHAN_MAC_DINH['truong-hoc']},budget,PHUONG_AN)]){
      assert.ok(value.totNhat.chiPhi<=budget);assert.equal(value.totNhat.tienDu,budget-value.totNhat.chiPhi);
      if(budget===0)assert.deepEqual(value.totNhat.phuongAn,[]);
    }
  }
});

test('verification handles worsening; color thresholds are inclusive',()=>{
  const value=compareVerification({ngoai:75,trong:45},{ngoai:75,trong:53},10,'nhap-tay');
  assert.equal(value.caiThien,-8);assert.equal(value.doLech,18);
  assert.deepEqual([54.99,55,64.99,65,74.99,75].map(xepMuc),['thap','trung-binh','trung-binh','cao','cao','rat-cao']);
});

test('weather distinguishes rain, wind, outage, incomplete data and provenance',async()=>{
  const original=globalThis.fetch;
  const data={temperatureC:30,precipitationMm:0,windKmh:0,windDirectionDeg:90,observedAt:'2026-12-31T02:00:00Z',fetchedAt:'2026-12-31T02:05:00Z'};
  try{
    for(const delta of [{precipitationMm:2},{windKmh:20}]){
      globalThis.fetch=async()=>Response.json({data:{...data,...delta}});
      const weather=await layThoiTiet();assert.equal(coMuaGio(weather),true);assert.match(weather.capNhat,/09:05/);
    }
    globalThis.fetch=async()=>Response.json({data:{temperatureC:30}});
    await assert.rejects(layThoiTiet(),/thiếu dữ liệu/);
    globalThis.fetch=async()=>Response.json({error:{message:'Weather offline'}},{status:503});
    await assert.rejects(layThoiTiet(),/Weather offline/);
  }finally{globalThis.fetch=original;}
});
