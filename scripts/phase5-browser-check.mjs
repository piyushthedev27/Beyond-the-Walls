import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out=process.env.TEST_OUTPUT||'test-results/phase5-production-debug';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});const page=await browser.newPage({viewport:{width:1280,height:720}});const errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));const snap=()=>page.evaluate(()=>window.__foundation.snapshot());
const phase=p=>page.waitForFunction(p=>document.querySelector('[data-testid=phase]')?.textContent===p,p);
async function check(name,fn){try{await fn();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e)});}}
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4174/');await page.getByRole('button',{name:'Enter test scene'}).click();await phase('READY');await page.getByRole('button',{name:'Start',exact:true}).click();await phase('PLAYING');await page.waitForTimeout(150);
 await check('held ground jump spends no gas',async()=>{await page.keyboard.down('Space');await page.waitForTimeout(200);assert.equal((await snap()).gas.amount,100);await page.keyboard.up('Space');});
 await check('fresh airborne press boosts and spends gas',async()=>{await page.waitForTimeout(50);await page.keyboard.down('Space');await page.waitForTimeout(150);const s=await snap();assert(s.gas.boosting);assert(s.gas.amount<100);await page.screenshot({path:out+'/boost.png'});});
 await check('brake suppresses boost and gas use',async()=>{await page.keyboard.down('Shift');await page.waitForTimeout(50);const gas=(await snap()).gas.amount;await page.waitForTimeout(150);assert.equal((await snap()).gas.amount,gas);assert.equal((await snap()).gas.boosting,false);await page.keyboard.up('Shift');await page.keyboard.up('Space');});
 await check('pause freezes fuel and clears boost input',async()=>{await page.keyboard.press('p');await phase('PAUSED');const gas=(await snap()).gas.amount;await page.waitForTimeout(250);assert.equal((await snap()).gas.amount,gas);await page.waitForTimeout(1100);await page.getByRole('button',{name:'Resume',exact:true}).click();await phase('PLAYING');await page.waitForTimeout(150);assert.equal((await snap()).gas.boosting,false);});
 await check('walk back onto supply pad refills fuel',async()=>{await page.waitForTimeout(800);await page.keyboard.down('s');await page.waitForTimeout(650);await page.keyboard.up('s');await page.waitForTimeout(2600);const s=await snap();assert(s.gas.refilled>0,JSON.stringify(s.player));await page.screenshot({path:out+'/supply.png'});});
 await check('reset restores a full tank',async()=>{await page.keyboard.press('p');await phase('PAUSED');await page.getByRole('button',{name:'Reset',exact:true}).click();await phase('READY');assert.equal((await snap()).gas.amount,100);});
 await check('no page errors',async()=>assert.deepEqual(errors,[]));
}finally{await fs.writeFile(out+'/results.json',JSON.stringify({checks,errors,metrics:await snap()},null,2));console.log(JSON.stringify({checks,errors},null,2));await browser.close();}
if(checks.some(c=>!c.pass))process.exitCode=1;

