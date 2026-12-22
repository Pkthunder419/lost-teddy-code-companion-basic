const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});try {
 const page=await browser.newPage({ viewport:{width:1360,height:980} });let outbound=[],errors=[];page.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url());});page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
 await page.getByRole('button',{name:'Use C# quest example'}).click();assert.match(await page.locator('#lineRef').innerText(),/Quest.cs : 2/);assert.match(await page.locator('#summary').innerText(),/6 supported learning lines/);
 await page.getByRole('button',{name:'The application developer'}).click();assert.match(await page.locator('#feedback').innerText(),/Correct!/);
 await page.locator('#completion').fill('namespace');await page.getByRole('button',{name:'Check',exact:true}).click();assert.match(await page.locator('#mastery').innerText(),/2 \/ 2 correct/);
 await page.getByRole('button',{name:'Next line'}).click();assert.equal(await page.locator('#concept').innerText(),'Variable and type');
 await page.getByRole('button',{name:'A command to print 20'}).click();assert.match(await page.locator('#feedback').innerText(),/Not quite/);
 await page.locator('#completion').fill('int');await page.getByRole('button',{name:'Check',exact:true}).click();assert.match(await page.locator('#mastery').innerText(),/1 \/ 2 correct/);
 const stored=await page.evaluate(()=>localStorage.getItem('lost-teddy-code-companion-basic.mastery.v1'));assert.doesNotMatch(stored,/health|Quest|code/);
 await page.screenshot({path:path.join(__dirname,'../desktop-preview.png'),fullPage:true});await page.reload();assert.match(await page.locator('#mastery').innerText(),/2 \/ 2 correct/);
 await page.locator('#source').fill('string secret = "anything";');await page.getByRole('button',{name:'Start lesson'}).click();assert.match(await page.locator('#status').innerText(),/Potential secret detected/);assert.equal(await page.locator('#lessonContent').isVisible(),false);
 await page.locator('#source').fill('int age = 30;');await page.getByRole('button',{name:'Start lesson'}).click();assert.equal(await page.locator('#concept').innerText(),'Variable and type');
 await page.getByRole('button',{name:'Clear code'}).click();assert.equal(await page.locator('#source').inputValue(),'');assert.equal(await page.locator('#lessonContent').isVisible(),false);
 await page.getByRole('button',{name:'Reset learning scores'}).click();assert.match(await page.locator('#mastery').innerText(),/No completed/);
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Use C# quest example'}).click();await page.screenshot({path:path.join(__dirname,'../mobile-preview.png'),fullPage:true});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 assert.deepEqual(outbound,[]);assert.deepEqual(errors,[]); console.log('Browser scenario groups passed: file:// boot, actual diff lines, prediction, completion, mastery and reload, secret rejection, clear/reset, 390px layout, no network or page errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
