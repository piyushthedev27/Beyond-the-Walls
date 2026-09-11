import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1280,height:720}}); const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const out='test-results/phase3-production'; await fs.mkdir(out,{recursive:true});
try {
  await page.goto('http://127.0.0.1:4175/'); await page.getByRole('button',{name:'Enter test scene'}).click();
  await page.waitForFunction(()=>document.querySelector('[data-testid=phase]')?.textContent==='READY');
  await page.mouse.move(640,360); await page.getByRole('button',{name:'Start',exact:true}).focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-testid=phase]')?.textContent==='PLAYING');
  await page.mouse.move(640,-135); await page.waitForTimeout(250);
  assert.equal(await page.evaluate(()=>typeof window.__foundation),'undefined');
  assert.match(await page.getByTestId('hook-status').textContent(),/AIMING/);
  await page.keyboard.press('q'); await page.waitForTimeout(500); assert.match(await page.getByTestId('hook-status').textContent(),/ATTACHED|TENSIONED/);
  await page.keyboard.down('r'); await page.waitForTimeout(400); assert.match(await page.getByTestId('hook-status').textContent(),/RETRACTING/);
  await page.keyboard.up('r'); await page.screenshot({path:out+'/reeling.png'});
  await page.keyboard.press('x'); await page.waitForTimeout(150); assert.doesNotMatch(await page.getByTestId('hook-status').textContent(),/ATTACHED|TENSIONED|RETRACTING/);
  assert.deepEqual(errors,[]); await fs.writeFile(out+'/results.json',JSON.stringify({pass:true,checks:['diagnostics absent','aim','attach','reel','release','no errors'],errors},null,2));
  console.log('Production single-grapple smoke: PASS');
} finally {await browser.close();}
