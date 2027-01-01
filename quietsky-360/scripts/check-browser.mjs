import {chromium} from '../../LamVc/node_modules/playwright/index.mjs';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=process.env.BROWSER_OUTPUT||'D:/DN/artifacts/develop';
const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:3100';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const errors=[];
try {
  for(const width of [375,768,1440]){
    const context=await browser.newContext({viewport:{width,height:960},serviceWorkers:'block',reducedMotion:'reduce'});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(width+': '+e.message));
    for(const route of ['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky']){
      const response=await page.goto(base+route,{waitUntil:'networkidle'});
      assert.equal(response.status(),200,route);
      await page.locator('h1').waitFor();
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
      assert.equal(overflow,false,width+' '+route+' horizontal overflow');
      if(route==='/giai-phap'){
        await page.getByRole('button',{name:/Tiếp: chỗ ồn/}).click();
        await page.getByRole('button',{name:/Tiếp: việc nên/}).click();
        await page.getByRole('button',{name:/Tiếp: so trước/}).click();
        await page.getByText('Sửa xong có đỡ ồn thật không?').waitFor();
      }
      await page.screenshot({path:output+'/'+width+'-'+(route.slice(1)||'home')+'.png',fullPage:true,animations:'disabled'});
    }
    await page.goto(base+'/dang-nhap');
    await page.getByRole('textbox',{name:'Email',exact:true}).fill('test@example.com');
    await page.locator('input[type=password]').fill('test-password-123');
    await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
    await page.getByRole('alert').filter({hasText:'Chưa cấu hình Supabase'}).waitFor();
    await context.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 7 routes × 3 viewports, solution flow, missing-config sign-in, no page errors/overflow.');
} finally {await browser.close();}
