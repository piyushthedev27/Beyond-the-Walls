import { describe, expect, it } from 'vitest';
import { DualGrapple, reelSelection } from '../src/game/DualGrapple';
import { distance, type GrappleHost } from '../src/game/SingleGrapple';
import { FixedClock } from '../src/game/FixedClock';
import { controls, createPlayerSimulation } from '../src/game/PlayerSimulation';
function fixture(same=false){
  const host:GrappleHost={position:{x:0,y:0,z:0},velocity:{x:1,y:0,z:2},ray:()=>null,validAnchor:()=>true,sweepCorrection(d){this.position.x+=d.x;this.position.y+=d.y;this.position.z+=d.z;return d;}};
  const pair=new DualGrapple();
  pair.left.anchor={id:1,point:{x:-5,y:5,z:0},normal:{x:0,y:-1,z:0},distance:0};
  pair.right.anchor={id:2,point:{x:same?-5:5,y:5,z:0},normal:{x:0,y:-1,z:0},distance:0};
  for(const h of [pair.left,pair.right]){h.state='ATTACHED';h.length=distance(host.position,h.anchor!.point);}
  return {host,pair};
}
describe('Phase 4 dual constraints',()=>{
  it('maps both, selected left, selected right and A+D',()=>{
    expect(reelSelection(true,false,false)).toEqual([true,true]);expect(reelSelection(true,true,false)).toEqual([true,false]);
    expect(reelSelection(true,false,true)).toEqual([false,true]);expect(reelSelection(true,true,true)).toEqual([true,true]);expect(reelSelection(false,true,false)).toEqual([false,false]);
  });
  it('releasing either side preserves velocity and the other anchor/length',()=>{
    for(const side of ['left','right'] as const){const {host,pair}=fixture();const other=side==='left'?pair.right:pair.left;const anchor=structuredClone(other.anchor),length=other.length,v={...host.velocity};pair[side].release();expect(host.velocity).toEqual(v);expect(other.anchor).toEqual(anchor);expect(other.length).toBe(length);}
  });
  it('releasing both applies no impulse',()=>{const {host,pair}=fixture();const v={...host.velocity};pair.release('Released');expect(host.velocity).toEqual(v);expect(pair.left.anchor).toBeNull();expect(pair.right.anchor).toBeNull();});
  it('left-only reeling leaves right length unchanged',()=>{
    const {host,pair}=fixture();const length=pair.right.length;for(let i=0;i<15;i++)pair.solve(host,1/60,true,false,false);
    expect(pair.left.length).toBeLessThan(length);expect(pair.right.length).toBe(length);
  });
  it('right-only reeling leaves left length unchanged',()=>{
    const {host,pair}=fixture();const length=pair.left.length;for(let i=0;i<15;i++)pair.solve(host,1/60,false,true,false);
    expect(pair.right.length).toBeLessThan(length);expect(pair.left.length).toBe(length);
  });
  it('shares a 12 m/s total shortening budget',()=>{
    const {host,pair}=fixture(true);
    for(let i=0;i<60;i++){const old=pair.left.length+pair.right.length;pair.solve(host,1/60,true,true,false);expect(old-pair.left.length-pair.right.length).toBeLessThanOrEqual(12/60+1e-8);}
  });
  it('opposed infeasible reels stall before length commit',()=>{
    const {host,pair}=fixture();pair.left.anchor!.point.y=pair.right.anchor!.point.y=0;pair.left.length=pair.right.length=5;
    const v={...host.velocity};for(let i=0;i<120;i++)pair.solve(host,1/60,true,true,false);
    expect(pair.left.length).toBe(5);expect(pair.right.length).toBe(5);expect(pair.pairStalled).toBe(true);expect(host.position).toEqual({x:0,y:0,z:0});expect(Math.hypot(...Object.values(host.velocity))).toBeLessThanOrEqual(Math.hypot(...Object.values(v)));
  });
  it('same anchors cannot multiply passive speed',()=>{
    const {host,pair}=fixture(true);const speed=Math.hypot(...Object.values(host.velocity));pair.solve(host,1/60,false,false,false);expect(Math.hypot(...Object.values(host.velocity))).toBeLessThanOrEqual(speed+1e-10);
  });
  it('blocked corrections stall both requested reels with no penetration',()=>{
    const {host,pair}=fixture();host.sweepCorrection=()=>({x:0,y:0,z:0});const lengths=[pair.left.length,pair.right.length];
    for(let i=0;i<60;i++)pair.solve(host,1/60,true,true,false);
    expect([pair.left.length,pair.right.length]).toEqual(lengths);expect(host.position).toEqual({x:0,y:0,z:0});expect(pair.left.lengthRate).toBe(0);expect(pair.right.lengthRate).toBe(0);
  });
  it('invalidating one anchor preserves the valid hook',()=>{
    const {host,pair}=fixture();host.validAnchor=id=>id===2;pair.left.begin(host,1/60,false,false);pair.right.begin(host,1/60,false,false);
    expect(pair.left.anchor).toBeNull();expect(pair.right.anchor?.id).toBe(2);expect(pair.right.attached).toBe(true);
  });
  it('one obstructed cable releases without clearing the other',()=>{
    const {host,pair}=fixture();host.ray=(_o,d)=>d.x<0?{id:3,point:{x:-1,y:1,z:0},normal:{x:1,y:0,z:0},distance:1}:null;
    pair.solve(host,1/60,false,false,false);expect(pair.left.anchor).toBeNull();expect(pair.right.anchor?.id).toBe(2);
  });
  it('caps position sweeps at four per hook and alternates order',()=>{
    const {host,pair}=fixture();pair.left.length=pair.right.length=2;
    for(let i=0;i<30;i++){pair.solve(host,1/60,false,false,false);expect(pair.left.iterations).toBeLessThanOrEqual(4);expect(pair.right.iterations).toBeLessThanOrEqual(4);expect(Object.values(host.position).every(Number.isFinite)).toBe(true);}expect(pair.tick).toBe(30);
  });
  it('20-second replay matches at 30/60/144 FPS including one-side release',()=>{
    const outcomes=[];
    for(const fps of [30,60,144]){const {host,pair}=fixture();const clock=new FixedClock();clock.setRunning(true);clock.advance(0);let tick=0;
      for(let i=0;i<fps*20;i++)clock.advance(1/fps,dt=>{tick++;host.velocity.y-=22*dt;host.position.x+=host.velocity.x*dt;host.position.y+=host.velocity.y*dt;host.position.z+=host.velocity.z*dt;if(tick===600)pair.left.release();pair.solve(host,dt,tick<90,tick<90,false);});
      outcomes.push({p:host.position,v:host.velocity,left:pair.left.state,right:pair.right.state,length:pair.right.length});
    }expect(outcomes[0]).toEqual(outcomes[1]);expect(outcomes[1]).toEqual(outcomes[2]);
  });
  it('brake suppresses both motors',()=>{
    const {host,pair}=fixture();const lengths=[pair.left.length,pair.right.length];pair.solve(host,1/60,true,true,true);expect([pair.left.length,pair.right.length]).toEqual(lengths);expect(pair.left.lengthRate).toBe(0);expect(pair.right.lengthRate).toBe(0);
  });
  it('coincident anchors and player remain finite',()=>{
    const {host,pair}=fixture(true);pair.left.anchor!.point={...host.position};pair.right.anchor!.point={...host.position};pair.left.length=pair.right.length=2;
    for(let i=0;i<120;i++)pair.solve(host,1/60,true,true,false);expect(Object.values(host.position).every(Number.isFinite)).toBe(true);expect(Object.values(host.velocity).every(Number.isFinite)).toBe(true);
  });
  it('passive two-anchor swing stays within the 2% energy growth gate',()=>{
    const {host,pair}=fixture();const energy=()=>0.5*(host.velocity.x**2+host.velocity.y**2+host.velocity.z**2)+22*host.position.y;
    const initial=energy();let peak=initial;for(let i=0;i<600;i++){host.velocity.y-=22/60;host.position.x+=host.velocity.x/60;host.position.y+=host.velocity.y/60;host.position.z+=host.velocity.z/60;pair.solve(host,1/60,false,false,false);peak=Math.max(peak,energy());}
    expect(peak).toBeLessThanOrEqual(initial*1.02);
  });
  it('real capsule corrections cannot pull through a ceiling; recovery clears both hooks',async()=>{
    const sim=await createPlayerSimulation();try{
      sim.position={x:-6,y:0.92,z:-3};sim.collider.setTranslation(sim.position);sim.world.step();
      const {pair}=fixture();for(const h of [sim.hook,sim.hookRight]){h.anchor={...pair.left.anchor!,point:{x:-6,y:7,z:-3}};h.state='ATTACHED';h.length=6.08;}
      sim.grapples.solve(sim,1/60,true,true,false);expect(sim.hook.anchor).toBeNull();expect(sim.hookRight.anchor).toBeNull();expect(sim.position.y).toBe(0.92);
      sim.hook.anchor=pair.left.anchor;sim.hookRight.anchor=pair.right.anchor;sim.position.x=NaN;sim.step(1/60,controls());expect(sim.hook.anchor).toBeNull();expect(sim.hookRight.anchor).toBeNull();expect(sim.recoveries).toBe(1);
    }finally{sim.dispose();}
  });
  it('same-tick Q/E use one aim sample; X takes precedence; reset clears both',async()=>{
    const sim=await createPlayerSimulation();try{
      sim.aimOrigin={x:0,y:3,z:3};sim.aimDirection={x:0,y:0,z:-1};const input=controls();input.hook=input.hookRight=true;sim.step(1/60,input);
      expect(sim.hook.state).toBe('LAUNCHING');expect(sim.hookRight.state).toBe('LAUNCHING');expect(sim.hook.anchor).toEqual(sim.hookRight.anchor);expect(sim.hook.anchor).not.toBe(sim.hookRight.anchor);
      input.hook=input.hookRight=input.cancel=true;sim.step(1/60,input);expect(sim.hook.anchor).toBeNull();expect(sim.hookRight.anchor).toBeNull();
      sim.reset();expect(sim.hook.launches).toBe(0);expect(sim.hookRight.launches).toBe(0);
    }finally{sim.dispose();}
  });
});

