import { afterEach, describe, expect, it } from 'vitest';
import { controls, createPlayerSimulation, type PlayerSimulation } from '../src/game/PlayerSimulation';
import { FixedClock } from '../src/game/FixedClock';
let sim: PlayerSimulation;
afterEach(() => sim?.dispose());
async function setup(x = 0, y = 0.92, z = 3) {
  sim = await createPlayerSimulation();
  sim.position = { x, y, z }; sim.previous = { ...sim.position };
  sim.collider.setTranslation(sim.position); sim.world.step();
  return controls();
}
function ticks(input: ReturnType<typeof controls>, n: number) { for (let i = 0; i < n; i++) sim.step(1 / 60, input); }
describe('Phase 2 capsule and camera', () => {
  it('rests on the floor without drift', async () => {
    const input = await setup(); ticks(input, 600);
    expect(sim.grounded).toBe(true); expect(sim.position.y).toBeCloseTo(0.91, 2); expect(sim.recoveries).toBe(0);
  });
  it('accelerates, brakes and normalizes diagonal input', async () => {
    const input = await setup(); ticks(input, 10); input.x = input.z = 1; ticks(input, 45);
    expect(Math.hypot(sim.velocity.x, sim.velocity.z)).toBeCloseTo(7, 1);
    input.brake = true; ticks(input, 20); expect(Math.hypot(sim.velocity.x, sim.velocity.z)).toBeCloseTo(2, 1);
  });
  it('jumps once, rejects an airborne jump and lands', async () => {
    const input = await setup(); ticks(input, 10); input.jump = true; ticks(input, 1);
    const vy = sim.velocity.y; input.jump = true; ticks(input, 1); expect(sim.velocity.y).toBeLessThan(vy);
    ticks(input, 100); expect(sim.grounded).toBe(true); expect(sim.position.y).toBeCloseTo(0.91, 2);
  });
  it('sweeps a thin wall at the 60 m/s cap', async () => {
    const input = await setup(0, 2, -8); sim.velocity.z = -60; ticks(input, 1);
    expect(sim.position.z).toBeGreaterThan(-8.61); expect(Math.abs(sim.velocity.z)).toBeLessThan(0.01);
  });
  it('sweeps the floor at 60 m/s', async () => {
    const input = await setup(0, 1.2, 0); sim.velocity.y = -60; ticks(input, 1);
    expect(sim.position.y).toBeGreaterThan(0.89); expect(sim.grounded).toBe(true);
  });
  it('sweeps the low ceiling at 60 m/s', async () => {
    const input = await setup(-6, 1, -3); sim.velocity.y = 60; ticks(input, 1);
    expect(sim.position.y).toBeLessThan(1.51); expect(sim.velocity.y).toBeLessThanOrEqual(0.01);
  });
  it('slides along a wall and stops at its corner', async () => {
    const input = await setup(3, 1, -8.5); input.x = input.z = 1; ticks(input, 120);
    expect(sim.position.x).toBeLessThan(4.56); expect(sim.position.z).toBeGreaterThan(-8.61); expect(sim.recoveries).toBe(0);
  });
  it('climbs a 30 degree ramp', async () => {
    const input = await setup(7, 0.92, 7.5); ticks(input, 10); input.z = 1; ticks(input, 50);
    expect(sim.position.y).toBeGreaterThan(1.7); expect(sim.grounded).toBe(true);
  });
  it('cannot climb a 60 degree ramp', async () => {
    const input = await setup(-7, 0.92, 8.5); ticks(input, 10); input.z = 1; ticks(input, 120);
    expect(sim.position.y).toBeLessThan(1.5);
  });
  it('retracts the camera before a thin wall', async () => {
    await setup(); expect(sim.cameraDistance({ x: 0, y: 2, z: -7 }, { x: 0, y: 0, z: -5 })).toBeLessThan(0.4);
    expect(sim.cameraDistance({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: 5 })).toBe(1);
  });
  it('recovers non-finite state without propagating NaN', async () => {
    const input = await setup(); ticks(input, 5); sim.position.x = NaN; ticks(input, 1);
    expect(Object.values(sim.position).every(Number.isFinite)).toBe(true); expect(sim.recoveries).toBe(1);
  });
  it('rejects deep initial penetration and restores a safe position', async () => {
    const input = await setup(); ticks(input, 5);
    sim.position = { x: 0, y: 1, z: -9 }; sim.collider.setTranslation(sim.position); sim.world.step(); ticks(input, 1);
    expect(sim.recoveries).toBe(1); expect(sim.position.z).toBeCloseTo(3, 4);
  });
  it('bounds a stalled frame to five swept steps', async () => {
    const input = await setup(0, 2, -7); sim.velocity.z = -60;
    const clock = new FixedClock(); clock.setRunning(true); clock.advance(0);
    clock.advance(2, dt => sim.step(dt, input));
    expect(clock.stepsLastFrame).toBe(5); expect(clock.droppedSeconds).toBeGreaterThan(1.9);
    expect(sim.position.z).toBeGreaterThan(-8.61); expect(sim.recoveries).toBe(0);
  });
  it('slides down a steep slope after contact', async () => {
    const input = await setup(-7, 3.8, 6); ticks(input, 15); const z = sim.position.z;
    ticks(input, 40); expect(sim.position.z).toBeGreaterThan(z); expect(sim.position.y).toBeLessThan(3);
  });
  it('resolves a safety-cap impact onto the walkable slope', async () => {
    const input = await setup(7, 3, 4); sim.velocity.y = -60; ticks(input, 3);
    expect(sim.position.y).toBeGreaterThan(1.8); expect(sim.penetration).toBeLessThan(0.03);
    expect(sim.grounded).toBe(true); expect(sim.recoveries).toBe(0);
  });
  it('produces the same result at 30, 60 and 144 rendered frames per second', async () => {
    const results = [];
    for (const fps of [30, 60, 144]) {
      const input = await setup(); input.z = 1;
      const clock = new FixedClock(); clock.setRunning(true); clock.advance(0);
      for (let i = 0; i < fps; i++) clock.advance(1 / fps, dt => sim.step(dt, input));
      results.push({ ...sim.position }); if (fps !== 144) sim.dispose();
    }
    expect(results[0]).toEqual(results[1]); expect(results[1]).toEqual(results[2]);
  });
});






