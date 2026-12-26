const {chromium}=require(process.env.DAB_PLAYWRIGHT_MODULE||"playwright");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
(async()=>{const base=process.argv[2],out=process.argv[3];const browser=await chromium.launch({headless:true,...(process.env.DAB_CHROME_PATH?{executablePath:process.env.DAB_CHROME_PATH}:{}),args:["--disable-dev-shm-usage"]});try{
 let page=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(r.isNavigationRequest()||r.url().includes("/api/"))requests.push(r.url());});
 await page.goto(base+"/arena/");await page.waitForFunction(()=>document.querySelector("#challenge").options.length>1);
 assert.equal(await page.locator("#cards article").count(),0);
 await page.locator("#discover").click();await page.waitForFunction(()=>document.querySelector("#discovery-status").textContent.includes("instalados:"));
 assert.match(await page.locator("#discovery-status").innerText(),/qwen2.5:0.5b/);
 await page.locator("#challenge").selectOption("DAB-049");await page.locator("#tokens").fill("512");
 await page.locator("#run").click();await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("Batalla finalizada"),{},{timeout:180000});
 assert.equal(await page.locator("#cards article").count(),2);assert.deepEqual(await page.locator("#cards h3").allTextContents(),["Modelo A","Modelo B"]);
 const statuses=await page.locator("#cards article small").allTextContents();assert(statuses.every(x=>["Completo","Límite alcanzado"].includes(x)),JSON.stringify(statuses));
 await page.locator("#cards").scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,"arena-live-desktop.png"),fullPage:true});
 await page.locator("#votes button").first().click();assert.match(await page.locator("#cards h3").first().innerText(),/Local/);
 await page.locator("#criteria").click();assert(await page.locator("#rubric li").count()>0);
 await page.locator("#save").click();const evidence=await page.evaluate(()=>JSON.parse(localStorage.getItem("dab-arena-battles-v1"))[0]);assert.equal(evidence.results.length,2);assert(evidence.results.every(x=>x.text&&x.cost===0&&x.firstMs>0));assert(!JSON.stringify(evidence).includes('"key"'));
 fs.writeFileSync(path.join(out,"arena-live-run.json"),JSON.stringify(evidence,null,2));
 await page.reload();await page.waitForFunction(()=>document.querySelector("#history-list").children.length===1);
 await page.locator("#history-list button").click();assert.equal(await page.locator("#cards article").count(),2);
 // Remote selection is blocked without explicit spend opt-in and API key.
 await page.locator(".provider").first().selectOption("OpenAI");await page.locator(".key").first().fill("fixture-key-do-not-send");assert(await page.locator("#run").isDisabled());await page.locator("#paid").check();assert(await page.locator("#run").isEnabled());await page.locator("#paid").uncheck();assert(await page.locator("#run").isDisabled());
 assert.deepEqual(errors,[]);assert(requests.every(url=>url.startsWith(base)));
 await page.close();page=await browser.newPage({viewport:{width:390,height:844}});await page.goto(base+"/arena/");await page.waitForFunction(()=>document.querySelector("#challenge").options.length>1);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,"arena-mobile.png"),fullPage:true});
 console.log(JSON.stringify({statuses,models:evidence.results.map(x=>({model:x.model,status:x.status,firstMs:x.firstMs,totalMs:x.totalMs,usage:x.usage,cost:x.cost})),localDiscovery:true,blindVote:true,historyReload:true,spendGuard:true,mobileNoOverflow:true,errors,requests},null,2));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
