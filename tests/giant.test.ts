import {expect,it} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {GiantEncounter,toWorld,giantZones} from '../src/game/GiantEncounter';
import {DummyCombat} from '../src/game/DummyCombat';
import {createPlayerSimulation,controls} from '../src/game/PlayerSimulation';
import {FoundationRuntime} from '../src/game/runtime';
const front={x:0,y:0.92,z:-57};
const advance=(g:GiantEncounter,n:number,p=front,los=true)=>{for(let i=0;i<n;i++)g.step(p,()=>los,d=>d);};
it('detection observes range, front cone, line of sight and 10Hz cadence',()=>{
 for(const [p,los] of [[{x:0,y:1,z:0},true],[{x:0,y:1,z:-70},true],[front,false]] as const){const g=new GiantEncounter();g.reset();advance(g,30,p,los);expect(g.state).toBe('IDLE');expect(g.decisions).toBe(5);}
 const g=new GiantEncounter();g.reset();advance(g,5);expect(g.state).toBe('IDLE');advance(g,1);expect(g.state).toBe('ALERT');
});
it('unseen giant patrols one route and lost targets return to patrol',()=>{
 const g=new GiantEncounter();g.reset();advance(g,120,{x:0,y:1,z:0});expect(g.state).toBe('PATROL');expect(g.position.x).toBeLessThan(0);
 g.reset();advance(g,40);advance(g,300,{x:0,y:10,z:0},false);expect(g.state).toBe('PATROL');
});
it('strike has 36 telegraph, 12 active, 48 recovery ticks and one victim hit',()=>{
 const g=new GiantEncounter();g.reset();advance(g,37);expect(g.state).toBe('ATTACKING');expect(g.age).toBe(0);
 for(let i=0;i<36;i++){expect(g.strike(front,front,()=>true)).toBe(false);advance(g,1);}
 let hits=0;for(let i=0;i<12;i++){hits+=Number(g.strike(front,front,()=>true));advance(g,1);}expect(hits).toBe(1);
 for(let i=0;i<48;i++){expect(g.strike(front,front,()=>true)).toBe(false);advance(g,1);}expect(g.state).toBe('TARGETING');
});
it('active direction locks, occluded strikes fail and airborne players are out of range',()=>{
 const g=new GiantEncounter();g.reset();advance(g,73);const yaw=g.yaw;
 advance(g,5,{x:4,y:1,z:-57});expect(g.yaw).toBe(yaw);expect(g.strike(front,front,()=>false)).toBe(false);
 g.reset();advance(g,120,{x:0,y:12,z:-57});expect(g.state).toBe('TARGETING');expect(g.attackId).toBe(0);
});
it('nape interrupts attacks, stagger cannot restart and immunity lasts one second',()=>{
 const g=new GiantEncounter();g.reset();advance(g,40);g.react('nape',60);expect(g.state).toBe('STAGGERED');advance(g,10);g.react('nape',20);expect(g.age).toBe(10);advance(g,20);expect(g.staggerImmunity).toBe(60);g.react('nape',10);expect(g.state).toBe('TARGETING');advance(g,60);g.react('nape',5);expect(g.state).toBe('STAGGERED');
});
it('damage alerts from behind and defeat is terminal and emitted once',()=>{
 const g=new GiantEncounter();g.reset();g.react('body',95);expect(g.state).toBe('ALERT');g.react('nape',0);const p={...g.position};advance(g,100);g.react('nape',0);expect(g.defeats).toBe(1);expect(g.position).toEqual(p);expect(g.strike(front,front,()=>true)).toBe(false);
});
it('moving and rotated napes use relative target transforms; three real hits defeat',()=>{
 for(const yaw of [0,Math.PI/2,Math.PI]){
 const c=new DummyCombat(),root={x:5,y:0,z:-20};
 for(let attack=0;attack<3;attack++)for(let i=0;i<35;i++){
 const previous={...root};root.x+=0.01;
 const p=toWorld({x:0,y:12.6,z:2.8},root,yaw);
 c.step({position:p,previous:toWorld({x:0,y:12.6,z:2.8},previous,yaw),velocity:{x:0.6,y:0,z:0},ray:()=>null,target:{position:root,previous,yaw,previousYaw:yaw,zones:giantZones}},i===0,yaw);
 }
 expect(c.health).toBe(0);expect(c.damageEvents).toBe(3);expect(c.defeats).toBe(1);
 }
});
it('encounter body blocks traversal and hooks cannot attach to it',async()=>{
 const s=await createPlayerSimulation('encounter');try{const hit=s.ray({x:0,y:7,z:-50},{x:0,y:0,z:-1},20);expect(hit?.id).toBe(s.giantCollider?.handle);expect(s.validAnchor(hit!.id)).toBe(false);
 s.position={x:0,y:0.92,z:14};s.previous={...s.position};s.collider.setTranslation(s.position);s.world.step();
 for(let i=0;i<3600;i++)s.step(1/60,controls());expect(s.recoveries).toBe(0);expect(s.penetration).toBeLessThan(0.03);expect(s.giant.position.z).toBeGreaterThanOrEqual(-65);expect(s.giant.state).toBe('PATROL');expect(s.giant.blockedMoves).toBe(0);
 }finally{s.dispose();}
});
it('player damage interrupts blades, respects 60 ticks immunity and leaves supply unable to heal',async()=>{
 const s=await createPlayerSimulation('encounter');try{const c=controls();c.attack=true;s.step(1/60,c);s.receiveStrike();expect(s.playerHealth).toBe(65);expect(s.combat.state).toBe('READY');s.receiveStrike();expect(s.playerHealth).toBe(65);
 s.position={x:0,y:0.92,z:6};s.collider.setTranslation(s.position);s.velocity={x:0,y:0,z:0};s.world.step();
 for(let i=0;i<150;i++)s.step(1/60,controls());expect(s.playerHealth).toBe(65);expect(s.combat.durability).toBe(100);s.receiveStrike();expect(s.playerHealth).toBe(30);
 s.reset();expect(s.playerHealth).toBe(100);expect(s.hitsTaken).toBe(0);expect(s.giant.state).toBe('IDLE');
 }finally{s.dispose();}
});
it('pause freezes enemy and invulnerability; player death wins over enemy defeat',async()=>{
 const s=await createPlayerSimulation('encounter'),r=new FoundationRuntime();try{
 r.simulation=s;r.ready(r.beginLoad());r.start();r.advance(0);r.advance(1/60);s.receiveStrike();r.pause();const tick=s.giant.tick;r.advance(10);expect(s.giant.tick).toBe(tick);expect(s.invulnerableTicks).toBe(60);
 s.playerHealth=35;s.invulnerableTicks=0;s.giant.react('nape',0);s.receiveStrike();r.start();r.advance(1/60);expect(r.phase).toBe('ERROR');expect(r.error).toContain('battle');expect(s.giant.defeats).toBe(1);
 }finally{s.dispose();}
});
it('real physics elevated rear attack hits exposed nape without penetrating body',async()=>{
 const s=await createPlayerSimulation('encounter');try{
 s.world.createCollider(RAPIER.ColliderDesc.cuboid(2,0.2,1).setTranslation(0,11.5,-64.2));
 s.position={x:0,y:12.62,z:-64.2};s.previous={...s.position};s.collider.setTranslation(s.position);s.world.step();
 const c=controls();c.yaw=Math.PI;c.attack=true;for(let i=0;i<35;i++)s.step(1/60,c);
 expect(s.combat.lastZone).toBe('nape');expect(s.combat.health).toBe(60);expect(s.giant.state).toBe('STAGGERED');expect(s.recoveries).toBe(0);
 }finally{s.dispose();}
});

