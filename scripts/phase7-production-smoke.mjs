import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out='test-results/phase7-production';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto('http://127.0.0.1:4175/');await page.getByRole('button',{name:'Enter city'}).click();await page.getByRole('button',{name:'Start',exact:true}).waitFor();
 await page.screenshot({path:out+'/city-ready.png'});await page.getByRole('button',{name:'Start',exact:true}).click();
 await page.keyboard.down('w');await page.waitForTimeout(1600);await page.keyboard.up('w');
 await page.keyboard.press('Space');await page.waitForTimeout(120);await page.keyboard.down('Space');await page.waitForTimeout(180);assert.match(await page.getByTestId('gas-status').textContent(),/BOOST/);await page.keyboard.up('Space');
 await page.screenshot({path:out+'/city-playing.png'});await page.keyboard.press('p');
 const gas=await page.getByTestId('gas-status').textContent();await page.waitForTimeout(300);assert.equal(await page.getByTestId('gas-status').textContent(),gas);
 await page.getByRole('button',{name:'Reset',exact:true}).click();assert.equal(await page.evaluate(()=>typeof window.__foundation),'undefined');assert.equal(await page.getByText('Diagnostics',{exact:false}).count(),0);assert.deepEqual(errors,[]);
 await fs.writeFile(out+'/results.json',JSON.stringify({pass:true,checks:['city loads','movement and airborne boost','pause freezes gas','reset works','diagnostics absent','no console errors'],errors},null,2));console.log('Phase 7 ordinary production: PASS');
}finally{await browser.close();}
