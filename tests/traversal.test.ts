import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FollowCamera, defaultCameraSettings, softAccelerationScale } from '../src/game/FollowCamera';
import { createPlayerSimulation, controls } from '../src/game/PlayerSimulation';
import { FixedClock } from '../src/game/FixedClock';
const root={x:0,y:0.92,z:3},zero={x:0,y:0,z:0};
it('comfort and reduced motion lock a user-selected FOV',()=>{const rig=new FollowCamera(),settings=defaultCameraSettings();settings.baseFov=72;rig.update(root,{x:50,y:0,z:0},0,0,1/60,0,settings,()=>1);expect(rig.fov).toBe(72);settings.dynamicFov=true;settings.reducedMotion=true;rig.update(root,{x:50,y:0,z:0},0,0,1/60,0,settings,()=>1);expect(rig.fov).toBe(72);});
it('dynamic FOV is smooth and bounded',()=>{const rig=new FollowCamera(),settings=defaultCameraSettings();settings.dynamicFov=true;rig.update(root,{x:60,y:0,z:0},0,0,1/60,0,settings,()=>1);expect(rig.fov).toBeGreaterThan(65);expect(rig.fov).toBeLessThan(67);for(let i=0;i<300;i++)rig.update(root,{x:60,y:0,z:0},0,0,1/60,0,settings,()=>1);expect(rig.fov).toBeLessThanOrEqual(82);});
it('camera retracts immediately and extends gradually',()=>{const rig=new FollowCamera(),settings=defaultCameraSettings();let query=0;rig.update(root,zero,0,0,1/60,0,settings,()=>++query%2?1:0.2);expect(rig.boom).toBe(1);rig.update(root,zero,0,0,1/60,0,settings,()=>1);expect(rig.boom).toBeGreaterThan(1);expect(rig.boom).toBeLessThan(2);expect(rig.queries).toBe(2);});
it('restart clears obstructed history and teleports the camera with the player',()=>{const rig=new FollowCamera(),settings=defaultCameraSettings();rig.update(root,zero,0,0,1/60,0,settings,()=>0.1);rig.update({x:10,y:4,z:10},zero,0,0,1/60,1,settings,()=>1);expect(rig.boom).toBe(5);expect(rig.position.x).toBeCloseTo(10.7);});
it('FOV smoothing matches at 30/60/144 FPS for constant speed',()=>{const fovs=[];for(const fps of [30,60,144]){const rig=new FollowCamera(),settings=defaultCameraSettings();settings.dynamicFov=true;for(let i=0;i<fps*2;i++)rig.update(root,{x:20,y:0,z:0},0,0,1/fps,0,settings,()=>1);fovs.push(rig.fov);}expect(fovs[0]).toBeCloseTo(fovs[1],8);expect(fovs[1]).toBeCloseTo(fovs[2],8);});
it('soft acceleration fades between normal and safety speeds',()=>{expect(softAccelerationScale(30)).toBe(1);expect(softAccelerationScale(47.5)).toBe(0.5);expect(softAccelerationScale(60)).toBe(0);});
it('real sphere sweeps prevent a shoulder pivot entering the thin wall',async()=>{const sim=await createPlayerSimulation();try{const rig=new FollowCamera(),settings=defaultCameraSettings();const p={x:0,y:2,z:-8.5};rig.update(p,zero,Math.PI,0,1/30,0,settings,(a,b)=>sim.cameraDistance(a,b));expect(rig.position.z).toBeGreaterThan(-8.76);expect(rig.queries).toBe(2);}finally{sim.dispose();}});
it('real practice route completes at 30/60/144 render FPS without recovery',async()=>{
 const results=[];
 for(const fps of [30,60,144]){
  const sim=await createPlayerSimulation(),clock=new FixedClock(),input=controls(),rig=new FollowCamera(),settings=defaultCameraSettings();clock.setRunning(true);clock.advance(0);let frames=0;
  try{
   for(;frames<fps*30 && !sim.route.complete;frames++){
    clock.advance(1/fps,dt=>{
     input.x=input.z=0;input.reel=input.cancel=input.boostHeld=input.brake=false;input.hook=input.hookRight=false;input.pitch=-0.7;input.yaw=0;
     const point={x:sim.route.stage===3?2:0,y:9,z:-4};sim.aimOrigin={x:sim.position.x,y:sim.position.y+0.6,z:sim.position.z};const d=Math.hypot(point.x-sim.aimOrigin.x,point.y-sim.aimOrigin.y,point.z-sim.aimOrigin.z);sim.aimDirection={x:(point.x-sim.aimOrigin.x)/d,y:(point.y-sim.aimOrigin.y)/d,z:(point.z-sim.aimOrigin.z)/d};
     switch(sim.route.stage){case 0:input.jump=sim.grounded;break;case 1:input.hook=['IDLE','AIMING'].includes(sim.hook.state);break;case 2:input.reel=true;break;case 3:input.hookRight=['IDLE','AIMING'].includes(sim.hookRight.state);break;case 4:input.boostHeld=true;break;case 5:input.cancel=true;break;case 6:input.brake=true;break;case 7:{const dx=-sim.position.x,dz=6-sim.position.z,len=Math.hypot(dx,dz);if(len>0.4){input.x=dx/len;input.z=-dz/len;}break;}}
     sim.step(dt,input);
    });
    rig.update(sim.position,sim.velocity,input.yaw,input.pitch,1/fps,0,settings,(a,b)=>sim.cameraDistance(a,b));
   }
   expect(sim.route.complete,JSON.stringify({fps,stage:sim.route.stage,p:sim.position,gas:sim.gas.amount,hook:sim.hook.state})).toBe(true);expect(sim.recoveries).toBe(0);expect(sim.penetration).toBeLessThan(0.02);results.push({fps,p:{...sim.position},gas:sim.gas.amount,ticks:clock.ticks,recoveries:sim.recoveries,complete:sim.route.complete});
  }finally{sim.dispose();}
 }
 mkdirSync('test-results/phase6-route',{recursive:true});writeFileSync('test-results/phase6-route/results.json',JSON.stringify(results,null,2));
 expect(results[0].gas).toBe(100);expect(Math.hypot(results[0].p.x-results[2].p.x,results[0].p.y-results[2].p.y,results[0].p.z-results[2].p.z)).toBeLessThan(0.05);
});

