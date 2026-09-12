import { it,expect } from 'vitest';
import { mkdirSync,writeFileSync } from 'node:fs';
import { createPlayerSimulation,controls,type PlayerSimulation,type Vec } from '../src/game/PlayerSimulation';
import { cityRoutes,cityAnchors,routeStations,cityLocation,cityParts } from '../src/game/CityLayout';
import { FollowCamera,defaultCameraSettings } from '../src/game/FollowCamera';
const dt=1/60;
function place(s:PlayerSimulation,p:Vec){s.position={...p};s.previous={...p};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(p);s.world.step();}
function aim(s:PlayerSimulation,p:Vec){s.aimOrigin={...s.position};const d=Math.hypot(p.x-s.position.x,p.y-s.position.y,p.z-s.position.z);s.aimDirection={x:(p.x-s.position.x)/d,y:(p.y-s.position.y)/d,z:(p.z-s.position.z)/d};}
function walk(s:PlayerSimulation,x:number,z:number){const c=controls();let ticks=0;for(;ticks<2400;ticks++){const dx=x-s.position.x,dz=z-s.position.z,d=Math.hypot(dx,dz);if(d<0.3)break;c.x=dx/d;c.z=-dz/d;s.step(dt,c);}expect(ticks,JSON.stringify(s.position)).toBeLessThan(2400);for(let i=0;i<25;i++)s.step(dt,controls());}
it('each handoff exposes two eligible anchors within 40 m with launcher LOS and camera clearance',async()=>{
 const s=await createPlayerSimulation('city');const evidence=[];try{
 for(const r of cityRoutes)for(const [i] of routeStations.entries()){
  const origin={x:r.x,y:i?r.height-3:0.92,z:i?routeStations[i-1]:12};
  for(const a of cityAnchors.filter(a=>a.route===r.id&&a.index===i)){
   const d=Math.hypot(a.point.x-origin.x,a.point.y-origin.y,a.point.z-origin.z);expect(d).toBeLessThanOrEqual(40);
   const ray=s.ray(origin,{x:(a.point.x-origin.x)/d,y:(a.point.y-origin.y)/d,z:(a.point.z-origin.z)/d},d+0.05);
   expect(ray,a.id).not.toBeNull();expect(s.validAnchor(ray!.id),a.id).toBe(true);expect(Math.abs(ray!.distance-d),a.id).toBeLessThan(0.08);
   evidence.push({anchor:a.id,distance:d,visible:true});
  }
  const rig=new FollowCamera();rig.update(origin,{x:0,y:0,z:0},0,0.2,dt,0,defaultCameraSettings(),(a,b)=>s.cameraDistance(a,b));
  expect(s.cameraDistance(rig.position,{x:0,y:0,z:0})).toBe(1);
 }
 mkdirSync('test-results/phase7-layout',{recursive:true});writeFileSync('test-results/phase7-layout/anchors.json',JSON.stringify(evidence,null,2));
 }finally{s.dispose();}
});
it('all three routes traverse with single and dual hooks, then return on foot with zero gas',async()=>{
 const results=[];
 for(const r of cityRoutes)for(const dual of [false,true]){
 const s=await createPlayerSimulation('city'),rig=new FollowCamera();try{
  walk(s,0,12);walk(s,r.x,12);let peak=0,launches=0,bothTicks=0;
  for(const [index,z] of routeStations.entries()){
   s.grapples.release('Route handoff');let reached=false;
   for(let tick=0;tick<1200;tick++){
    const c=controls();c.reel=true;
    const side=dual&&s.hook.attached?1:-1;
    aim(s,{x:r.x+side*2,y:r.height-0.3,z});
    if(['IDLE','AIMING'].includes(s.hook.state))c.hook=true;
    if(dual&&s.hook.attached&&['IDLE','AIMING'].includes(s.hookRight.state))c.hookRight=true;
    s.step(dt,c);peak=Math.max(peak,s.position.y);if(s.hook.attached&&s.hookRight.attached)bothTicks++;
    rig.update(s.position,s.velocity,0,0.2,dt,0,defaultCameraSettings(),(a,b)=>s.cameraDistance(a,b));
    expect(s.cameraDistance(rig.position,{x:0,y:0,z:0})).toBe(1);
    if(Math.hypot(s.position.x-r.x,s.position.z-z)<4&&s.position.y>r.height-4&&(!dual||s.hookRight.launches>index)){reached=true;break;}
   }
   expect(reached,JSON.stringify({r:r.id,dual,index,p:s.position,gas:s.gas.amount,L:s.hook.reason,R:s.hookRight.reason})).toBe(true);
  }
  launches=s.hook.launches+s.hookRight.launches;s.grapples.release('Route handoff');
  // Exhaust fuel while still at route height, then land and return using free steering.
  const remainingGas=s.gas.amount;if(dual)expect(bothTicks).toBeGreaterThan(30);s.gas.consume(100);
  walk(s,r.x,-61);expect(cityLocation(s.position)).toContain('plaza');
  expect(s.gas.amount).toBe(0);walk(s,r.x,10);walk(s,0,10);walk(s,0,6);
  expect(s.recoveries).toBe(0);expect(s.penetration).toBeLessThanOrEqual(0.02);
  for(let i=0;i<150;i++)s.step(dt,controls());expect(s.gas.amount).toBe(100);
  results.push({route:r.id,dual,peak,launches,bothTicks,remainingGas,recoveries:s.recoveries,refilled:s.gas.amount});
 }finally{s.dispose();}}
 mkdirSync('test-results/phase7-layout',{recursive:true});writeFileSync('test-results/phase7-layout/routes.json',JSON.stringify(results,null,2));
});
it('plaza admits both elevated side approaches and a zero-gas ground loop to the closed gate',async()=>{
 const s=await createPlayerSimulation('city');try{
 for(const side of [-1,1]){
  const p={x:side*8,y:14,z:-61},target={x:side*12,y:15.6,z:-54};
  const d=Math.hypot(target.x-p.x,target.y-p.y,target.z-p.z);
  const hit=s.ray(p,{x:(target.x-p.x)/d,y:(target.y-p.y)/d,z:(target.z-p.z)/d},d+0.1);
  expect(hit).not.toBeNull();expect(s.validAnchor(hit!.id)).toBe(true);
 }
 place(s,{x:0,y:0.92,z:-61});s.gas.consume(100);
 for(const [x,z] of [[10,-61],[10,-70],[-10,-70],[-10,-57],[0,-57],[0,-75]])walk(s,x,z);
 expect(s.recoveries).toBe(0);expect(s.gas.amount).toBe(0);expect(cityLocation(s.position)).toContain('inactive');
 }finally{s.dispose();}
});
it('bridge underside and alley remain safe at 60 m/s, and pitched roof collision matches the kit',async()=>{
 const s=await createPlayerSimulation('city');try{
 for(const x of [-12,-48.5]){place(s,{x,y:0.92,z:-12});s.velocity.z=-60;for(let i=0;i<30;i++)s.step(dt,controls());expect(s.recoveries).toBe(0);expect(s.penetration).toBeLessThanOrEqual(0.02);expect(s.position.z).toBeLessThan(-26);}
 place(s,{x:-12,y:8,z:-18});s.velocity.y=60;s.step(dt,controls());expect(s.position.y).toBeLessThan(8.81);expect(s.recoveries).toBe(0);
 const roof=cityParts.find(p=>p.name==='low house 0 -1 roof 1')!;
 const hit=s.ray({x:roof.p[0],y:15,z:roof.p[2]},{x:0,y:-1,z:0},20);expect(hit).not.toBeNull();expect(hit!.point.y).toBeCloseTo(roof.p[1]+0.175/Math.cos(roof.angle),2);
 }finally{s.dispose();}
});
it('gate is inactive, decorative props cannot anchor, and bounds flag failure instead of recovery',async()=>{
 const s=await createPlayerSimulation('city');try{
 expect(cityLocation({x:0,y:1,z:-75})).toContain('inactive');
 const crate=s.ray({x:4,y:0.6,z:9},{x:0,y:0,z:-1},5);expect(crate).not.toBeNull();expect(s.validAnchor(crate!.id)).toBe(false);
 place(s,{x:81,y:50,z:0});s.step(dt,controls());expect(s.outsideCity).toBe(true);expect(s.recoveries).toBe(0);s.reset();expect(s.outsideCity).toBe(false);
 }finally{s.dispose();}
});
