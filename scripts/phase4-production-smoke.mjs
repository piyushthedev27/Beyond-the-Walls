import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out='test-results/phase4-production';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1280,height:720}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
const status=()=>page.getByTestId('hook-status').textContent();
try{
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:4175/');await page.getByRole('button',{name:'Enter test scene'}).click();
  await page.waitForFunction(()=>document.querySelector('[data-testid=phase]')?.textContent==='READY');
  await page.mouse.move(640,360);await page.getByRole('button',{name:'Start',exact:true}).focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-testid=phase]')?.textContent==='PLAYING');await page.mouse.move(640,-135);await page.waitForTimeout(150);
  await page.keyboard.down('q');await page.keyboard.down('e');await page.keyboard.up('q');await page.keyboard.up('e');await page.waitForTimeout(500);
  assert.match(await status(),/L: (ATTACHED|TENSIONED).*R: (ATTACHED|TENSIONED)/);
  await page.keyboard.down('r');await page.waitForTimeout(300);assert.match(await status(),/L: RETRACTING.*R: RETRACTING/);await page.keyboard.up('r');
  await page.screenshot({path:out+'/dual-reeling.png'});await page.keyboard.press('e');await page.waitForTimeout(100);
  assert.match(await status(),/L: (ATTACHED|TENSIONED).*R: Released/);await page.keyboard.press('x');await page.waitForTimeout(100);assert.match(await status(),/L: Released.*R: Released/);
  assert.equal(await page.evaluate(()=>typeof window.__foundation),'undefined');assert.deepEqual(errors,[]);
  await fs.writeFile(out+'/results.json',JSON.stringify({pass:true,checks:['both attach','both reel','E releases right only','X releases both','no diagnostics','no errors'],errors},null,2));console.log('Phase 4 ordinary production smoke: PASS');
}finally{await browser.close();}
