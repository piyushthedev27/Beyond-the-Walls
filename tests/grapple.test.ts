import { FixedClock } from '../src/game/FixedClock';
import { describe, expect, it } from 'vitest';
import { SingleGrapple, type GrappleHost, type Hit, distance, grappleConfig } from '../src/game/SingleGrapple';
import { controls, createPlayerSimulation } from '../src/game/PlayerSimulation';
const anchor: Hit = { id: 1, point: { x: 0, y: 10, z: 0 }, normal: { x: 0, y: -1, z: 0 }, distance: 10 };
function fixture() {
  const host: GrappleHost = { position: { x: 0, y: 0, z: 0 }, velocity: { x: 5, y: 0, z: 0 }, ray: () => null, validAnchor: () => true,
    sweepCorrection(d) { this.position.x += d.x; this.position.y += d.y; this.position.z += d.z; return d; } };
  const hook = new SingleGrapple(); hook.anchor = structuredClone(anchor); hook.length = 10; hook.state = 'ATTACHED'; return { host, hook };
}
describe('Phase 3 single rope', () => {
  it('slack applies no force or position correction', () => {
    const { host, hook } = fixture(); hook.length = 12; const before = structuredClone({ p: host.position, v: host.velocity });
    hook.solve(host, 1/60, false, false); expect(host.position).toEqual(before.p); expect(host.velocity).toEqual(before.v);
  });
  it('release itself changes velocity by zero', () => {
    const { host, hook } = fixture(); const v = { ...host.velocity }; hook.release(); expect(host.velocity).toEqual(v); expect(hook.anchor).toBeNull();
  });
  it('taut rope removes only outward radial velocity', () => {
    const { host, hook } = fixture(); host.velocity.y = -4; hook.solve(host, 1/60, false, false);
    expect(host.velocity).toEqual({ x: 5, y: 0, z: 0 });
  });
  it('passive swing has no unexplained energy growth over ten seconds', () => {
    const { host, hook } = fixture();
    const energy = () => 0.5 * (host.velocity.x**2 + host.velocity.y**2 + host.velocity.z**2) + 22 * host.position.y;
    const initial = energy(); let maximum = initial;
    for (let i=0;i<600;i++) {
      host.velocity.y -= 22/60; host.position.x += host.velocity.x/60; host.position.y += host.velocity.y/60;
      hook.solve(host, 1/60, false, false); maximum = Math.max(maximum, energy());
      expect(distance(host.position, anchor.point)).toBeLessThanOrEqual(hook.length + 0.021);
    }
    expect(maximum).toBeLessThanOrEqual(initial * 1.02);
  });
  it('reels at a bounded rate and stops at minimum length', () => {
    const { host, hook } = fixture();
    for (let i=0;i<180;i++) { const old = hook.length; hook.solve(host, 1/60, true, false); expect(old-hook.length).toBeLessThanOrEqual(12/60 + 1e-8); }
    expect(hook.length).toBe(2); expect(hook.lengthRate).toBe(0);
  });
  it('brake suppresses reel', () => {
    const { host, hook } = fixture(); hook.solve(host, 1/60, true, true); expect(hook.length).toBe(10); expect(hook.lengthRate).toBe(0);
  });
  it('blocked shortening stalls without committing an incompatible length', () => {
    const { host, hook } = fixture(); host.sweepCorrection = () => ({ x:0,y:0,z:0 });
    for (let i=0;i<30;i++) hook.solve(host, 1/60, true, false);
    expect(hook.length).toBeGreaterThanOrEqual(9.98); expect(hook.lengthRate).toBe(0); expect(hook.iterations).toBeLessThanOrEqual(4); expect(host.position.y).toBe(0);
  });
  it('coincident anchor remains finite', () => {
    const { host, hook } = fixture(); host.position = { ...anchor.point }; hook.length = 2; hook.solve(host, 1/60, true, false);
    expect(Object.values(host.velocity).every(Number.isFinite)).toBe(true);
  });
  it('release wins over a simultaneous launch', () => {
    const { host, hook } = fixture(); hook.candidate = anchor; hook.begin(host, 1/60, true, true); expect(hook.state).toBe('RELEASING'); expect(hook.launches).toBe(0);
  });
  it('launch takes flight time and preserves velocity on attachment', () => {
    const { host, hook } = fixture(); hook.reset(); hook.candidate = anchor;
    hook.begin(host, 1/60, true, false); expect(hook.state).toBe('LAUNCHING');
    hook.begin(host, 1/60, false, false); expect(hook.state).toBe('TRAVELING'); expect(hook.tip.y).toBe(2);
    for(let i=0;i<4;i++) hook.begin(host, 1/60, false, false);
    expect(hook.attached).toBe(true); expect(hook.length).toBe(10); expect(host.velocity.x).toBe(5);
  });
  it('obstruction during flight fails the hook', () => {
    const { host, hook } = fixture(); hook.reset(); hook.candidate = anchor; hook.begin(host, 1/60, true, false);
    host.ray = () => ({ ...anchor, id: 2, point: { x: 0, y:1, z:0 } }); hook.begin(host, 1/60, false, false);
    expect(hook.state).toBe('FAILED'); expect(hook.reason).toBe('Hook blocked');
  });
  it('blocked or removed attached anchors release immediately', () => {
    const { host, hook } = fixture(); host.validAnchor = () => false; hook.begin(host, 1/60, false, false); expect(hook.state).toBe('RELEASING');
    hook.anchor = anchor; hook.state = 'ATTACHED'; host.validAnchor = () => true;
    host.ray = () => ({ ...anchor, id: 2, point: { x:0,y:5,z:0 } }); hook.solve(host, 1/60, false, false); expect(hook.reason).toBe('Cable blocked');
  });
  it('real scene aim is blocked from the launcher despite camera visibility', async () => {
    const sim = await createPlayerSimulation();
    try { sim.hook.aim(sim, { x:0,y:5,z:-10 }, { x:0,y:0,z:-1 }); expect(sim.hook.candidate).toBeNull(); } finally { sim.dispose(); }
  });
  it('real capsule reel never crosses the low ceiling', async () => {
    const sim = await createPlayerSimulation();
    try {
      sim.position = { x:-6,y:0.92,z:-3 }; sim.collider.setTranslation(sim.position); sim.world.step();
      // A test anchor above the solid ceiling must be rejected by cable visibility before correction.
      sim.hook.anchor = { ...anchor, point: { x:-6,y:7,z:-3 } }; sim.hook.state = 'ATTACHED'; sim.hook.length = 6.08;
      sim.hook.solve(sim, 1/60, true, false); expect(sim.hook.state).toBe('RELEASING'); expect(sim.position.y).toBe(0.92);
      sim.reset(); expect(sim.hook.state).toBe('IDLE');
      const input = controls(); sim.step(1/60,input); expect(sim.penetration).toBeLessThan(0.02);
    } finally { sim.dispose(); }
  });
  it('camera-visible target is rejected when the launcher path is blocked', () => {
    const {host,hook}=fixture(); hook.reset();
    host.ray = origin => origin.z === 5 ? anchor : { ...anchor, id:2, point:{x:0,y:2,z:0} };
    hook.aim(host,{x:0,y:0,z:5},{x:0,y:1,z:0}); expect(hook.candidate).toBeNull();
    hook.begin(host,1/60,true,false); expect(hook.state).toBe('FAILED');
  });
  it('bounded aim assist uses only visible in-cone authored targets', () => {
    const {host,hook}=fixture(); hook.reset(); host.aimPoints=[{x:0,y:10,z:0}]; let queries=0;
    host.ray=()=> ++queries===1 ? null : anchor;
    hook.aim(host,{x:0,y:0,z:0},{x:0,y:1,z:0}); expect(hook.candidate?.id).toBe(1); expect(hook.queries).toBeLessThanOrEqual(4);
  });
  it('20-second rope replay matches at 30, 60 and 144 render FPS', () => {
    const results=[];
    for(const fps of [30,60,144]) {
      const {host,hook}=fixture(); const clock=new FixedClock(); clock.setRunning(true); clock.advance(0); let tick=0;
      for(let i=0;i<fps*20;i++) clock.advance(1/fps,dt=>{
        tick++; if(tick===900) hook.release();
        host.velocity.y-=22*dt; host.position.x+=host.velocity.x*dt; host.position.y+=host.velocity.y*dt;
        hook.solve(host,dt,tick>60 && tick<90,false);
      });
      results.push({p:{...host.position},v:{...host.velocity},state:hook.state,length:hook.length});
    }
    expect(results[0]).toEqual(results[1]); expect(results[1]).toEqual(results[2]);
  });
  it('persistent collision error pays out safely instead of teleporting', () => {
    const {host,hook}=fixture(); hook.length=5; host.sweepCorrection=()=>({x:0,y:0,z:0});
    for(let i=0;i<20;i++) hook.solve(host,1/60,false,false);
    expect(hook.length).toBe(10); expect(host.position.y).toBe(0); expect(hook.residual).toBe(0);
  });
  it('uses the documented fixed solver budget', () => expect(grappleConfig.iterations).toBe(4));
});

