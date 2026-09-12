import { runtime } from '../src/game/runtime';
import { afterEach, expect, it } from 'vitest';
import { GasTank } from '../src/game/GasTank';
import { controls, createPlayerSimulation, type PlayerSimulation } from '../src/game/PlayerSimulation';
import { FixedClock } from '../src/game/FixedClock';
let sim:PlayerSimulation|undefined;
afterEach(()=>{sim?.dispose();sim=undefined;});
async function setup(y=3,z=3){sim=await createPlayerSimulation();sim.position={x:0,y,z};sim.collider.setTranslation(sim.position);sim.world.step();return controls();}
it('reserves one shared last partial tick proportionally',()=>{const tank=new GasTank();tank.amount=0.25;const scale=tank.scale(1/60,true,2);expect(scale).toBe(0.5);tank.consume(18/60*scale);tank.consume(12/60*scale);expect(tank.amount).toBe(0);expect(tank.spent).toBe(0.25);});
it('boost consumes the configured rate and accelerates forward',async()=>{const input=await setup();input.boostHeld=true;sim!.step(1/60,input);expect(sim!.gas.amount).toBeCloseTo(99.7,8);expect(sim!.velocity.z).toBeLessThan(0);});
it('holding jump cannot accidentally trigger airborne boost',async()=>{const input=await setup(0.92);for(let i=0;i<5;i++)sim!.step(1/60,input);input.jump=true;input.boostHeld=true;for(let i=0;i<10;i++)sim!.step(1/60,input);expect(sim!.gas.amount).toBe(100);input.boostHeld=false;sim!.step(1/60,input);input.boostHeld=true;sim!.step(1/60,input);expect(sim!.gas.amount).toBeLessThan(100);});
it('brake suppresses boost and fuel consumption',async()=>{const input=await setup();input.boostHeld=true;input.brake=true;sim!.step(1/60,input);expect(sim!.gas.amount).toBe(100);expect(sim!.boosting).toBe(false);});
it('empty gas prevents boost without disabling gravity',async()=>{const input=await setup();sim!.gas.amount=0;input.boostHeld=true;sim!.step(1/60,input);expect(sim!.velocity.z).toBe(0);expect(sim!.velocity.y).toBeLessThan(0);expect(sim!.gas.amount).toBe(0);});
it('last fraction of boost produces proportionate acceleration',async()=>{const input=await setup();sim!.gas.amount=0.15;input.pitch=0;input.boostHeld=true;sim!.step(1/60,input);expect(sim!.boostScale).toBeCloseTo(0.5);expect(sim!.velocity.z).toBeCloseTo(-28/120);expect(sim!.gas.amount).toBe(0);});
it('idle gas does not regenerate away from supply',async()=>{const input=await setup(0.92);sim!.gas.amount=30;for(let i=0;i<60;i++)sim!.step(1/60,input);expect(sim!.gas.amount).toBe(30);});
it('ground supply waits two seconds then refills to capacity',async()=>{const input=await setup(0.92,6);sim!.gas.amount=0;for(let i=0;i<61;i++)sim!.step(1/60,input);expect(sim!.gas.amount).toBe(0);for(let i=0;i<240;i++)sim!.step(1/60,input);expect(sim!.gas.amount).toBe(100);});
it('airborne passage over supply does not refill',async()=>{const input=await setup(3,6);sim!.gas.amount=20;sim!.step(1/60,input);expect(sim!.gas.amount).toBe(20);});
it('empty tank still permits jump and walking',async()=>{const input=await setup(0.92);sim!.gas.amount=0;for(let i=0;i<5;i++)sim!.step(1/60,input);input.x=1;input.jump=true;sim!.step(1/60,input);expect(sim!.velocity.x).toBeGreaterThan(0);expect(sim!.velocity.y).toBeGreaterThan(0);});
it('reset refills while safety recovery preserves remaining gas',async()=>{const input=await setup();sim!.gas.amount=12;sim!.position.x=NaN;sim!.step(1/60,input);expect(sim!.gas.amount).toBe(12);sim!.reset();expect(sim!.gas.amount).toBe(100);});
it('equal simulated motor time consumes equal gas at 30/60/144 FPS',()=>{const results=[];for(const fps of [30,60,144]){const tank=new GasTank();const clock=new FixedClock();clock.setRunning(true);clock.advance(0);for(let i=0;i<fps*2;i++)clock.advance(1/fps,dt=>{const scale=tank.scale(dt,true,2);tank.consume(30*dt*scale);});results.push(tank.amount);}expect(results[0]).toBeCloseTo(40,8);expect(results[0]).toBe(results[1]);expect(results[1]).toBe(results[2]);});
it('one and two accepted reels pay their respective rates from the same tank',async()=>{
 for(const count of [1,2]){
  const input=await setup(0.92);const point={x:0,y:8.5,z:-4};
  for(const hook of [sim!.hook,sim!.hookRight].slice(0,count)){hook.anchor={id:0,point,normal:{x:0,y:-1,z:0},distance:0};hook.length=Math.hypot(8.5-0.92,7);hook.state='ATTACHED';}
  input.reel=true;for(let i=0;i<5;i++)sim!.step(1/60,input);
  expect(sim!.gas.spent).toBeCloseTo(count*6*5/60,6);sim!.dispose();sim=undefined;
 }
});
it('stalled opposed reels consume no gas',async()=>{const input=await setup(0.92);for(const [i,hook] of [sim!.hook,sim!.hookRight].entries()){hook.anchor={id:0,point:{x:i===0?-5:5,y:0.92,z:3},normal:{x:0,y:1,z:0},distance:5};hook.length=5;hook.state='ATTACHED';}input.reel=true;sim!.step(1/60,input);expect(sim!.gas.amount).toBe(100);expect(sim!.hook.lengthRate).toBe(0);expect(sim!.hookRight.lengthRate).toBe(0);});
it('empty gas leaves attached cables holding and permits release',async()=>{const input=await setup(0.92);sim!.gas.amount=0;sim!.hook.anchor={id:0,point:{x:0,y:8.5,z:-4},normal:{x:0,y:-1,z:0},distance:0};sim!.hook.length=Math.hypot(7.58,7);sim!.hook.state='ATTACHED';const length=sim!.hook.length;input.reel=true;sim!.step(1/60,input);expect(sim!.hook.attached).toBe(true);expect(sim!.hook.length).toBe(length);input.cancel=true;sim!.step(1/60,input);expect(sim!.hook.anchor).toBeNull();expect(sim!.gas.amount).toBe(0);});
it('gas reservation cannot overdraw when a stalled reel is refunded',()=>{const tank=new GasTank();tank.amount=0.2;const scale=tank.scale(1/60,true,2);tank.consume(18/60*scale);expect(tank.amount).toBeCloseTo(0.08);expect(tank.spent).toBeCloseTo(0.12);});

it('leaving the supply interrupts the two-second refill wait',async()=>{const input=await setup(0.92,6);sim!.gas.amount=0;for(let i=0;i<70;i++)sim!.step(1/60,input);input.x=1;for(let i=0;i<20;i++)sim!.step(1/60,input);expect(sim!.supplyHoldSeconds).toBe(0);expect(sim!.gas.amount).toBe(0);});

it('effects-off replay preserves motion and fuel exactly',async()=>{const results=[];try{for(const enabled of [true,false]){runtime.effectsEnabled=enabled;const input=await setup();input.boostHeld=true;for(let i=0;i<30;i++)sim!.step(1/60,input);results.push({position:{...sim!.position},velocity:{...sim!.velocity},gas:sim!.gas.amount});sim!.dispose();sim=undefined;}expect(results[0]).toEqual(results[1]);}finally{runtime.effectsEnabled=true;}});
