import {it,expect} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {Mission,loadBest,saveBest} from '../src/game/Mission';
import {TargetAssist} from '../src/game/TargetAssist';
import {FoundationRuntime} from '../src/game/runtime';
import {createPlayerSimulation} from '../src/game/PlayerSimulation';
import {toWorld} from '../src/game/GiantEncounter';
const dt=1/60;
const state=()=>({position:{x:0,y:1,z:-74},previous:{x:0,y:1,z:-73},velocity:{x:0,y:0,z:-7},playerHealth:100,outsideCity:false,recoveries:0,combat:{health:100,damageEvents:3},hitsTaken:0});
it('extraction stays disabled while giant is alive; defeat enables it and entry finishes once',()=>{const m=new Mission(),s=state();m.step(dt,s,false);expect(m.result).toBeNull();s.position.z=-60;s.combat.health=0;m.step(dt,s,false);expect(m.gateEnabled).toBe(true);expect(m.result).toBeNull();s.position.z=-74;m.step(dt,s,false);expect(m.result?.success).toBe(true);const r=m.result;m.step(10,s,false);expect(m.result).toBe(r);});
it('same-tick lethal defeat and gate entry yield failure, never mission success',()=>{const m=new Mission(),s=state();s.combat.health=s.playerHealth=0;s.hitsTaken=3;m.step(dt,s,false);expect(m.result?.success).toBe(false);expect(m.gateEnabled).toBe(false);expect(m.result?.damageReceived).toBe(100);});
it('out of bounds fails and recovery teleports do not add distance',()=>{const m=new Mission(),s=state();s.position.x=500;m.step(dt,s,true);expect(m.distance).toBe(0);s.outsideCity=true;m.step(dt,s,true);expect(m.result?.reason).toContain('boundary');});
it('countdown disables actors, pauses without debt, excludes time, and resets',async()=>{const s=await createPlayerSimulation('mission'),r=new FoundationRuntime();try{r.level='mission';r.simulation=s;r.ready(r.beginLoad());r.start();r.advance(0);for(let i=0;i<60;i++)r.advance(dt);expect(r.phase).toBe('COUNTDOWN');expect(s.giant.tick).toBe(0);expect(r.mission.seconds).toBe(0);r.pause();const n=r.countdown;r.advance(10);expect(r.countdown).toBe(n);r.start();r.advance(0);for(let i=0;i<120;i++)r.advance(dt);expect(r.phase).toBe('PLAYING');r.advance(dt);expect(r.mission.seconds).toBeCloseTo(dt);r.reset();expect(r.countdown).toBe(180);expect(r.mission.seconds).toBe(0);}finally{s.dispose();}});
it('physical nape defeat then traversal to extraction completes the runtime; replay starts clean',async()=>{
 const s=await createPlayerSimulation('mission'),r=new FoundationRuntime();try{
 r.level='mission';r.simulation=s;r.ready(r.beginLoad());r.start();r.advance(0);for(let i=0;i<180;i++)r.advance(dt);
 s.world.createCollider(RAPIER.ColliderDesc.cuboid(12,0.2,7).setTranslation(0,11.5,-61));
 for(let a=0;a<3;a++){s.position=toWorld({x:0,y:12.62,z:3.2},s.giant.position,s.giant.yaw);s.previous={...s.position};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(s.position);s.world.step();r.input.yaw=s.giant.yaw;r.input.attack=true;for(let i=0;i<35;i++)r.advance(dt);}
 expect(r.mission.gateEnabled).toBe(true);expect(s.combat.damageEvents).toBe(3);
 // Controlled landing fixture, followed by ordinary walking into extraction.
 s.position={x:0,y:0.92,z:-70};s.previous={...s.position};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(s.position);s.world.step();r.input.yaw=0;r.input.z=1;for(let i=0;i<60;i++)r.advance(dt);
 expect(r.phase).toBe('MISSION_COMPLETE');expect(r.mission.result?.successfulAttacks).toBe(3);const frozen=r.mission.result;r.advance(20);expect(r.mission.result).toBe(frozen);r.ready(r.beginLoad());s.reset();expect(r.mission.result).toBeNull();expect(s.combat.health).toBe(100);expect(s.assist.locked).toBe(false);
 }finally{s.dispose();}
});
const target={position:{x:0,y:0,z:0},yaw:0,state:'IDLE'};
function aim(z:number){const p={x:0,y:10,z};return {p,d:{x:0,y:0,z:z<0?1:-1}};}
it('lock acquisition requires view cone, visibility and 60m; release uses 75m hysteresis',()=>{const t=new TargetAssist();let a=aim(59);t.step(true,a.p,a.p,a.d,target,()=>true);expect(t.locked).toBe(true);a=aim(70);t.step(false,a.p,a.p,a.d,target,()=>true);expect(t.locked).toBe(true);a=aim(76);t.step(false,a.p,a.p,a.d,target,()=>true);expect(t.locked).toBe(false);a=aim(61);t.step(true,a.p,a.p,a.d,target,()=>true);expect(t.locked).toBe(false);a=aim(30);t.step(true,a.p,a.p,{x:0,y:0,z:1},target,()=>true);expect(t.locked).toBe(false);t.step(true,a.p,a.p,a.d,target,()=>false);expect(t.locked).toBe(false);});
it('occlusion hides nape immediately, releases after 0.5s, and defeat releases immediately',()=>{const t=new TargetAssist(),a=aim(20);t.step(true,a.p,a.p,a.d,target,()=>true);expect(t.napeVisible).toBe(true);for(let i=0;i<30;i++)t.step(false,a.p,a.p,a.d,target,()=>false);expect(t.locked).toBe(true);expect(t.napeVisible).toBe(false);t.step(false,a.p,a.p,a.d,target,()=>false);expect(t.locked).toBe(false);t.step(true,a.p,a.p,a.d,target,()=>true);t.step(false,a.p,a.p,a.d,{...target,state:'DEFEATED'},()=>true);expect(t.locked).toBe(false);});
it('front and through-body camera views never label nape as exposed',()=>{const t=new TargetAssist(),front=aim(-20),rear=aim(20);t.step(true,front.p,front.p,front.d,target,()=>true);expect(t.napeVisible).toBe(false);t.step(false,rear.p,front.p,front.d,target,()=>true);expect(t.napeVisible).toBe(false);t.step(false,rear.p,rear.p,rear.d,target,()=>true);expect(t.napeVisible).toBe(true);});
it('camera framing is bounded and pure, target toggle releases',()=>{const t=new TargetAssist(),a=aim(20);t.step(true,a.p,a.p,a.d,target,()=>true);const p={...a.p};const framed=t.framing(1,0,p,1);expect(Math.abs(framed.yaw-1)).toBeLessThanOrEqual(0.16);expect(p).toEqual(a.p);t.step(true,a.p,a.p,a.d,target,()=>true);expect(t.locked).toBe(false);});
it('best time validates storage, ignores failures and tolerates blocked writes',()=>{let raw='broken';const storage={getItem:()=>raw,setItem:(_k:string,v:string)=>{raw=v;}};expect(loadBest(storage)).toBeNull();const result={success:true,seconds:12,distance:5,topSpeed:7,successfulAttacks:3,damageReceived:0,reason:''};expect(saveBest(storage,result)).toBe(12);expect(saveBest(storage,{...result,seconds:15})).toBe(12);expect(saveBest(storage,{...result,success:false,seconds:5})).toBe(12);expect(saveBest({getItem:()=>null,setItem:()=>{throw Error();}},result)).toBe(12);raw='{"version":1,"seconds":-2}';expect(loadBest(storage)).toBeNull();});

it('camera assist converges equally at 30/60/144 FPS without changing gameplay input',()=>{
 const frames=[30,60,144].map(fps=>{const t=new TargetAssist(),a=aim(20);t.step(true,a.p,a.p,a.d,target,()=>true);let f={yaw:1,pitch:0};for(let i=0;i<fps;i++)f=t.framing(1,0,a.p,1/fps);return f;});
 expect(frames[0].yaw).toBeCloseTo(frames[2].yaw,8);expect(frames[1].pitch).toBeCloseTo(frames[2].pitch,8);
});

it('a visible head can be acquired when the torso is hidden by a roof',()=>{const t=new TargetAssist(),a=aim(20);t.step(true,a.p,a.p,a.d,target,(_from,to)=>to.y>12);expect(t.locked).toBe(true);expect(t.napeVisible).toBe(true);});
