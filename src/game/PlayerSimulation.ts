import { TargetAssist } from './TargetAssist';
import { GiantEncounter, giantZones, giantConfig } from './GiantEncounter';
import { DummyCombat, combatFixtures, dummyZones } from './DummyCombat';
import { cityParts, cityAnchors, type LevelId } from './CityLayout';
import { PracticeRoute } from './PracticeRoute';
import { softAccelerationScale } from './FollowCamera';
import { GasTank, gasConfig } from './GasTank';
import { DualGrapple, reelSelection } from './DualGrapple';
import { type Hit } from './SingleGrapple';
import RAPIER from '@dimforge/rapier3d-compat';

export type Vec = { x: number; y: number; z: number };
export type Controls = { x: number; z: number; jump: boolean; brake: boolean; yaw: number; pitch: number; hook?: boolean; cancel?: boolean; reel?: boolean; hookRight?: boolean; selectLeft?: boolean; selectRight?: boolean; boostHeld?: boolean; lock?: boolean; attack?: boolean };
export const controls = (): Controls => ({ x: 0, z: 0, jump: false, brake: false, yaw: 0, pitch: 0.2 });
export const fixtures = [
  { name: 'Grapple beam', p: [0, 9, -4], s: [12, 1, 1], angle: 0 },
  { name: 'Grapple tower', p: [12, 6, -10], s: [2, 12, 2], angle: 0 },
  { name: 'Ground', p: [0, -0.5, 0], s: [40, 1, 40], angle: 0 },
  { name: 'Thin wall', p: [0, 2, -9], s: [10, 4, 0.08], angle: 0 },
  { name: 'Corner', p: [5, 2, -6], s: [0.2, 4, 6], angle: 0 },
  { name: 'Ceiling', p: [-6, 2.6, -3], s: [4, 0.4, 4], angle: 0 },
  { name: 'Walkable ramp', p: [7, 0.95, 4], s: [4, 0.4, 5], angle: Math.PI / 6 },
  { name: 'Steep ramp', p: [-7, 1.7, 6], s: [4, 0.4, 4], angle: Math.PI / 3 },
] as const;
let initialization: Promise<void> | undefined;
export async function createPlayerSimulation(level: LevelId = 'training') {
  await (initialization ??= RAPIER.init());
  return new PlayerSimulation(level);
}

