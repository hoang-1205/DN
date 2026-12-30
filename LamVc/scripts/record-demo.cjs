// Records the local preview only. Run after browser installation and preview startup.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs/promises');
(async()=>{
 await fs.mkdir('docs/video',{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':chromium.executablePath())});
 const context=await browser.newContext({viewport:{width:1280,height:900},recordVideo:{dir:'docs/video',size:{width:1280,height:900}}});
 const page=await context.newPage();const video=page.video();
 await page.goto('http://127.0.0.1:3000');await page.waitForTimeout(8000);
 await page.goto('http://127.0.0.1:3000/theo-doi');await page.locator('#area').selectOption('loc-an');await page.waitForTimeout(8000);
 await page.goto('http://127.0.0.1:3000/giai-phap');await page.locator('#budget').fill('500000');await page.locator('#inspect').click();await page.waitForTimeout(10000);
 await page.goto('http://127.0.0.1:3000/phan-anh');await page.locator('#content').fill('Ví dụ mô phỏng: tiếng ồn làm tôi khó tập trung.');await page.locator('form button').click();await page.waitForTimeout(10000);
 await page.goto('http://127.0.0.1:3000/dang-nhap');await page.waitForTimeout(7000);
 await page.goto('http://127.0.0.1:3000');await page.waitForTimeout(7000);
 await context.close();await video.saveAs('docs/video/QuietSky_Ban_Khung.webm');await browser.close();
 console.log('Saved docs/video/QuietSky_Ban_Khung.webm — silent preview recording, not the completed site.');
})().catch(e=>{console.error(e);process.exit(1);});
