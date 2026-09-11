import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url=process.env.TEST_URL||'http://127.0.0.1:4174/';
const out=process.env.TEST_OUTPUT||'test-results/phase4-production-debug';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(8000);
const checks=[],errors=[],warnings=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text());});
const snap=()=>page.evaluate(()=>window.__foundation.snapshot());
const phase=p=>page.waitForFunction(p=>document.querySelector('[data-testid=phase]')?.textContent===p,p);
const attached=s=>s.hook.anchor&&s.rightHook.anchor&&['ATTACHED','TENSIONED','RETRACTING'].includes(s.hook.state)&&['ATTACHED','TENSIONED','RETRACTING'].includes(s.rightHook.state);
async function check(name,body){try{await body();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e)});}}
try{
  await page.goto(url);await page.getByRole('button',{name:'Enter test scene'}).click();await phase('READY');
  await page.mouse.move(640,360);await page.getByRole('button',{name:'Start',exact:true}).focus();await page.keyboard.press('Enter');await phase('PLAYING');
  await page.mouse.move(640,-135);await page.waitForTimeout(150);
  await check('Q then E attach two distinct independently frozen anchors',async()=>{
    await page.keyboard.press('q');await page.waitForTimeout(400);const left=structuredClone((await snap()).hook.anchor);assert(left);
    await page.mouse.move(760,-135);await page.waitForTimeout(120);await page.keyboard.down('e');await page.waitForTimeout(400);await page.keyboard.up('e');
    const s=await snap();assert(attached(s),JSON.stringify(s));assert.deepEqual(s.hook.anchor,left);assert(Math.abs(s.rightHook.anchor.point.x-left.point.x)>1);
    assert.equal(s.hook.launches,1);assert.equal(s.rightHook.launches,1);await page.screenshot({path:out+'/dual-attached.png'});
  });
  await check('R+A reels left only while preserving right length',async()=>{
    const before=await snap();assert(attached(before));await page.keyboard.down('a');await page.keyboard.down('r');await page.waitForTimeout(200);await page.keyboard.up('r');await page.keyboard.up('a');
    const after=await snap();assert(attached(after));assert(after.hook.length<before.hook.length-0.05);assert.equal(after.rightHook.length,before.rightHook.length);
  });
  await check('R+D reels right only while preserving left length',async()=>{
    const before=await snap();await page.keyboard.down('d');await page.keyboard.down('r');await page.waitForTimeout(200);await page.keyboard.up('r');await page.keyboard.up('d');
    const after=await snap();assert(attached(after));assert(after.rightHook.length<before.rightHook.length-0.05);assert.equal(after.hook.length,before.hook.length);
  });
  await check('R reels both within the fixed solve budget',async()=>{
    const before=await snap();await page.keyboard.down('r');await page.waitForTimeout(250);await page.keyboard.up('r');const after=await snap();
    assert(attached(after),JSON.stringify(after));assert(after.hook.length<before.hook.length);assert(after.rightHook.length<before.rightHook.length);assert(after.hook.iterations<=4&&after.rightHook.iterations<=4);assert.equal(after.player.recoveries,0);
    await page.screenshot({path:out+'/dual-reeling.png'});
  });
  await check('pause freezes both cables and releases held reel',async()=>{
    await page.keyboard.down('r');await page.keyboard.press('p');await phase('PAUSED');const before=await snap();assert(attached(before));await page.waitForTimeout(200);
    const paused=await snap();assert.equal(paused.hook.length,before.hook.length);assert.equal(paused.rightHook.length,before.rightHook.length);assert.deepEqual(paused.player.position,before.player.position);
    await page.keyboard.up('r');await page.waitForTimeout(1100);await page.getByRole('button',{name:'Resume',exact:true}).click();await phase('PLAYING');await page.waitForTimeout(100);const after=await snap();assert.equal(after.hook.length,before.hook.length);assert.equal(after.rightHook.length,before.rightHook.length);
  });
  await check('Q releases only left; X clears right; Reset clears both',async()=>{
    const before=await snap();assert(attached(before));await page.keyboard.press('q');await page.waitForTimeout(60);const after=await snap();assert.equal(after.hook.anchor,null);assert.deepEqual(after.rightHook.anchor,before.rightHook.anchor);assert.equal(after.rightHook.length,before.rightHook.length);
    await page.keyboard.press('x');await page.waitForTimeout(60);assert.equal((await snap()).rightHook.anchor,null);await page.keyboard.press('p');await phase('PAUSED');await page.getByRole('button',{name:'Reset',exact:true}).click();await phase('READY');const reset=await snap();assert.equal(reset.hook.launches,0);assert.equal(reset.rightHook.launches,0);
  });
  await check('no browser errors',async()=>assert.deepEqual(errors,[]));
}finally{await fs.writeFile(out+'/results.json',JSON.stringify({url,browser:await browser.version(),checks,errors,warnings,metrics:await snap()},null,2));console.log(JSON.stringify({checks,errors},null,2));await browser.close();}
if(checks.some(c=>!c.pass))process.exitCode=1;
