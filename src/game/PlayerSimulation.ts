import RAPIER from '@dimforge/rapier3d-compat';

export type Vec = { x: number; y: number; z: number };
export type Controls = { x: number; z: number; jump: boolean; brake: boolean; yaw: number; pitch: number };
export const controls = (): Controls => ({ x: 0, z: 0, jump: false, brake: false, yaw: 0, pitch: 0.2 });
export const fixtures = [
  { name: 'Ground', p: [0, -0.5, 0], s: [40, 1, 40], angle: 0 },
  { name: 'Thin wall', p: [0, 2, -9], s: [10, 4, 0.08], angle: 0 },
  { name: 'Corner', p: [5, 2, -6], s: [0.2, 4, 6], angle: 0 },
  { name: 'Ceiling', p: [-6, 2.6, -3], s: [4, 0.4, 4], angle: 0 },
  { name: 'Walkable ramp', p: [7, 0.95, 4], s: [4, 0.4, 5], angle: Math.PI / 6 },
  { name: 'Steep ramp', p: [-7, 1.7, 6], s: [4, 0.4, 4], angle: Math.PI / 3 },
] as const;
let initialization: Promise<void> | undefined;
export async function createPlayerSimulation() {
  await (initialization ??= RAPIER.init());
  return new PlayerSimulation();
}

/** The static Rapier world supplies sweeps only; this controller owns velocity and time. */
export class PlayerSimulation {
  readonly world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  readonly collider;
  readonly controller;
  position: Vec = { x: 0, y: 0.92, z: 3 };
  previous: Vec = { ...this.position };
  velocity: Vec = { x: 0, y: 0, z: 0 };
  grounded = false;
  yaw = 0;
  recoveries = 0;
  contacts = 0;
  penetration = 0;
  private cameraShape = new RAPIER.Ball(0.2);
  private safe = { ...this.position };
  constructor() {
    for (const f of fixtures) this.world.createCollider(RAPIER.ColliderDesc.cuboid(f.s[0] / 2, f.s[1] / 2, f.s[2] / 2)
      .setTranslation(f.p[0], f.p[1], f.p[2]).setRotation({ x: Math.sin(f.angle / 2), y: 0, z: 0, w: Math.cos(f.angle / 2) }));
    this.collider = this.world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.35).setTranslation(0, 0.92, 3));
    this.controller = this.world.createCharacterController(0.01);
    this.controller.disableAutostep();
    this.controller.setMaxSlopeClimbAngle(Math.PI / 4);
    this.controller.setMinSlopeSlideAngle(Math.PI / 4);
    this.controller.enableSnapToGround(0.15);
    this.controller.setApplyImpulsesToDynamicBodies(false);
    this.world.step();
  }
  reset() {
    this.position = { x: 0, y: 0.92, z: 3 }; this.previous = { ...this.position };
    this.safe = { ...this.position }; this.velocity = { x: 0, y: 0, z: 0 };
    this.grounded = false; this.yaw = 0; this.recoveries = 0;
    this.collider.setTranslation(this.position); this.world.step();
  }
  private recover() {
    this.position = { ...this.safe }; this.previous = { ...this.safe };
    this.velocity = { x: 0, y: 0, z: 0 }; this.recoveries++;
    this.collider.setTranslation(this.position); this.world.step();
  }
  step(dt: number, input: Controls) {
    if (![...Object.values(this.position), ...Object.values(this.velocity)].every(Number.isFinite)) { this.recover(); return; }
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
    if (input.jump && this.grounded) { this.velocity.y = Math.sqrt(2 * 22 * 1.2); this.grounded = false; }
    input.jump = false;
    this.velocity.y -= 22 * dt;
    const magnitude = Math.hypot(this.velocity.x, this.velocity.y, this.velocity.z);
    if (magnitude > 60) for (const axis of ['x', 'y', 'z'] as const) this.velocity[axis] *= 60 / magnitude;
    this.controller.computeColliderMovement(this.collider, { x: this.velocity.x * dt, y: this.velocity.y * dt, z: this.velocity.z * dt });
    const movement = this.controller.computedMovement();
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
    if (this.grounded) this.velocity.y = 0;
    this.position.x += movement.x; this.position.y += movement.y; this.position.z += movement.z;
    if (!Object.values(this.position).every(Number.isFinite) || this.position.y < -10 || Math.abs(this.position.x) > 22 || Math.abs(this.position.z) > 22) {
      this.position = { ...this.safe }; this.previous = { ...this.safe }; this.velocity = { x: 0, y: 0, z: 0 }; this.recoveries++;
    }
    this.collider.setTranslation(this.position); this.world.step();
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
    if (Math.hypot(x, z) > 0.01) {
      const target = Math.atan2(x, z), difference = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      this.yaw += Math.max(-10 * dt, Math.min(10 * dt, difference));
    }
  }
  cameraDistance(pivot: Vec, delta: Vec) {
    const hit = this.world.castShape(pivot, { x: 0, y: 0, z: 0, w: 1 }, delta, this.cameraShape, 0.02, 1, true, undefined, undefined, this.collider);
    return hit ? Math.max(0, hit.time_of_impact - 0.02) : 1;
  }
  dispose() { this.world.removeCharacterController(this.controller); this.world.free(); }
}





