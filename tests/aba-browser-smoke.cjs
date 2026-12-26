const {chromium}=require(process.env.DAB_PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.DAB_CHROME_PATH?{executablePath:process.env.DAB_CHROME_PATH}:{})});try{
 const base=process.argv[2],out=process.argv[3],page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/'))requests.push(r.url());});
 await page.goto(base+'/arena/');await page.waitForFunction(()=>document.querySelector('#challenge').options.length>10);
 await page.locator('#challenge').selectOption('ABA-FIXTURE');await page.locator('.model').first().fill('llama3.2:3b');await page.locator('.harness').last().selectOption('aba');await page.locator('#tokens').fill('512');await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Batalla finalizada'),{},{timeout:180000});
 await page.locator('#reveal').click();await page.locator('#save').click();const b=await page.evaluate(()=>JSON.parse(localStorage.getItem('dab-arena-battles-v1'))[0]);
 const aba=b.results.find(x=>x.harness==='aba'),direct=b.results.find(x=>x.harness==='direct');assert(aba&&direct);assert(direct.text);assert.equal(aba.status,'complete');assert(aba.toolCount>=1);assert(aba.trace.some(e=>e.type==='cmd'&&e.text.includes('read_file')));
 for(const d of await page.locator('#cards details:not([hidden])').all())await d.locator('summary').click();await page.screenshot({path:path.join(out,'aba-live.png'),fullPage:true});
 fs.writeFileSync(path.join(out,'aba-live.json'),JSON.stringify(b,null,2));assert.deepEqual(errors,[]);assert(requests.every(x=>x.startsWith(base)));
 console.log(JSON.stringify({results:b.results.map(r=>({harness:r.harness,model:r.model,status:r.status,steps:r.steps,toolCount:r.toolCount,totalMs:r.totalMs,usage:r.usage,text:r.text})),errors,requests},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
