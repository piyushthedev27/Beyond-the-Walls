import type { Vec } from './PlayerSimulation';
export const grappleConfig = Object.freeze({ range: 50, speed: 120, minimum: 2, reelSpeed: 12, motorAcceleration: 28, tolerance: 0.02, iterations: 4, correctionCap: 0.5, errorTimeout: 0.25 });
export type Hit = { point: Vec; normal: Vec; id: number; distance: number };
export type GrappleHost = {
  position: Vec; velocity: Vec; aimPoints?: readonly Vec[];
  ray(origin: Vec, direction: Vec, distance: number): Hit | null;
  validAnchor(id: number): boolean;
  sweepCorrection(delta: Vec): Vec;
};
export const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const direction = (a: Vec, b: Vec): Vec => { const d = distance(a, b) || 1; return { x: (b.x-a.x)/d, y: (b.y-a.y)/d, z: (b.z-a.z)/d }; };
export type HookState = 'IDLE' | 'AIMING' | 'LAUNCHING' | 'TRAVELING' | 'ATTACHED' | 'TENSIONED' | 'RETRACTING' | 'RELEASING' | 'FAILED';
export class SingleGrapple {
  state: HookState = 'IDLE';
  candidate: Hit | null = null;
  anchor: Hit | null = null;
  tip: Vec = { x: 0, y: 0, z: 0 };
  length = 0;
  lengthRate = 0;
  reason = '';
  residual = 0;
  iterations = 0;
  queries = 0;
  launches = 0;
  private timer = 0;
  private errorTime = 0;
  private motorSpeed = 0;
  get attached() { return ['ATTACHED', 'TENSIONED', 'RETRACTING'].includes(this.state); }
  reset() { this.state = 'IDLE'; this.anchor = this.candidate = null; this.length = this.lengthRate = this.motorSpeed = this.timer = this.errorTime = this.residual = this.iterations = this.launches = 0; this.reason = ''; }
  release(reason = 'Released') { this.anchor = null; this.state = 'RELEASING'; this.reason = reason; this.lengthRate = this.motorSpeed = 0; }
  private fail(reason: string) { this.anchor = null; this.state = 'FAILED'; this.timer = 0.6; this.reason = reason; this.lengthRate = this.motorSpeed = 0; }
  private cast(host: GrappleHost, origin: Vec, target: Vec) { this.queries++; return host.ray(origin, direction(origin, target), distance(origin, target)); }
  private clearLine(host: GrappleHost, origin: Vec, target: Hit) {
    const hit = this.cast(host, origin, target.point);
    return !hit || (hit.id === target.id && distance(hit.point, target.point) < 0.06);
  }
  aim(host: GrappleHost, origin: Vec, forward: Vec) {
    this.queries = 1;
    let hit = host.ray(origin, forward, grappleConfig.range + 5);
    if (!hit) {
      const options = (host.aimPoints ?? []).slice(0, 8).map(point => {
        const dir = direction(origin, point);
        return { point, dot: dir.x*forward.x + dir.y*forward.y + dir.z*forward.z, distance: distance(origin,point) };
      }).filter(item => item.dot >= Math.cos(Math.PI/30)).sort((a,b) => b.dot-a.dot || a.distance-b.distance);
      for (const option of options) {
        this.queries++;
        const candidate = host.ray(origin, direction(origin,option.point), option.distance + 0.1);
        if (candidate && host.validAnchor(candidate.id) && distance(host.position,candidate.point) <= grappleConfig.range && this.clearLine(host,host.position,candidate)) { hit=candidate; break; }
      }
    }
    this.candidate = hit && host.validAnchor(hit.id) && distance(host.position, hit.point) <= grappleConfig.range && this.clearLine(host, host.position, hit) ? hit : null;
    if (this.state === 'IDLE' || this.state === 'AIMING') this.state = this.candidate ? 'AIMING' : 'IDLE';
  }
  begin(host: GrappleHost, dt: number, toggle: boolean, cancel: boolean) {
    this.iterations = 0; this.lengthRate = 0;
    if (cancel || (toggle && (this.attached || this.state === 'TRAVELING' || this.state === 'LAUNCHING'))) { this.release('Released'); return; }
    if (this.state === 'RELEASING') this.state = 'IDLE';
    if (toggle) {
      if (!this.candidate || !host.validAnchor(this.candidate.id) || !this.clearLine(host, host.position, this.candidate)) { this.fail('No clear target in range'); return; }
      this.anchor = { ...this.candidate, point: { ...this.candidate.point } }; this.tip = { ...host.position };
      this.state = 'LAUNCHING'; this.timer = 0; this.reason = ''; this.launches++; return;
    }
    if (this.state === 'FAILED') { this.timer -= dt; if (this.timer <= 0) this.state = 'IDLE'; return; }
    if (!this.anchor) return;
    if (!host.validAnchor(this.anchor.id)) { this.release('Anchor unavailable'); return; }
    if (this.state === 'LAUNCHING') this.state = 'TRAVELING';
    if (this.state === 'TRAVELING') {
      this.timer += dt;
      const remaining = distance(this.tip, this.anchor.point), travel = Math.min(remaining, grappleConfig.speed * dt);
      const dir = direction(this.tip, this.anchor.point), next = { x: this.tip.x + dir.x * travel, y: this.tip.y + dir.y * travel, z: this.tip.z + dir.z * travel };
      const hit = this.cast(host, this.tip, next);
      if (hit && (hit.id !== this.anchor.id || distance(hit.point, this.anchor.point) > 0.06)) { this.fail('Hook blocked'); return; }
      this.tip = next;
      if (remaining <= travel + 1e-6) { this.state = 'ATTACHED'; this.length = Math.max(grappleConfig.minimum, distance(host.position, this.anchor.point)); }
      else if (this.timer > 1 || distance(host.position, this.anchor.point) > grappleConfig.range) this.fail('Hook out of range');
    }
    if (this.attached && !this.clearLine(host, host.position, this.anchor)) this.release('Cable blocked');
  }
  prepare(host: GrappleHost, dt: number, reel: boolean, brake: boolean) {
    this.iterations = 0;
    if (!this.attached || !this.anchor) return null;
    if (!this.clearLine(host, host.position, this.anchor)) { this.release('Cable blocked'); return null; }
    this.motorSpeed = reel && !brake ? Math.min(grappleConfig.reelSpeed, this.motorSpeed + grappleConfig.motorAcceleration * dt) : 0;
    return { old: this.length, next: Math.max(grappleConfig.minimum, this.length - this.motorSpeed * dt), stalled: false };
  }
  project(host: GrappleHost, length: number) {
    if (!this.attached || !this.anchor) return;
    const error = distance(host.position, this.anchor.point) - length;
    if (error <= 0.001) return;
    const n = direction(host.position, this.anchor.point), amount = Math.min(error, grappleConfig.correctionCap);
    host.sweepCorrection({x:n.x*amount,y:n.y*amount,z:n.z*amount}); this.iterations++;
  }
  commit(host: GrappleHost, dt: number, plan: {old:number;next:number;stalled:boolean}) {
    if (!this.attached || !this.anchor) return;
    const d = distance(host.position, this.anchor.point);
    const stalled = plan.stalled || d > plan.next + (plan.next < plan.old ? 0.001 : grappleConfig.tolerance);
    this.length = stalled ? plan.old : plan.next;
    this.lengthRate = (this.length-plan.old)/dt;
    if (stalled) { this.motorSpeed=0; this.reason='Reel stalled'; } else this.reason='';
    this.residual=Math.max(0,d-this.length);
    this.errorTime=this.residual>grappleConfig.tolerance ? this.errorTime+dt : 0;
    if(this.errorTime>=grappleConfig.errorTimeout) {
      if(d<=grappleConfig.range) { this.length=d; this.lengthRate=0; this.reason='Cable paid out'; this.errorTime=0; this.residual=0; }
      else {this.release('Cable infeasible');return;}
    }
    this.state=this.lengthRate<0?'RETRACTING':d>=this.length-grappleConfig.tolerance?'TENSIONED':'ATTACHED';
  }
  projectVelocity(host: GrappleHost) {
    if(!this.attached || !this.anchor) return;
    const d=distance(host.position,this.anchor.point);
    if(d>1e-8 && d>=this.length-grappleConfig.tolerance) {
      const n=direction(this.anchor.point,host.position);
      const radial=host.velocity.x*n.x+host.velocity.y*n.y+host.velocity.z*n.z;
      const excess=Math.max(0,radial-this.lengthRate);
      host.velocity.x-=excess*n.x; host.velocity.y-=excess*n.y; host.velocity.z-=excess*n.z;
    }
  }
  solve(host: GrappleHost, dt: number, reel: boolean, brake: boolean) {
    const plan=this.prepare(host,dt,reel,brake); if(!plan)return;
    for(let i=0;i<grappleConfig.iterations;i++)this.project(host,plan.next);
    this.commit(host,dt,plan); this.projectVelocity(host);
  }
}
