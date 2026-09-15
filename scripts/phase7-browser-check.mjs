import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out=process.env.TEST_OUTPUT||'test-results/phase7-production-debug';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(30000);
const errors=[],warnings=[],checks=[],performanceRuns=[],resources=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text());});
const snap=()=>page.evaluate(()=>window.__foundation.snapshot());
const phase=p=>page.waitForFunction(p=>document.querySelector('[data-testid=phase]')?.textContent===p,p);
async function check(name,body){try{await body();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e)});}}
let mx=640,my=360;
async function look(yaw,pitch){const s=await snap();mx-=(yaw-s.player.yaw)/0.002;my+=(pitch-s.player.pitch)/0.002;await page.mouse.move(mx,my);await page.waitForTimeout(120);}
async function start(){await page.waitForTimeout(1100);await page.mouse.move(640,360);mx=640;my=360;await page.getByRole('button',{name:'Start',exact:true}).focus();await page.keyboard.press('Enter');await phase('PLAYING');}
async function reset(){if((await snap()).phase==='PLAYING'){await page.keyboard.press('p');await phase('PAUSED');}await page.getByRole('button',{name:'Reset',exact:true}).click();await phase('READY');}
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4174/');await page.getByRole('button',{name:'Enter city',exact:false}).click();await phase('READY');
 await check('city loads at courtyard with route signs',async()=>{assert.equal((await snap()).level,'city');assert.equal((await snap()).player.position.z,14);await page.screenshot({path:out+'/courtyard.png'});});
 await start();
 await check('real mouse aim launches two city hooks and reels upward',async()=>{
  await look(0.16,-0.86);assert((await snap()).hook.candidate);await page.keyboard.press('q');await page.waitForTimeout(250);
  await look(-0.1,-0.86);await page.keyboard.press('e');await page.waitForTimeout(250);const before=await snap();assert(before.hook.anchor&&before.rightHook.anchor);
  await page.keyboard.down('r');await page.waitForTimeout(2000);await page.keyboard.up('r');const after=await snap();assert(after.player.position.y>5,JSON.stringify(after.player));assert(after.gas.amount<100);assert.equal(after.player.recoveries,0);
  await look(0,0.15);await page.screenshot({path:out+'/roof-traversal.png'});
 });
 await check('pause and reset preserve the city and clear hooks',async()=>{await page.keyboard.press('p');await phase('PAUSED');const before=await snap();await page.waitForTimeout(200);assert.equal((await snap()).gas.amount,before.gas.amount);await reset();const s=await snap();assert.equal(s.level,'city');assert.equal(s.player.position.z,14);assert.equal(s.hook.anchor,null);assert.equal(s.rightHook.anchor,null);});
 await check('ground street reaches plaza and inactive extraction gate',async()=>{await start();await page.keyboard.down('w');await page.waitForTimeout(12700);await page.keyboard.up('w');await page.waitForTimeout(350);const s=await snap();assert(s.player.position.z<-72,JSON.stringify(s.player));assert.equal(s.player.recoveries,0);assert.match(await page.getByTestId('route-status').textContent(),/inactive/);await page.screenshot({path:out+'/extraction-gate.png'});});
 await check('city frame and draw budgets at both desktop sizes',async()=>{
  for(const [width,height] of [[1280,720],[1920,1080]]){await reset();await page.setViewportSize({width,height});await start();await page.waitForTimeout(2000);await page.evaluate(()=>window.__foundation.resetSamples());await page.waitForTimeout(3000);const s=await snap();performanceRuns.push(s);assert(s.p95<=20,JSON.stringify({width,p95:s.p95}));assert(s.calls<=150);assert(s.triangles<250000);assert.equal(s.camera.queries,2);}
 });
 await check('ten city reloads keep one owner and plateau renderer resources',async()=>{
  for(let i=0;i<10;i++){if((await snap()).phase==='PLAYING'){await page.keyboard.press('p');await phase('PAUSED');}await page.getByRole('button',{name:'Main menu',exact:true}).click();await page.getByRole('button',{name:'Enter city',exact:false}).click();await phase('READY');await page.waitForTimeout(120);const s=await snap();assert.equal(s.coordinators,1);assert.equal(s.inputBindings,1);resources.push({geometries:s.geometries,textures:s.textures});}assert.deepEqual(resources[9],resources[5]);
 });
 await check('no browser errors',async()=>assert.deepEqual(errors,[]));
}finally{await fs.writeFile(out+'/results.json',JSON.stringify({browser:await browser.version(),checks,errors,warnings,performanceRuns,resources},null,2));console.log(JSON.stringify({checks,errors},null,2));await browser.close();}
if(checks.some(c=>!c.pass))process.exitCode=1;
