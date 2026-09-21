import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const out=process.env.TEST_OUTPUT??'test-results/phase10-success-fixture';await fs.mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE}),page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:4176/');await page.getByRole('button',{name:'Play mission'}).click();await page.getByRole('button',{name:'Start',exact:true}).click();await page.waitForFunction(()=>window.__foundation.snapshot().phase==='PLAYING');
 // Explicit development-only elevated support fixture. No health, damage or result writes.
 await page.evaluate(async()=>{
 const {runtime:r}=await import('/src/game/runtime.ts');const source=await(await fetch('/src/game/PlayerSimulation.ts')).text();const match=source.match(/from +["']([^"']*dimforge[^"']*)["']/);if(!match)throw Error('Rapier module URL not found');const mod=await import(match[1]);const R=mod.default??mod;const s=r.simulation;
 s.world.createCollider(R.ColliderDesc.cuboid(12,0.2,7).setTranslation(0,11.5,-61));s.world.step();
 });
 for(let a=0;a<3;a++){
 await page.evaluate(async()=>{const {runtime:r}=await import('/src/game/runtime.ts');const {toWorld}=await import('/src/game/GiantEncounter.ts');const s=r.simulation;s.position=toWorld({x:0,y:12.62,z:3.2},s.giant.position,s.giant.yaw);s.previous={...s.position};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(s.position);s.world.step();r.input.yaw=s.giant.yaw;r.input.pitch=0;});
 await page.waitForTimeout(120);
 if(a===0){await page.mouse.down({button:'right'});await page.mouse.up({button:'right'});await page.waitForFunction(()=>window.__foundation.snapshot().assist.napeVisible);await page.screenshot({path:out+'/nape-lock.png'});}
 await page.mouse.down();await page.mouse.up();await page.waitForTimeout(700);
 }
 await page.waitForFunction(()=>window.__foundation.snapshot().mission.gateEnabled);assert.equal((await page.evaluate(()=>window.__foundation.snapshot())).combat.events,3);assert.match(await page.getByTestId('objective').textContent(),/Reach the north gate/);await page.screenshot({path:out+'/gate-enabled.png'});
 await page.evaluate(async()=>{const {runtime:r}=await import('/src/game/runtime.ts');const s=r.simulation;s.position={x:0,y:0.92,z:-70};s.previous={...s.position};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(s.position);s.world.step();r.input.yaw=0;r.input.pitch=0.2;});
 await page.keyboard.down('w');await page.waitForFunction(()=>window.__foundation.snapshot().phase==='MISSION_COMPLETE');await page.keyboard.up('w');assert.match(await page.getByTestId('mission-results').textContent(),/Successful attacks3/);await page.screenshot({path:out+'/results.png'});
 await page.waitForTimeout(900);assert.equal((await page.evaluate(()=>window.__foundation.snapshot())).feedback.audioLoops,0);assert.equal(await page.evaluate(async()=>{const {runtime}=await import('/src/game/runtime.ts');return runtime.feedback.events.filter(e=>e.kind==='complete').length;}),1);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('odm-best-v1')));assert(saved.seconds>0);await page.getByRole('button',{name:'Replay',exact:true}).click();await page.waitForFunction(()=>window.__foundation.snapshot().phase==='READY');const s=await page.evaluate(()=>window.__foundation.snapshot());assert.equal(s.combat.health,100);assert.equal(s.mission.result,null);assert.equal(s.mission.countdown,180);assert.deepEqual(errors,[]);
 await fs.writeFile(out+'/results.json',JSON.stringify({pass:true,fixture:'Development elevated platform and landing setup; real three mouse attacks, physical damage, keyboard extraction and Replay. No health or result mutation.',checks:['visible rear nape marker','three physical nape contacts','gate objective changes','keyboard extraction','success results','best saved','replay resets'],errors},null,2));console.log('Phase 10 success fixture: PASS');
}finally{await browser.close();}
