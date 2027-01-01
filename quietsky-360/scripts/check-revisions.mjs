import {chromium} from '../../LamVc/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:3140';
const output=process.env.BROWSER_OUTPUT||'D:/DN/artifacts/hoang-revision';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const errors=[];
const weather={temperatureC:30,precipitationMm:2,windKmh:22,windDirectionDeg:90,observedAt:'2026-12-31T02:00:00Z',fetchedAt:'2026-12-31T02:05:00Z'};
try{
  for(const width of [375,768,1440]){
    const context=await browser.newContext({viewport:{width,height:960},serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'America/Los_Angeles'});
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/api/weather?*',route=>route.fulfill({json:{data:weather}}));
    await page.route('https://tile.openstreetmap.org/**',route=>route.abort());
    for(const route of ['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky']){
      const response=await page.goto(base+route,{waitUntil:'networkidle'});assert.equal(response.status(),200);
      await page.locator('h1').waitFor();
      for(const big of [false,true]){
        if(big)await page.getByRole('button',{name:'Chữ to',exact:true}).click();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,`${width} ${route} big=${big}`);
        await page.screenshot({path:`${output}/${width}-${route.slice(1)||'home'}${big?'-large':''}.png`,fullPage:true,animations:'disabled'});
        if(big)await page.getByRole('button',{name:'Chữ vừa',exact:true}).click();
      }
    }
    await page.goto(base+'/',{waitUntil:'networkidle'});
    await page.locator('.nhan-tram').filter({hasText:'Bình Sơn'}).click();
    const popup=page.getByRole('dialog',{name:'Thông tin trạm'});await popup.waitFor();
    await popup.getByText(/LAeq:/).waitFor();await popup.getByText(/Mẫu lúc/).waitFor();
    await popup.getByRole('link',{name:'Xem chi tiết'}).click();
    await page.waitForURL('**/theo-doi');await page.waitForLoadState('networkidle');
    assert.equal(await page.getByLabel('Khu vực hoặc trường học').inputValue(),'ST-LT-01');
    await page.getByLabel('Giờ mô phỏng (Việt Nam)').fill('09:06');
    await page.getByText(/Mất kết nối — quá 5 phút/).waitFor();await page.getByText(/Số cũ/).waitFor();
    await page.getByLabel('Giờ mô phỏng (Việt Nam)').fill('09:15');
    await page.getByText('Đang nhận mẫu mô phỏng').waitFor();
    await page.getByRole('button',{name:'Phát lại dữ liệu mô phỏng',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('input[type=time]').value!=='09:15');
    await page.getByRole('button',{name:'Tạm dừng',exact:true}).click();
    await page.getByLabel('Ngày mô phỏng', {exact:true}).fill('2030-01-01');
    await page.getByText(/Chưa có dữ liệu hợp lệ cho khu vực/).waitFor();
    await page.getByLabel('Ngày mô phỏng', {exact:true}).fill('2026-12-30');
    await page.goto(base+'/lich-bay',{waitUntil:'networkidle'});
    assert.equal(await page.getByLabel('Ngày có lịch mô phỏng').inputValue(),'2026-12-30');
    await page.getByLabel('Ngày có lịch mô phỏng').selectOption('2026-12-31');
    await page.getByText(/Giờ yên hơn theo LAeq/).waitFor();
    await page.getByText(/58.16 dBA/).waitFor();
    await page.goto(base+'/giai-phap',{waitUntil:'networkidle'});
    await page.getByLabel('Kịch bản và danh mục').selectOption('chuan');
    await page.getByText(/Diện tích khe giả định: 0,01 m²/).waitFor();
    await page.getByRole('button',{name:/Tiếp: chỗ ồn/}).click();
    await page.getByRole('button',{name:/Tiếp: việc nên/}).click();
    await page.getByText('3.650.000đ',{exact:true}).waitFor();await page.getByText('1.350.000đ',{exact:true}).waitFor();
    await page.getByRole('button',{name:'0đ',exact:true}).click();
    await page.getByText(/Số tiền này chưa đủ/).waitFor();
    await page.getByRole('button',{name:'5.000.000đ',exact:true}).click();
    await page.getByRole('button',{name:/Tiếp: so trước/}).click();
    for(const [label,value] of [['Ngoài nhà, trước sửa','75'],['Trong nhà, trước sửa','53'],['Ngoài nhà, sau sửa','75'],['Trong nhà, sau sửa','45']])await page.getByLabel(label,{exact:true}).fill(value);
    await page.getByText('Đang dùng số bạn tự nhập.').waitFor();await page.getByText('8 dB',{exact:true}).waitFor();
    await page.getByLabel('Trong nhà, sau sửa',{exact:true}).fill('');await page.getByText('Nhập đủ 4 mức ồn bằng số.',{exact:true}).waitFor();
    await page.getByLabel('Trong nhà, sau sửa',{exact:true}).fill('-1');await page.getByText('Nhập đủ 4 mức ồn bằng số.',{exact:true}).waitFor();
    await page.getByLabel('Trong nhà, sau sửa',{exact:true}).fill('60');await page.getByText(/kém đi 7 dB/).waitFor();
    await page.getByRole('button',{name:'Làm lại từ đầu',exact:true}).click();
    assert.equal(await page.getByLabel('Kịch bản và danh mục').inputValue(),'mo-rong');
    assert.equal(await page.getByLabel('Bên ngoài ồn cỡ nào?').inputValue(),'ST-LT-01');
    await page.getByRole('button',{name:/Tiếp: chỗ ồn/}).click();await page.getByRole('button',{name:/Tiếp: việc nên/}).click();
    assert.equal(await page.getByLabel('Hoặc gõ số tiền (đồng)').inputValue(),'500.000');
    await page.goto(base+'/lich-bay',{waitUntil:'networkidle'});await page.getByText('Trời mưa gió, lịch có thể thay đổi.').waitFor();
    await page.getByText(/Cập nhật:.*09:05/).waitFor();
    await page.route('**/api/weather?*',route=>route.fulfill({status:503,json:{error:{message:'Weather test outage'}}}));
    await page.reload();await page.getByText('Chưa lấy được, tải lại trang sau').waitFor();
    await context.close();
    console.log(`PASS ${width}: 7 pages, large font, map links, live/offline, date, flight ranking, benchmark, reset, verify, weather.`);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
