/** Real static-site search QA. Uses the same browser dependency and runner as existing smoke tests. */
import {spawn} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright-core';
const base='http://127.0.0.1:8773/';
const executablePath=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/opt/google/chrome/chrome'].find(existsSync);
assert.ok(executablePath,'Chromium executable missing');
mkdirSync('artifacts',{recursive:true});
const server=spawn('python3',['-m','http.server','8773','-d','site'],{stdio:'ignore'});
let browser;
try{
 let ready=false;
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await delay(150);}
 assert.ok(ready,'HTTP server unavailable');
 browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 const errors=[],measurements=[];
 for(const viewport of [{width:1280,height:840},{width:360,height:780}]){
  const mobile=viewport.width<780,context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const response=await page.goto(base+'?page=practice&mode=generator&template=valuation-payback&level=1&seed=1',{waitUntil:'networkidle'});
  assert.equal(response.status(),200);assert.match(await page.title(),/ФинПрактика/);
  await page.locator('.task-header').waitFor();
  assert.equal(await page.locator('#task-search').evaluate(el=>el.open),false);
  const answer=page.locator('.answer-input').first();await answer.fill('123,45');
  const before=page.url(),progress=await page.evaluate(()=>localStorage.getItem('finpraktika.v3'));
  await page.locator('#task-search > summary').click();
  const input=page.locator('#task-search-input');
  await input.fill('прибыль есть а денег нет');
  await page.waitForFunction(()=>document.querySelectorAll('#task-search-results a').length>0);
  assert.match(await page.locator('#task-search-results').innerText(),/прибыль|деньги/i);
  assert.equal(await answer.inputValue(),'123,45','search must preserve the active answer');
  assert.equal(page.url(),before,'typing must not replace the current task route');
  assert.equal(await page.evaluate(()=>localStorage.getItem('finpraktika.v3')),progress,'search must not change learning progress');
  await input.fill('цфсс');
  await page.waitForFunction(()=>document.querySelector('#task-search-status').textContent.includes('wacc'));
  assert.match(await page.locator('#task-search-results').innerText(),/WACC/);
  await input.fill('NPV');
  await page.waitForFunction(()=>document.querySelectorAll('#task-search-results a').length===8&&document.querySelector('#task-search-results strong')?.textContent.includes('NPV'));
  await page.locator('#task-search-more').click();
  assert.equal(await page.locator('#task-search-results a').count(),16);
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.taskId),await page.locator('#task-search-results a').nth(8).getAttribute('data-task-id'));
  await page.locator('#task-search-scope').selectOption('exam');
  await page.waitForFunction(()=>[...document.querySelectorAll('#task-search-results a')].every(a=>/^(ZACHET50|PREP26)-/.test(a.dataset.taskId))&&document.querySelectorAll('#task-search-results a').length>0);
  await page.locator('#task-search-scope').selectOption('generator');
  await input.fill('когда вернутся вложенные деньги');
  await page.locator('#task-search-results a[data-task-id="valuation-payback"]').waitFor();
  await page.screenshot({path:'artifacts/search-'+(mobile?'mobile':'desktop')+'.png',fullPage:true});
  // After the first index load, searching works without any network access.
  const requests=[];page.on('request',r=>requests.push(r.url()));await context.setOffline(true);
  await input.fill('ebidta');
  await page.waitForFunction(()=>document.querySelector('#task-search-results').textContent.includes('EBITDA'));
  await input.fill('космическая пицца абракадабра');
  await page.waitForFunction(()=>document.querySelector('#task-search-status').textContent.includes('не найдено'));
  assert.equal(await page.locator('#task-search-results a').count(),0);
  await input.fill('<img src=x onerror="window.searchInjected=true">');
  await input.press('Enter');
  await page.waitForFunction(()=>!document.querySelector('#task-search-form').hasAttribute('aria-busy'));
  assert.equal(await page.locator('#task-search img').count(),0);
  assert.equal(await page.evaluate(()=>window.searchInjected),undefined);
  assert.deepEqual(requests,[],'queries must make no requests after the index is loaded');
  await context.setOffline(false);
  await input.fill('valuation-payback');
  await page.locator('#task-search-results a[data-task-id="valuation-payback"]').waitFor();
  await input.press('ArrowDown');assert.equal(await page.evaluate(()=>document.activeElement.dataset.taskId),'valuation-payback');
  await page.keyboard.press('Escape');assert.equal(await page.locator('#task-search').evaluate(el=>el.open),false);
  assert.equal(await page.evaluate(()=>document.activeElement===document.querySelector('#task-search > summary')),true);
  await page.locator('#task-search > summary').click();
  await page.locator('#task-search-results a[data-task-id="valuation-payback"]').click();
  await page.waitForURL(/template=valuation-payback/);await page.locator('.task-header').waitFor();
  assert.match(await page.locator('.task-header').innerText(),/окупаемост/);
  await page.locator('#task-search > summary').click();
  await page.locator('#task-search-scope').selectOption('exam');await input.fill('51');
  await page.locator('#task-search-results a[data-task-id="ZACHET50-51"]').click();
  await page.waitForURL(/case=ZACHET50-51/);await page.locator('.case-code').waitFor();
  assert.equal(await page.locator('.case-code').innerText(),'ZACHET50-51');
  await page.locator('#task-search > summary').click();await page.locator('#task-search-scope').selectOption('all');await input.fill('купить бизнес в кредит');
  await page.waitForFunction(()=>document.querySelector('#task-search-results').textContent.includes('LBO'));
  await page.locator('#theme-toggle').click();
  await page.screenshot({path:'artifacts/search-'+(mobile?'mobile':'desktop')+'-dark.png',fullPage:true});
  const widths=await page.evaluate(()=>({content:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(widths.content<=widths.viewport+2,'horizontal overflow: '+JSON.stringify(widths));
  const timings=await page.evaluate(async()=>{
   const {searchTasks}=await import('./engine/task-search.js');
   const queries=['NPV','ebidta','прибыль есть а денег нет','облигациями купонными','купить бизнес в кредит','цфсс'];
   const ms=[];for(let i=0;i<120;i++){const start=performance.now();searchTasks(queries[i%queries.length]);ms.push(performance.now()-start);}
   ms.sort((a,b)=>a-b);return {medianMs:ms[60],p95Ms:ms[114]};
  });
  assert.ok(timings.p95Ms<100,'search latency regression on CI browser: '+JSON.stringify(timings));
  measurements.push({viewport,...timings});await context.close();
 }
 // Optional browser storage may be disabled without disabling the search feature.
 const context=await browser.newContext();
 await context.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('Storage disabled');}}));
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'networkidle'});await page.locator('#task-search > summary').click();
 await page.locator('#task-search-input').fill('WACC');await page.waitForFunction(()=>document.querySelector('#task-search-results').textContent.includes('WACC'));
 await context.close();assert.deepEqual(errors,[]);
 writeFileSync('artifacts/search-performance.json',JSON.stringify(measurements,null,2));
 console.log('PASS: unified static search, exact navigation, typos/layout, scopes, untouched drafts, keyboard, offline queries, no storage, desktop/mobile/dark.',measurements);
}finally{await browser?.close();server.kill('SIGTERM');}
