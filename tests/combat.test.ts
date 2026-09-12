import { expect,it } from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import { DummyCombat,bladePose,segmentBox,dummyZones,combatConfig,type CombatHost } from '../src/game/DummyCombat';
import { createPlayerSimulation,controls,type PlayerSimulation,type Vec } from '../src/game/PlayerSimulation';
import { FoundationRuntime } from '../src/game/runtime';
const dt=1/60;
function place(s:PlayerSimulation,p:Vec){s.position={...p};s.previous={...p};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(p);s.world.step();}
function slash(s:PlayerSimulation,yaw=0){const c=controls();c.yaw=yaw;c.attack=true;for(let i=0;i<36;i++)s.step(dt,c);}
const host=():CombatHost=>({previous:{x:0,y:0.92,z:1.65},position:{x:0,y:0.92,z:1.65},velocity:{x:0,y:0,z:0},ray:()=>null});
it('attack uses 9 windup, 8 active and 18 recovery ticks; busy presses never queue',()=>{
 const c=new DummyCombat(),h=host();h.position.z=h.previous.z=10;
 c.step(h,true,0);expect(c.state).toBe('WINDUP');expect(c.durability).toBe(95);
 for(let i=1;i<9;i++)c.step(h,true,0);expect(c.state).toBe('ACTIVE');expect(c.attackId).toBe(1);
 for(let i=0;i<8;i++)c.step(h,true,0);expect(c.state).toBe('RECOVERY');
 for(let i=0;i<18;i++)c.step(h,false,0);expect(c.state).toBe('READY');expect(c.damageEvents).toBe(0);expect(c.durability).toBe(95);
});
it('rear nape accepts a stationary attack and deduplicates both blades across every active tick',async()=>{
 const s=await createPlayerSimulation('combat');try{place(s,{x:0,y:0.92,z:1.65});slash(s);expect(s.combat.health).toBe(60);expect(s.combat.damageEvents).toBe(1);expect(s.combat.feedback).toContain('Nape');expect(s.recoveries).toBe(0);}finally{s.dispose();}
});
it('nearby target takes no windup damage and busy clicks do not create a second attack',()=>{
 const c=new DummyCombat(),h=host();for(let i=0;i<9;i++)c.step(h,i===0,0);expect(c.health).toBe(100);
 for(let i=0;i<26;i++)c.step(h,true,0);expect(c.health).toBe(60);expect(c.attackId).toBe(1);expect(c.damageEvents).toBe(1);
});
it('rotating blades hit between the authored start and end poses',()=>{
 const c=new DummyCombat(),h=host();h.position.z=h.previous.z=2.3;
 for(const side of [-1,1])for(const progress of [0,1]){const b=bladePose(h.position,Math.PI,side,progress,1);expect(segmentBox(b.base,b.tip,dummyZones.nape.center,dummyZones.nape.half,0.04)).toBeNull();}
 for(let i=0;i<35;i++)c.step(h,i===0,0);expect(c.damageEvents).toBe(1);expect(c.lastDamage).toBe(40);
});
it('front hits body and cannot finish; rear nape can finish exactly once',async()=>{
 const s=await createPlayerSimulation('combat');try{place(s,{x:0,y:0.92,z:-1.65});slash(s,Math.PI);expect(s.combat.health).toBe(95);s.combat.health=3;slash(s,Math.PI);expect(s.combat.health).toBe(1);place(s,{x:0,y:0.92,z:1.65});slash(s);expect(s.combat.health).toBe(0);expect(s.combat.defeats).toBe(1);slash(s);expect(s.combat.defeats).toBe(1);expect(s.combat.damageEvents).toBe(3);}finally{s.dispose();}
});
it('real wall between the weapon and nape blocks damage',async()=>{
 const s=await createPlayerSimulation('combat');try{place(s,{x:0,y:0.92,z:1.65});s.world.createCollider(RAPIER.ColliderDesc.cuboid(2,2,0.025).setTranslation(0,2,0.95));s.world.step();slash(s);expect(s.combat.health).toBe(100);expect(s.combat.damageEvents).toBe(0);}finally{s.dispose();}
});
it('a thin wall immediately in front of the nape is not ignored as a contact tolerance',async()=>{
 const s=await createPlayerSimulation('combat');try{place(s,{x:0,y:0.92,z:1.65});s.world.createCollider(RAPIER.ColliderDesc.cuboid(2,2,0.015).setTranslation(0,2,0.7));s.world.step();slash(s);expect(s.combat.health).toBe(100);}finally{s.dispose();}
});
it('reset in every attack phase prevents stale damage on the replacement dummy',async()=>{
 for(const ticks of [2,10,20]){const s=await createPlayerSimulation('combat');try{const c=controls();c.attack=true;for(let i=0;i<ticks;i++)s.step(dt,c);s.reset();place(s,{x:0,y:0.92,z:1.65});for(let i=0;i<40;i++)s.step(dt,controls());expect(s.combat.health).toBe(100);expect(s.combat.damageEvents).toBe(0);expect(s.combat.attackId).toBe(0);expect(s.combat.durability).toBe(100);}finally{s.dispose();}}
});
it('swept blade catches a 60 m/s vertical crossing missed by both endpoint poses',()=>{
 const c=new DummyCombat(),h=host();h.position.z=h.previous.z=10;for(let i=0;i<9;i++)c.step(h,i===0,0);
 h.previous={x:0,y:0.8,z:2.1};h.position={x:0,y:1.8,z:2.1};h.velocity={x:0,y:60,z:0};
 for(const side of [-1,1])for(const [root,p] of [[h.previous,0],[h.position,1/8]] as const){const blade=bladePose(root,Math.PI,side,p,c.attackId);expect(segmentBox(blade.base,blade.tip,dummyZones.nape.center,dummyZones.nape.half,0.04)).toBeNull();}
 c.step(h,false,0);expect(c.damageEvents).toBe(1);expect(c.lastDamage).toBeGreaterThanOrEqual(40);expect(c.samples).toBeLessThanOrEqual(combatConfig.maxSamples+1);
});
it('relative approach bonus is bounded, retreat still allows base damage',()=>{
 for(const speed of [-60,0,30,60,1000]){const c=new DummyCombat(),h=host();h.velocity.z=-speed;for(let i=0;i<18;i++)c.step(h,i===0,0);expect(c.lastDamage).toBeGreaterThanOrEqual(40);expect(c.lastDamage).toBeLessThanOrEqual(60);if(speed<=0)expect(c.lastDamage).toBe(40);}
});
it('last positive blade amount allows one attack, empty blades block further attacks',()=>{
 const c=new DummyCombat(),h=host();c.durability=0.1;for(let i=0;i<35;i++)c.step(h,i===0,0);expect(c.durability).toBe(0);c.step(h,true,0);expect(c.attackId).toBe(1);expect(c.feedback).toContain('empty');c.refill();expect(c.durability).toBe(100);
});
it('supply restores blades after two stationary seconds; movement interrupts and traversal stays free',async()=>{
 const s=await createPlayerSimulation('combat');try{place(s,{x:0,y:0.92,z:6});s.combat.durability=0;for(let i=0;i<60;i++)s.step(dt,controls());expect(s.combat.durability).toBe(0);const c=controls();c.x=1;for(let i=0;i<10;i++)s.step(dt,c);expect(s.position.x).toBeGreaterThan(0);expect(s.supplyHoldSeconds).toBe(0);for(let i=0;i<150;i++)s.step(dt,controls());expect(s.combat.durability).toBe(100);}finally{s.dispose();}
});
it('pause freezes attack age and reset clears attack, target and durability state',async()=>{
 const s=await createPlayerSimulation('combat'),r=new FoundationRuntime();try{r.simulation=s;r.ready(r.beginLoad());r.start();r.input.attack=true;r.advance(0);for(let i=0;i<11;i++)r.advance(dt);expect(s.combat.state).toBe('ACTIVE');r.pause();const age=s.combat.age;r.advance(30);expect(s.combat.age).toBe(age);r.reset();expect(s.combat.state).toBe('READY');expect(s.combat.health).toBe(100);expect(s.combat.durability).toBe(100);expect(s.combat.attackId).toBe(0);}finally{s.dispose();}
});
it('interrupt clears live windows in all attack phases and nonfinite motion is rejected',()=>{
 for(const ticks of [2,10,20]){const c=new DummyCombat(),h=host();h.position.z=h.previous.z=10;for(let i=0;i<ticks;i++)c.step(h,i===0,0);c.interrupt();h.position.z=h.previous.z=1.4;for(let i=0;i<30;i++)c.step(h,false,0);expect(c.damageEvents).toBe(0);expect(c.state).toBe('READY');}
 const c=new DummyCombat(),h=host();h.velocity.x=NaN;c.step(h,true,0);expect(c.durability).toBe(100);expect(c.damageEvents).toBe(0);
});
it('distant attacks do no zone sweep work and dummy cannot accept grapple anchors',async()=>{
 const s=await createPlayerSimulation('combat');try{const hit=s.ray({x:0,y:1,z:3},{x:0,y:0,z:-1},5);expect(hit).not.toBeNull();expect(s.validAnchor(hit!.id)).toBe(false);place(s,{x:10,y:0.92,z:10});const c=controls();c.attack=true;let samples=0;for(let i=0;i<35;i++){s.step(dt,c);samples+=s.combat.samples;}expect(samples).toBe(0);}finally{s.dispose();}
});
it('safety recovery discards a queued attack edge',async()=>{
 const s=await createPlayerSimulation('combat');try{const c=controls();c.attack=true;s.position.x=NaN;s.step(dt,c);expect(c.attack).toBe(false);s.step(dt,c);expect(s.combat.state).toBe('READY');expect(s.combat.durability).toBe(100);expect(s.recoveries).toBe(1);}finally{s.dispose();}
});

