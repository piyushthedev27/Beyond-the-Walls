import { describe, it, expect } from 'vitest';
import { scoutBody, scoutLeg } from '../src/scene/CharacterModels';
import { giantBody, giantArm, giantHand } from '../src/scene/GiantModelGeometry';
import { ModelBuilder } from '../src/scene/ModelGeometry';
describe('reference model delivery constraints', () => {
    it('keeps scout within its visual height and triangle budget in both poses', () => { for (const equipped of [false, true]) {
        const body = scoutBody(equipped), leg = scoutLeg();
        expect(body.boundingBox!.max.y).toBeLessThan(1.87);
        expect(leg.boundingBox!.min.y + .9).toBeGreaterThanOrEqual(0);
        expect((body.getAttribute('position').count + 2 * leg.getAttribute('position').count) / 3).toBeLessThan(15000);
        body.dispose();
        leg.dispose();
    } });
    it('keeps the full giant within the 15 m silhouette and 20k budget', () => { const body = giantBody(), arm = giantArm(), hand = giantHand(); expect(body.boundingBox!.max.y).toBeCloseTo(15.04, 2); expect(body.boundingBox!.min.y).toBeGreaterThanOrEqual(0); expect((body.getAttribute('position').count + 2 * arm.getAttribute('position').count + hand.getAttribute('position').count) / 3).toBeLessThan(20000); for (const g of [body, arm, hand])
        g.dispose(); });
    it('produces finite vertices and unit normals for every delivered part', () => { for (const g of [scoutBody(), scoutBody(true), scoutLeg(), giantBody(), giantArm(), giantHand()]) {
        const p = g.getAttribute('position'), n = g.getAttribute('normal');
        expect(n.count).toBe(p.count);
        for (let i = 0; i < p.count; i++) {
            expect(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))).toBe(true);
            expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 4);
        }
        g.dispose();
    } });
    it('points profile side normals outward and cap normals away from the solid', () => { const g = new ModelBuilder().profile([[0, 1, 1], [2, 1, 1]], '#fff', 8).finish(), p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) {
        if (Math.abs(n.getY(i)) < .5)
            expect(p.getX(i) * n.getX(i) + p.getZ(i) * n.getZ(i)).toBeGreaterThan(0);
        else
            expect(n.getY(i) * (p.getY(i) - 1)).toBeGreaterThan(0);
    } g.dispose(); });
});
