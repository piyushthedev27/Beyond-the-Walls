import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url = process.env.TEST_URL || 'http://127.0.0.1:4174/';
const out = process.env.TEST_OUTPUT || 'test-results/phase3-production-debug';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE, headless: true });
const page = await browser.newPage({ viewport: { width:1280,height:720 } });
page.setDefaultTimeout(8000); const errors=[], checks=[];
page.on('pageerror', e => errors.push(e.message));
const snap = () => page.evaluate(() => window.__foundation.snapshot());
const phase = p => page.waitForFunction(p => document.querySelector('[data-testid=phase]')?.textContent === p,p);
async function check(name, body) { try { await body(); checks.push({name,pass:true}); } catch(e) { checks.push({name,pass:false,error:String(e)}); } }
try {
  await page.goto(url); await page.getByRole('button',{name:'Enter test scene'}).click(); await phase('READY');
  await page.getByRole('button',{name:'Start',exact:true}).click(); await phase('PLAYING');
  await check('aim at overhead beam using actual mouse input', async () => {
    await page.mouse.move(640,360); await page.waitForTimeout(50); let found=false;
    const initial=await snap(); const mx=640+initial.player.yaw/0.002; const my=360+(0.2-initial.player.pitch)/0.002; await page.mouse.move(mx,my); await page.waitForTimeout(50);
    for(let i=1;i<=48;i++) {
      await page.mouse.move(mx,my-i*15); await page.waitForTimeout(35);
      const s=await snap(); if(s.hook.candidate?.point.y>7) {found=true;break;}
    }
    assert(found,JSON.stringify(await snap()));
  });
  await check('Q launches, travels and attaches once', async () => {
    await page.keyboard.down('q'); await page.waitForTimeout(500); await page.keyboard.up('q');
    const s=await snap(); assert(['ATTACHED','TENSIONED'].includes(s.hook.state),JSON.stringify(s.hook)); assert.equal(s.hook.launches,1);
    await page.screenshot({path:out+'/attached.png'});
  });
  await check('R shortens cable and raises the player', async () => {
    const before=await snap(); await page.keyboard.down('r'); await page.waitForTimeout(600); await page.keyboard.up('r');
    const after=await snap(); assert(after.hook.anchor, JSON.stringify(after.hook)); assert(after.hook.length<before.hook.length-1); assert(after.player.position.y>before.player.position.y+0.3,JSON.stringify({before:before.player,after:after.player,hook:after.hook}));
    assert(after.hook.iterations<=4); assert.equal(after.player.recoveries,0); await page.screenshot({path:out+'/reeling.png'});
  });
  await check('brake prevents reeling',async()=>{
    await page.keyboard.down('Shift'); const before=await snap(); assert(before.hook.anchor); await page.keyboard.down('r'); await page.waitForTimeout(200); await page.keyboard.up('r'); await page.keyboard.up('Shift');
    assert(Math.abs((await snap()).hook.length-before.hook.length)<0.001);
  });
  await check('pause freezes an attached rope and resume clears reel',async()=>{
    await page.keyboard.down('r'); await page.keyboard.press('p'); await phase('PAUSED'); const before=await snap(); assert(before.hook.anchor);
    await page.waitForTimeout(250); assert.deepEqual((await snap()).player.position,before.player.position); assert.equal((await snap()).hook.length,before.hook.length);
    await page.keyboard.up('r'); await page.waitForTimeout(1100); await page.getByRole('button',{name:'Resume',exact:true}).click(); await phase('PLAYING');
    await page.waitForTimeout(150); assert.equal((await snap()).hook.length,before.hook.length);
  });
  await check('X releases and reset clears the hook',async()=>{
    await page.keyboard.press('x'); await page.waitForTimeout(80); assert.equal((await snap()).hook.anchor,null);
    await page.keyboard.press('p'); await phase('PAUSED'); await page.getByRole('button',{name:'Reset',exact:true}).click(); await phase('READY');
    assert.equal((await snap()).hook.anchor,null); assert.equal((await snap()).hook.launches,0);
  });
  await check('no browser errors',async()=>assert.deepEqual(errors,[]));
} finally {
  await fs.writeFile(out+'/results.json',JSON.stringify({checks,errors,metrics:await snap()},null,2)); console.log(JSON.stringify({checks,errors},null,2)); await browser.close();
}
if(checks.some(c=>!c.pass)) process.exitCode=1;