it('three elevated physics fixture attacks defeat once and remove blocker; reset reactivates it',async()=>{
 const s=await createPlayerSimulation('encounter');try{
 s.world.createCollider(RAPIER.ColliderDesc.cuboid(12,0.2,7).setTranslation(0,11.5,-61));
 for(let attack=0;attack<3;attack++){
 s.position=toWorld({x:0,y:12.62,z:3.2},s.giant.position,s.giant.yaw);s.previous={...s.position};s.velocity={x:0,y:0,z:0};s.collider.setTranslation(s.position);s.world.step();
 const c=controls();c.yaw=s.giant.yaw;c.attack=true;for(let i=0;i<35;i++)s.step(1/60,c);
 }
 expect(s.combat.health).toBe(0);expect(s.combat.damageEvents).toBe(3);expect(s.giant.defeats).toBe(1);expect(s.giantCollider?.isEnabled()).toBe(false);expect(s.recoveries).toBe(0);
 for(let i=0;i<180;i++)s.step(1/60,controls());expect(s.giant.defeats).toBe(1);s.reset();expect(s.giantCollider?.isEnabled()).toBe(true);expect(s.giant.defeats).toBe(0);
 }finally{s.dispose();}
});

it('occluded pursuit remembers the observed position instead of tracking through walls',()=>{
 const g=new GiantEncounter();g.reset();advance(g,40,{x:0,y:1,z:-50});advance(g,6,{x:0,y:1,z:-50},false);
 const yaw=g.yaw;advance(g,60,{x:10,y:1,z:-61},false);expect(g.yaw).toBeCloseTo(yaw,6);expect(g.position.x).toBeCloseTo(0,6);
});