it('camera remains clear under the ceiling and across rapid direction changes',async()=>{
 const sim=await createPlayerSimulation();try{const rig=new FollowCamera(),settings=defaultCameraSettings();for(const yaw of [0,Math.PI,-Math.PI/2,Math.PI/2])for(const pitch of [-1.3,0,1.3]){
  rig.update({x:-6,y:0.92,z:-3},zero,yaw,pitch,1/30,0,settings,(a,b)=>sim.cameraDistance(a,b));
  expect(sim.cameraDistance(rig.position,zero)).toBe(1);expect(Object.values(rig.position).every(Number.isFinite)).toBe(true);
 }}finally{sim.dispose();}
});
it('close obstruction hides the player without affecting simulation',()=>{const rig=new FollowCamera(),settings=defaultCameraSettings();let n=0;rig.update(root,zero,0,0,1/60,0,settings,()=>++n===1?1:0);expect(rig.fadePlayer).toBe(true);expect(rig.boom).toBe(0);});
it('landing compression decays and reset clears it',async()=>{const sim=await createPlayerSimulation();try{const input=controls();sim.position={x:0,y:2,z:3};sim.collider.setTranslation(sim.position);sim.world.step();sim.velocity.y=-8;let peak=0;for(let i=0;i<120;i++){sim.step(1/60,input);peak=Math.max(peak,sim.landingCompression);}expect(peak).toBeGreaterThan(0);expect(sim.landingCompression).toBeLessThan(0.001);sim.reset();expect(sim.landingCompression).toBe(0);}finally{sim.dispose();}});
