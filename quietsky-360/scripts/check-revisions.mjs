// Kiểm tra giao diện theo danh sách chỉnh sửa (mục 01-14, 15 phần công khai, 19).
// Chạy bản build trước, rồi: BROWSER_BASE_URL=http://127.0.0.1:3000 node scripts/check-revisions.mjs
import {chromium} from '../../LamVc/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:3140';
const output=process.env.BROWSER_OUTPUT||'D:/DN/artifacts/hoang-revision';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const errors=[];
const weather={temperatureC:30,precipitationMm:2,windKmh:22,windDirectionDeg:90,observedAt:'2026-12-31T02:00:00Z',fetchedAt:'2026-12-31T02:05:00Z'};
const ROUTES=['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky'];

async function kiemTra(width) {
  const context=await browser.newContext({viewport:{width,height:960},serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'America/Los_Angeles'});
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(`${width}: ${e.message}`));
  // 09:06 giờ Việt Nam, máy đặt múi giờ Los Angeles
  await page.clock.setFixedTime(new Date('2026-12-31T02:06:00Z'));
  await page.route('**/api/weather?*',route=>route.fulfill({json:{data:weather}}));
  await page.route('https://tile.openstreetmap.org/**',route=>route.abort());
  const mo=route=>page.goto(base+route,{waitUntil:'networkidle'});
  const nut=(name,exact=true)=>page.getByRole('button',{name,exact});
  const thay=(text,exact=false)=>page.getByText(text,{exact}).first().waitFor();

  // Mục 19: 7 trang, chữ thường và chữ to
  for(const route of ROUTES) {
    assert.equal((await mo(route)).status(),200);
    await page.locator('h1').waitFor();
    for(const big of [false,true]) {
      if(big)await nut('Chữ to').click();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,`${width} ${route} tràn ngang, chữ to=${big}`);
      const nho=await page.evaluate(()=>[...document.querySelectorAll('button,select,input:not([type=radio]):not([type=checkbox])')]
        .map(e=>({r:e.getBoundingClientRect(),ten:e.textContent.trim().slice(0,30)||e.type})).filter(({r})=>r.width&&r.height&&(r.height<24||r.width<24)).map(x=>x.ten));
      assert.deepEqual(nho,[],`${width} ${route} có nút nhỏ hơn 24 px`);
      // Trang đặt overflow-x: clip nên scrollWidth không thấy ô bị cắt, phải đo từng ô
      const cat=await page.evaluate(()=>[...document.querySelectorAll('button,select,input,textarea,h1,h2')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&!e.closest('.leaflet-container')&&(r.right>innerWidth+1||r.left<-1||(e.type==='number'&&e.scrollWidth>e.clientWidth+1));
      }).map(e=>e.labels?.[0]?.innerText||e.textContent.trim().slice(0,30)));
      assert.deepEqual(cat,[],`${width} ${route} có ô bị cắt, chữ to=${big}`);
      await page.screenshot({path:`${output}/${width}-${route.slice(1)||'home'}${big?'-large':''}.png`,fullPage:true,animations:'disabled'});
      if(big)await nut('Chữ vừa').click();
    }
  }

  // Mục 01, 02: bản đồ và thời tiết
  await mo('/');
  await thay('Trời mưa, gió mạnh');await thay('Nguồn Open-Meteo, cập nhật lúc');
  await page.locator('.nhan-tram').filter({hasText:'Lộc An'}).click();
  const popup=page.getByRole('dialog',{name:'Trạm Trường học Lộc An'});
  await popup.getByText(/LAeq từ 9h đến 10h, mẫu ngày 31\/12\/2026/).waitFor();
  await popup.getByRole('link',{name:'Tìm giải pháp'}).waitFor();
  await popup.getByRole('link',{name:'Xem chi tiết'}).click();
  await page.waitForURL('**/theo-doi');
  const khu=page.getByLabel('Khu vực hoặc trường học');
  assert.equal(await khu.inputValue(),'ST-LT-02');
  await khu.selectOption('ST-LT-01');

  // Mục 03, 04, 05, 07: nhãn phát lại, mất kết nối, lọc ngày, giờ Việt Nam
  await page.getByRole('heading',{name:'Lúc 9h',exact:true}).waitFor();
  await thay('Phát lại dữ liệu mô phỏng',true);
  await nut('Thử ngắt trạm Bình Sơn').click();
  await page.getByRole('heading',{name:'Mất kết nối',exact:true}).waitFor();
  await thay('Số cũ, gửi lần cuối lúc 09:00');
  await nut('Nối lại trạm Bình Sơn').click();
  await page.getByRole('heading',{name:'Lúc 9h',exact:true}).waitFor();
  const ngay=page.getByLabel('Ngày',{exact:true});
  await ngay.fill('2030-01-01');await thay('Chưa có dữ liệu',true);
  await nut('Xem ngày 31/12/2026').click();
  assert.equal(await ngay.inputValue(),'2026-12-31');
  await ngay.fill('2026-12-30');

  // Mục 08, 09: xếp giờ theo LAeq, đồng bộ ngày
  await mo('/lich-bay');
  assert.equal(await ngay.inputValue(),'2026-12-30');
  await page.getByRole('heading',{name:/ngày 30\/12\/2026/}).waitFor();
  await ngay.fill('2026-12-31');
  await page.getByRole('heading',{name:/ngày 31\/12\/2026/}).waitFor();
  const yen=page.locator('section').filter({has:page.getByRole('heading',{name:'Nên nghỉ ngơi, học bài'})}).last();
  await yen.getByRole('listitem').filter({hasText:/6h đến 7h.*58 dBA.*1 chuyến/}).waitFor();
  assert.equal(await yen.getByText('9h đến 10h',{exact:true}).count(),0);

  // Mục 10-13: kịch bản chuẩn, khe hở, ngân sách
  await mo('/giai-phap');
  await page.getByLabel('Số cm² hở').fill('250');
  await nut('Xem ví dụ mẫu của nhóm').click();
  assert.equal(await page.getByLabel('Số cm² hở').inputValue(),'100');
  await nut(/Tiếp: chỗ ồn/,false).click();
  await page.getByRole('heading',{name:/nhiều nhất qua khe hở/}).waitFor();await thay('28,6 dB',true);
  await nut(/Tiếp: việc nên/,false).click();
  for(const so of ['3.650.000đ','1.350.000đ','12,4 dB'])await thay(so,true);
  for(const [nhom,viec] of [['Kịch bản chuẩn','Thay cửa sổ kính hộp'],['Phần mở rộng (tường, mái)','Làm trần cách âm']])
    await page.locator('tbody').filter({hasText:nhom}).filter({hasText:viec}).waitFor();
  await nut('0đ').click();await thay('Số tiền này chưa đủ');await thay('Chưa có tiền vẫn làm được');
  await nut('5.000.000đ').click();

  // Mục 14: nhập tay, ô trống, số âm, kết quả xấu đi, dự tính đổi theo ngân sách
  await nut(/Tiếp: so trước/,false).click();
  await thay('Dự tính ở bước 3 là 12,4 dB');
  const sauSua=page.getByLabel('Trong nhà, sau sửa',{exact:true});
  for(const [label,value] of [['Ngoài nhà, trước sửa','75'],['Trong nhà, trước sửa','53'],['Ngoài nhà, sau sửa','75'],['Trong nhà, sau sửa','45']])await page.getByLabel(label,{exact:true}).fill(value);
  await thay('Đang dùng số bạn tự nhập.');await thay('8 dB',true);
  for(const sai of ['','-1']){await sauSua.fill(sai);await thay('Nhập đủ 4 ô, mỗi ô từ 0 đến 140 dBA.');}
  await sauSua.fill('60');await thay('kém đi 7 dB');
  await nut('Quay lại').click();await nut('500.000đ').click();await nut(/Tiếp: so trước/,false).click();
  await thay(/Dự tính ở bước 3 là/);
  assert.equal(await page.getByText('Dự tính ở bước 3 là 12,4 dB').count(),0);

  // Mục 11: làm lại từ đầu
  await nut('Làm lại từ đầu').click();
  assert.equal(await page.getByLabel('Bên ngoài ồn cỡ nào?').inputValue(),'ST-LT-01');
  assert.equal(await page.getByLabel('Mái nhà loại nào?').inputValue(),'be-tong');
  await nut(/Tiếp: chỗ ồn/,false).click();await nut(/Tiếp: việc nên/,false).click();
  assert.equal(await page.getByLabel('Hoặc gõ số tiền (đồng)').inputValue(),'500.000');

  // Mục 15 (phần không cần đăng nhập): rỗng khác với lỗi tải, giữ bản nháp
  await page.route('**/api/reflections/summary',route=>route.fulfill({json:{data:[]}}));
  await mo('/phan-anh');
  await thay('Chưa có khu nào đủ 3 người gửi');
  await page.getByLabel('Kể thêm vài dòng').fill('Máy bay bay thấp lúc trưa');
  await page.getByRole('link',{name:'Đăng nhập để gửi'}).click();await page.waitForURL('**/dang-nhap?ve=/phan-anh');
  await page.route('**/api/reflections/summary',route=>route.fulfill({status:503,json:{error:{message:'thử lỗi'}}}));
  await mo('/phan-anh');
  await thay('Chưa tải được số phản ánh');
  assert.equal(await page.getByText('Chưa có khu nào đủ 3 người gửi').count(),0);
  assert.equal(await page.getByLabel('Kể thêm vài dòng').inputValue(),'Máy bay bay thấp lúc trưa');

  // Mục 02: mất API thời tiết
  await page.route('**/api/weather?*',route=>route.fulfill({status:503,json:{error:{message:'thử lỗi'}}}));
  await mo('/');await thay('Chưa có dữ liệu thời tiết');
  await mo('/lich-bay');await thay('Chưa có dữ liệu, bạn tải lại sau nhé');
  await context.close();
  console.log(`PASS ${width}: 7 trang, chữ to, bản đồ, mất kết nối, ngày, xếp giờ, giải pháp, so sánh, phản ánh, thời tiết.`);
}
try {
  const ketQua=await Promise.allSettled([375,768,1440].map(kiemTra));
  const hong=ketQua.filter(k=>k.status==='rejected').map(k=>k.reason.stack);
  assert.deepEqual([...hong,...errors],[]);
} finally {await browser.close();}
