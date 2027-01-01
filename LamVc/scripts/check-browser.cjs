// Local UI smoke tests. PLAYWRIGHT_MODULE may point to the runtime's installed package.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs/promises');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':chromium.executablePath())});
 const errors=[];const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message));
 await fs.mkdir('docs/screenshots',{recursive:true});
 for(const route of ['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky']){
  await page.goto('http://127.0.0.1:3000'+route);await page.locator('h1').waitFor();
  if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))throw Error('Desktop overflow '+route);
 }
 await page.goto('http://127.0.0.1:3000/giai-phap');await page.locator('#budget').fill('700000');await page.locator('#inspect').click();
 if(!(await page.locator('#payload').innerText()).includes('700000'))throw Error('Solution state did not update');
 await page.locator('#budget').fill('-1');await page.locator('#inspect').click();if(!(await page.locator('#payload').innerText()).includes('không âm'))throw Error('Negative budget accepted');
 await page.goto('http://127.0.0.1:3000/phan-anh');await page.locator('#content').fill('Tiếng ồn làm tôi khó tập trung vào buổi chiều.');await page.locator('button[type=submit], form button').click();
 if(!(await page.locator('#voice-result').innerText()).includes('chưa gửi'))throw Error('Preview misrepresents submission');
 await page.goto('http://127.0.0.1:3000/theo-doi');await page.locator('#area').selectOption('loc-an');await page.getByText('Mất kết nối — quá 5 phút').waitFor();
 await page.goto('http://127.0.0.1:3000');await page.locator('#stations .panel').first().waitFor();await page.screenshot({path:'docs/screenshots/desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 for(const route of ['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky']){await page.goto('http://127.0.0.1:3000'+route);if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))throw Error('Mobile overflow '+route);}
 await page.goto('http://127.0.0.1:3000');await page.locator('#stations .panel').first().waitFor();await page.screenshot({path:'docs/screenshots/mobile.png',fullPage:true});
 await browser.close();if(errors.length)throw Error(errors.join('\n'));console.log('PASS: 7 desktop + 7 mobile routes; solution payload; form preview; offline station; no page errors.');
})().catch(e=>{console.error(e);process.exit(1);});