/** The static Rapier world supplies sweeps only; this controller owns velocity and time. */
export class PlayerSimulation {
  readonly assist = new TargetAssist();
  get encounterLevel(){return this.level==='encounter'||this.level==='mission';}
  readonly giant = new GiantEncounter();
  playerHealth=100; invulnerableTicks=0; hitsTaken=0;
  readonly giantCollider?: RAPIER.Collider;
  get cityLevel(){return this.level==='city'||this.encounterLevel;}
  readonly combat = new DummyCombat();
  readonly route = new PracticeRoute();
  readonly gas = new GasTank();
  boosting = false;
  boostScale = 0;
  refilling = false;
  supplyHoldSeconds = 0;
  private jumpHoldBlocked = false;
  get aimPoints() { return this.cityLevel ? cityAnchors.map(a=>a.point).sort((a,b)=>Math.hypot(a.x-this.position.x,a.y-this.position.y,a.z-this.position.z)-Math.hypot(b.x-this.position.x,b.y-this.position.y,b.z-this.position.z)).slice(0,8) : [{ x:0, y:8.5, z:-4 }, { x:11, y:10, z:-10 }]; }
  readonly grapples = new DualGrapple();
  readonly hook = this.grapples.left;
  readonly hookRight = this.grapples.right;
  aimOrigin: Vec = { x: 0, y: 2.5, z: 8 };
  aimDirection: Vec = { x: 0, y: -0.2, z: -1 };
  readonly world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  readonly collider;
  readonly controller;
  position: Vec = { x: 0, y: 0.92, z: 3 };
  previous: Vec = { ...this.position };
  velocity: Vec = { x: 0, y: 0, z: 0 };
  grounded = false;
  yaw = 0;
  previousYaw = 0;
  landingCompression = 0;
  recoveries = 0;
  contacts = 0;
  penetration = 0;
  private cameraShape = new RAPIER.Ball(0.2);
  private safe = { ...this.position };
  outsideCity = false;
  private eligible = new Set<number>();
  constructor(readonly level: LevelId = 'training') {
    for (const f of (this.cityLevel ? cityParts.filter(p=>p.solid) : level==='combat'?combatFixtures:fixtures)) { const c = this.world.createCollider(RAPIER.ColliderDesc.cuboid(f.s[0] / 2, f.s[1] / 2, f.s[2] / 2)
      .setTranslation(f.p[0], f.p[1], f.p[2]).setRotation({ x: Math.sin(f.angle / 2), y: 0, z: 0, w: Math.cos(f.angle / 2) }));
      if ('grapple' in f ? f.grapple : f.p[1]>0) this.eligible.add(c.handle);
    }
    if(level==='combat'){const {half,center}=dummyZones.body;this.world.createCollider(RAPIER.ColliderDesc.cuboid(half.x,half.y,half.z).setTranslation(center.x,center.y,center.z));}
    if(this.encounterLevel)this.giantCollider=this.world.createCollider(RAPIER.ColliderDesc.capsule(5.4,2.1).setTranslation(0,7.5,-61));
    this.collider = this.world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.35).setTranslation(0, 0.92, 3));
    this.controller = this.world.createCharacterController(0.01);
    this.controller.disableAutostep();
    this.controller.setMaxSlopeClimbAngle(Math.PI / 4);
    this.controller.setMinSlopeSlideAngle(Math.PI / 4);
    this.controller.enableSnapToGround(0.15);
    this.controller.setApplyImpulsesToDynamicBodies(false);
    this.reset();
    this.world.step();
  }
  reset() { this.assist.reset();this.giant.reset();this.playerHealth=100;this.invulnerableTicks=this.hitsTaken=0;this.giantCollider?.setEnabled(true);this.giantCollider?.setTranslation({x:0,y:7.5,z:-61});this.combat.reset(); this.outsideCity=false; this.refilling=false; this.route.reset(); this.grapples.reset(); this.gas.reset(); this.boosting=false; this.boostScale=0; this.jumpHoldBlocked=false;this.supplyHoldSeconds=0;
    this.position = { x: 0, y: 0.92, z: this.level==='encounter'?-46:this.cityLevel?14:3 }; this.previous = { ...this.position };
    this.safe = { ...this.position }; this.velocity = { x: 0, y: 0, z: 0 };
    this.grounded = false; this.yaw = this.previousYaw = 0; this.landingCompression=0; this.recoveries = 0;
    this.collider.setTranslation(this.position); this.world.step();
  }
  private recover() {
    this.combat.interrupt();
    this.grapples.release('Safety recovery');
    this.position = { ...this.safe }; this.previous = { ...this.safe };
    this.velocity = { x: 0, y: 0, z: 0 }; this.recoveries++;
    this.collider.setTranslation(this.position); this.world.step();
  }
  step(dt: number, input: Controls) {
    const recoveriesBefore=this.recoveries;
    const attackPressed=!!input.attack,lockPressed=!!input.lock;input.attack=input.lock=false;
    if(this.outsideCity||this.playerHealth<=0)return;
    this.invulnerableTicks=Math.max(0,this.invulnerableTicks-1);
    if (![...Object.values(this.position), ...Object.values(this.velocity)].every(Number.isFinite)) { this.recover(); return; }
    if(this.encounterLevel){
      this.giant.step(this.position,(a,b)=>this.visible(a,b),delta=>{
        const hit=this.world.castShape({x:this.giant.position.x,y:7.5,z:this.giant.position.z},{x:0,y:0,z:0,w:1},delta,new RAPIER.Capsule(5.4,2.1),0.02,1,true,undefined,undefined,this.giantCollider,undefined,c=>c.translation().y>0);
        const f=hit?Math.max(0,hit.time_of_impact-0.01):1;return {x:delta.x*f,y:0,z:delta.z*f};
      });
      this.giantCollider?.setTranslation({x:this.giant.position.x,y:7.5,z:this.giant.position.z});this.world.step();
    }
    if(this.level==='mission')this.assist.step(lockPressed,this.position,this.aimOrigin,this.aimDirection,this.giant,(a,b)=>this.visible(a,b));
    this.hook.aim(this, this.aimOrigin, this.aimDirection);
    this.hookRight.candidate = this.hook.candidate;
    if (this.hookRight.state === 'IDLE' || this.hookRight.state === 'AIMING') this.hookRight.state = this.hookRight.candidate ? 'AIMING' : 'IDLE';
    this.hookRight.queries = 0;
    this.hook.begin(this, dt, !!input.hook, !!input.cancel);
    this.hookRight.begin(this, dt, !!input.hookRight, !!input.cancel);
    input.hook = input.hookRight = input.cancel = false;
    this.previousYaw=this.yaw;
    this.landingCompression*=Math.exp(-12*dt);
    const wasGrounded=this.grounded;
    this.previous = { ...this.position };
    const length = Math.max(1, Math.hypot(input.x, input.z));
    const x = (input.x * Math.cos(input.yaw) - input.z * Math.sin(input.yaw)) / length;
    const z = (-input.x * Math.sin(input.yaw) - input.z * Math.cos(input.yaw)) / length;
    const speed = input.brake ? 2 : 7;
    if (this.grounded) {
      const dx = x * speed - this.velocity.x, dz = z * speed - this.velocity.z;
      const scale = Math.min(1, 25 * dt / (Math.hypot(dx, dz) || 1));
      this.velocity.x += dx * scale; this.velocity.z += dz * scale;
    } else {
      this.velocity.x = (this.velocity.x + x * 7 * dt) * Math.exp(-(input.brake ? 2 : 0.08) * dt);
      this.velocity.z = (this.velocity.z + z * 7 * dt) * Math.exp(-(input.brake ? 2 : 0.08) * dt);
    }
    if (!input.boostHeld) this.jumpHoldBlocked=false;
    const jumped = input.jump && this.grounded;
    if (jumped) this.jumpHoldBlocked=true;
    if (input.jump && this.grounded) { this.velocity.y = Math.sqrt(2 * 22 * 1.2); this.grounded = false; }
    input.jump = false;
    this.velocity.y -= 22 * dt;
    const selected = reelSelection(!!input.reel, !!input.selectLeft, !!input.selectRight);
    const boostRequested = !!input.boostHeld && !this.grounded && !this.jumpHoldBlocked && !input.brake;
    const reelCount = input.brake ? 0 : Number(selected[0] && this.hook.attached && this.hook.length>2.000001) + Number(selected[1] && this.hookRight.attached && this.hookRight.length>2.000001);
    const fuelScale=this.gas.scale(dt,boostRequested,reelCount);
    this.boostScale=boostRequested?fuelScale:0; this.boosting=this.boostScale>0;
    if(this.boosting){
      const pitch=Math.max(-gasConfig.pitchLimit,Math.min(gasConfig.pitchLimit,input.pitch));
      const acceleration=gasConfig.boostAcceleration*dt*this.boostScale*softAccelerationScale(Math.hypot(this.velocity.x,this.velocity.y,this.velocity.z));
      this.velocity.x-=Math.sin(input.yaw)*Math.cos(pitch)*acceleration;
      this.velocity.y-=Math.sin(pitch)*acceleration;
      this.velocity.z-=Math.cos(input.yaw)*Math.cos(pitch)*acceleration;
      this.gas.consume(gasConfig.boostRate*dt*this.boostScale);
    }
    if(input.brake) this.velocity.y*=Math.exp(-2*dt);
    const magnitude = Math.hypot(this.velocity.x, this.velocity.y, this.velocity.z);
    if (magnitude > 60) for (const axis of ['x', 'y', 'z'] as const) this.velocity[axis] *= 60 / magnitude;
    this.controller.computeColliderMovement(this.collider, { x: this.velocity.x * dt, y: this.velocity.y * dt, z: this.velocity.z * dt });
    const movement = this.controller.computedMovement();
    const impactSpeed=Math.max(0,-this.velocity.y);
    this.contacts = this.controller.numComputedCollisions();
    let walkableContact = false;
    for (let i = 0; i < this.contacts; i++) {
      const n = this.controller.computedCollision(i)!.normal1;
      if (n.y >= Math.cos(Math.PI / 4)) walkableContact = true;
      const dot = this.velocity.x * n.x + this.velocity.y * n.y + this.velocity.z * n.z;
      if (n.y >= Math.cos(Math.PI / 4) && this.velocity.y <= 0) { this.velocity.y = 0; continue; }
      if (dot < 0) { this.velocity.x -= dot * n.x; this.velocity.y -= dot * n.y; this.velocity.z -= dot * n.z; }
    }
    this.grounded = this.controller.computedGrounded() && walkableContact;
    if(this.grounded && !wasGrounded && impactSpeed>2) this.landingCompression=Math.min(0.12,impactSpeed*0.008);
    if (this.grounded) this.velocity.y = 0;
    this.position.x += movement.x; this.position.y += movement.y; this.position.z += movement.z;
    if (!Object.values(this.position).every(Number.isFinite) || this.position.y < -10 || Math.abs(this.position.x) > (this.cityLevel?80:22) || Math.abs(this.position.z) > (this.cityLevel?80:22)) {
      if(this.cityLevel){this.outsideCity=true;this.grapples.release('Outside city boundary');return;}
      this.combat.interrupt();this.grapples.release('Outside training area');
      this.position = { ...this.safe }; this.previous = { ...this.safe }; this.velocity = { x: 0, y: 0, z: 0 }; this.recoveries++;
    }
    this.collider.setTranslation(this.position); this.world.step();
    this.grapples.solve(this, dt, selected[0], selected[1], input.brake, fuelScale);
    const acceptedReels=Number(this.hook.lengthRate<0)+Number(this.hookRight.lengthRate<0);
    this.gas.consume(gasConfig.reelRate*dt*fuelScale*acceptedReels);
    const solvedSpeed = Math.hypot(this.velocity.x, this.velocity.y, this.velocity.z);
    if (solvedSpeed > 60) for (const axis of ['x', 'y', 'z'] as const) this.velocity[axis] *= 60 / solvedSpeed;
    this.penetration = 0;
    this.world.collidersWithAabbIntersectingAabb(this.position, { x: 0.36, y: 0.91, z: 0.36 }, other => {
      if (other.handle !== this.collider.handle) {
        const contact = this.collider.contactCollider(other, 0);
        if (contact) this.penetration = Math.max(this.penetration, -contact.distance);
      }
      return true;
    });
    if (this.penetration > 0.03) this.recover();
    else if (this.grounded) this.safe = { ...this.position };
    this.refilling = this.grounded && Math.hypot(this.velocity.x,this.velocity.z)<0.2 && Math.hypot(this.position.x-gasConfig.supplyX,this.position.z-gasConfig.supplyZ)<=gasConfig.supplyRadius;
    this.supplyHoldSeconds=this.refilling?this.supplyHoldSeconds+dt:0;
    if(this.supplyHoldSeconds+1e-8>=gasConfig.refillSeconds){this.gas.refill();this.combat.refill();}
    this.route.update({y:this.position.y,grounded:this.grounded,left:this.hook.attached,right:this.hookRight.attached,reeling:this.hook.lengthRate<0||this.hookRight.lengthRate<0,boosting:this.boosting,gas:this.gas.amount,refilling:this.refilling,recovered:this.recoveries>0});
    if(this.recoveries===recoveriesBefore){
      if(this.level==='combat')this.combat.step(this,attackPressed,input.yaw);
      if(this.encounterLevel){
        // Capture both contacts while their attackers are alive, then apply the damage batch.
        const strike=this.giant.strike(this.previous,this.position,(a,b)=>this.visible(a,b));
        const events=this.combat.damageEvents;
        this.combat.step({previous:this.previous,position:this.position,velocity:this.velocity,ray:(o,d,m)=>this.environmentRay(o,d,m),target:{position:this.giant.position,previous:this.giant.previous,yaw:this.giant.yaw,previousYaw:this.giant.previousYaw,zones:giantZones}},attackPressed,input.yaw);
        if(this.combat.damageEvents!==events)this.giant.react(this.combat.lastZone,this.combat.health,this.position);
        if(this.giant.state==='DEFEATED')this.giantCollider?.setEnabled(false);
        if(strike)this.receiveStrike();
      }
    }
    input.attack=false;
    if((this.level==='combat'||this.encounterLevel)&&this.combat.state!=='READY')this.yaw=this.combat.yaw;
    else if (Math.hypot(x, z) > 0.01) {
      const target = Math.atan2(x, z), difference = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      this.yaw += Math.max(-10 * dt, Math.min(10 * dt, difference));
    }
  }
  receiveStrike(){
    if(this.playerHealth<=0||this.invulnerableTicks>0)return;
    this.playerHealth=Math.max(0,this.playerHealth-giantConfig.damage);this.invulnerableTicks=giantConfig.invulnerability;this.hitsTaken++;this.supplyHoldSeconds=0;this.combat.interrupt();
    const dx=this.position.x-this.giant.position.x,dz=this.position.z-this.giant.position.z,d=Math.hypot(dx,dz)||1;
    this.velocity.x+=dx/d*8;this.velocity.z+=dz/d*8;this.velocity.y+=4;
    if(this.playerHealth===0){this.grapples.release('Player defeated');this.velocity={x:0,y:0,z:0};}
  }
  environmentRay(origin:Vec,dir:Vec,max:number):Hit|null{
    const hit=this.world.castRayAndGetNormal(new RAPIER.Ray(origin,dir),max,true,undefined,undefined,this.collider,undefined,c=>c.handle!==this.giantCollider?.handle);
    return hit?{id:hit.collider.handle,distance:hit.timeOfImpact,normal:hit.normal,point:{x:origin.x+dir.x*hit.timeOfImpact,y:origin.y+dir.y*hit.timeOfImpact,z:origin.z+dir.z*hit.timeOfImpact}}:null;
  }
  private visible(a:Vec,b:Vec){const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);if(d<0.001)return true;const hit=this.environmentRay(a,{x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d},d);return !hit||hit.distance>=d-0.001;}
  ray(origin: Vec, dir: Vec, max: number): Hit | null {
    const hit = this.world.castRayAndGetNormal(new RAPIER.Ray(origin, dir), max, true, undefined, undefined, this.collider);
    return hit ? { id: hit.collider.handle, distance: hit.timeOfImpact, normal: hit.normal, point: { x: origin.x + dir.x * hit.timeOfImpact, y: origin.y + dir.y * hit.timeOfImpact, z: origin.z + dir.z * hit.timeOfImpact } } : null;
  }
  validAnchor(id: number) { const collider = this.world.getCollider(id); return !!collider && collider.isEnabled() && collider.handle !== this.collider.handle && this.eligible.has(id); }
  sweepCorrection(delta: Vec) {
    this.controller.disableSnapToGround();
    this.controller.computeColliderMovement(this.collider, delta);
    const moved = this.controller.computedMovement();
    this.controller.enableSnapToGround(0.15);
    this.position.x += moved.x; this.position.y += moved.y; this.position.z += moved.z;
    if (moved.y > 0.001) this.grounded = false;
    this.collider.setTranslation(this.position); this.world.step(); return moved;
  }
  cameraDistance(pivot: Vec, delta: Vec) {
    const hit = this.world.castShape(pivot, { x: 0, y: 0, z: 0, w: 1 }, delta, this.cameraShape, 0.02, 1, true, undefined, undefined, this.collider);
    return hit ? Math.max(0, hit.time_of_impact - 0.02) : 1;
  }
  dispose() { this.world.removeCharacterController(this.controller); this.world.free(); }
}
