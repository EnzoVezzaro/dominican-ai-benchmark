const {chromium}=require(process.env.DAB_PLAYWRIGHT_MODULE || 'playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=process.argv[2],out=process.argv[3];
const server=http.createServer((req,res)=>{
 const p=path.join(root,req.url==='/'?'index.html':req.url.split('?')[0]);
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}
 const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'}[path.extname(p)]||'application/octet-stream';
 res.writeHead(200,{'Content-Type':type});fs.createReadStream(p).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 let browser;let receipts=[];
 try{
   browser=await chromium.launch({...(process.env.DAB_CHROME_PATH?{executablePath:process.env.DAB_CHROME_PATH}:{}),headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});
   for(const [width,height] of [[1440,1000],[390,844]]){
     const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
     const errors=[];page.on('pageerror',e=>errors.push(e.message));
     await page.goto(url);await page.waitForFunction(()=>document.getElementById('challenge-count').textContent.includes('90'));
     assert.equal(await page.locator('#challenge-count').innerText(),'90');
     assert.equal(await page.locator('#pilot-count').innerText(),'4');
     assert.equal(await page.locator('#registry-rows tr').count(),20);
     assert.equal(await page.locator('#report-rows tr').count(),0);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow');
     await page.screenshot({path:path.join(out,'dashboard-'+width+'.png'),fullPage:width===1440});
     await page.locator('#en').click();assert.match(await page.locator('h1').innerText(),/understand the DR/i);
     let sel=page.locator('#model-access');const options=await sel.locator('option').allTextContents();
     let vals=await sel.locator('option').evaluateAll(xs=>xs.map(x=>x.value));
     let weight=vals.find(x=>x.includes('open'));assert.ok(weight,JSON.stringify(vals));
     await sel.selectOption(weight);const n=await page.locator('#registry-rows tr').count();assert.ok(n>0&&n<20);
     await page.locator('#reset').click();assert.equal(await page.locator('#registry-rows tr').count(),20);
     assert.deepEqual(errors,[]);
     receipts.push({width,height,challengeCount:90,pilots:4,models:20,openWeightFiltered:n,languageSwitch:true,reset:true,overflow:false,errors});
     await page.close();
   }
   fs.writeFileSync(path.join(out,'dashboard-browser-receipt.json'),JSON.stringify(receipts,null,2));
   console.log(JSON.stringify(receipts));
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
