import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const out=process.env.TEST_OUTPUT||'test-results/phase9-production-debug';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE}),page=await browser.newPage({viewport:{width:1280,height:720}});
const checks=[],errors=[],performanceRuns=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const snap=()=>page.evaluate(()=>window.__foundation.snapshot());
const phase=p=>page.waitForFunction(p=>document.querySelector('[data-testid=phase]')?.textContent===p,p);
async function check(name,body){try{await body();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e)});}}
async function start(){await page.waitForTimeout(1100);await page.getByRole('button',{name:'Start',exact:true}).click();await phase('PLAYING');}
try{
 await page.goto('http://127.0.0.1:4174/');await page.getByRole('button',{name:'Enter encounter'}).click();await phase('READY');await page.screenshot({path:out+'/ready.png'});await start();
 await check('one giant detects player and stays inside plaza',async()=>{await page.waitForFunction(()=>window.__foundation.snapshot().encounter.state==='TARGETING');const s=await snap();assert.equal(s.encounter.playerHealth,100);assert(s.encounter.position.z>=-65);assert(s.encounter.position.z<=-57);});
 await check('real approach produces telegraph then one strike and knockback',async()=>{
 await page.keyboard.down('w');await page.waitForTimeout(1300);await page.keyboard.up('w');
 await page.waitForFunction(()=>{const s=window.__foundation.snapshot();return s.encounter.state==='ATTACKING'&&s.encounter.age<30;});
 const before=await snap();assert.equal(before.encounter.playerHealth,100);await page.screenshot({path:out+'/telegraph.png'});
 await page.waitForFunction(()=>window.__foundation.snapshot().encounter.hitsTaken===1);const hit=await snap();assert.equal(hit.encounter.playerHealth,65);assert(hit.encounter.invulnerableTicks>0);assert.equal(hit.player.recoveries,0);await page.waitForFunction(()=>document.querySelector('[data-testid=combat-status]')?.textContent.includes('HEALTH 65'));await page.screenshot({path:out+'/strike.png'});
 });
 await check('pause freezes giant and invulnerability; reset restores encounter',async()=>{
 await page.keyboard.press('p');await phase('PAUSED');const s=await snap();await page.waitForTimeout(300);const after=await snap();assert.deepEqual(after.encounter,s.encounter);
 await page.locator('.debug-panel summary').click();await page.getByLabel('Show combat zones').check();await page.screenshot({path:out+'/zones.png'});await page.getByLabel('Show combat zones').uncheck();await page.locator('.debug-panel summary').click();
 await page.getByRole('button',{name:'Reset',exact:true}).click();await phase('READY');const reset=await snap();assert.equal(reset.encounter.playerHealth,100);assert.equal(reset.encounter.attackId,0);assert.equal(reset.combat.health,100);
 });
 await check('city plus active enemy frame budget at two resolutions',async()=>{
 for(const [width,height] of [[1280,720],[1920,1080]]){await page.setViewportSize({width,height});await start();await page.waitForTimeout(2500);await page.evaluate(()=>window.__foundation.resetSamples());await page.waitForTimeout(5000);const s=await snap();performanceRuns.push(s);assert(s.p95<=20,JSON.stringify({width,p95:s.p95}));assert(s.calls<150);assert.equal(s.player.recoveries,0);await page.keyboard.press('p');await phase('PAUSED');await page.getByRole('button',{name:'Reset',exact:true}).click();await phase('READY');}
 });
 await check('three natural enemy strikes cause failure; Retry restores health and enemy',async()=>{
 await start();let held='';const deadline=Date.now()+20000;
 while(Date.now()<deadline){const s=await snap();if(s.phase==='ERROR')break;const delta=s.player.position.z-(s.encounter.position.z+4);const key=delta>0.2?'w':delta< -0.2?'s':'';if(key!==held){if(held)await page.keyboard.up(held);if(key)await page.keyboard.down(key);held=key;}await page.waitForTimeout(80);}
 if(held)await page.keyboard.up(held);await phase('ERROR');
 assert.match(await page.getByRole('alert').textContent(),/fell in battle/);await page.screenshot({path:out+'/defeated.png'});
 await page.getByRole('button',{name:'Retry',exact:true}).click();await phase('READY');const s=await snap();assert.equal(s.encounter.playerHealth,100);assert.equal(s.encounter.hitsTaken,0);assert.equal(s.combat.health,100);
 });
 await check('no browser errors',async()=>assert.deepEqual(errors,[]));
}finally{await fs.writeFile(out+'/results.json',JSON.stringify({browser:await browser.version(),checks,errors,performanceRuns,metrics:await snap()},null,2));console.log(JSON.stringify({checks,errors},null,2));await browser.close();}if(checks.some(c=>!c.pass))process.exitCode=1;
