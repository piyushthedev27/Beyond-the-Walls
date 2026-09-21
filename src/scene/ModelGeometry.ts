import { BufferGeometry, Float32BufferAttribute, BoxGeometry, IcosahedronGeometry, CylinderGeometry, Matrix4, Euler, Quaternion, Vector3, Color } from 'three';
type V = [
    number,
    number,
    number
];
type Ring = [
    number,
    number,
    number,
    number?,
    number?
];
/** Flat-shaded, vertex-coloured connected profiles. Components merge into a single draw per articulated part. */
export class ModelBuilder {
    private positions: number[] = [];
    private colors: number[] = [];
    add(g: BufferGeometry, p: V, s: V, color: string, r: V = [0, 0, 0]) { const flat = g.index ? g.toNonIndexed() : g; const matrix = new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), new Vector3(...s)); flat.applyMatrix4(matrix); const a = flat.getAttribute('position'), base = new Color(color); for (let i = 0; i < a.count; i++) {
        this.positions.push(a.getX(i), a.getY(i), a.getZ(i));
        const shade = 1 + (Math.sin(Math.floor(i / 3) * 17.13 + this.positions.length * .001) * .035);
        this.colors.push(base.r * shade, base.g * shade, base.b * shade);
    } if (flat !== g)
        flat.dispose(); g.dispose(); return this; }
    box(p: V, s: V, c: string, r: V = [0, 0, 0]) { return this.add(new BoxGeometry(), p, s, c, r); }
    ellipsoid(p: V, s: V, c: string, detail = 1) { return this.add(new IcosahedronGeometry(1, detail), p, s, c); }
    cylinder(p: V, s: V, c: string, r: V = [0, 0, 0]) { return this.add(new CylinderGeometry(1, 1, 1, 10), p, s, c, r); }
    profile(rings: Ring[], color: string, sides = 10, deform?: (point: V) => V) { const points: V[][] = rings.map(([y, x, z, cx = 0, cz = 0]) => Array.from({ length: sides }, (_, j) => { const a = j * Math.PI * 2 / sides; const p: V = [cx + Math.sin(a) * x, y, cz + Math.cos(a) * z]; return deform ? deform(p) : p; })); const vertices: number[] = []; const tri = (a: V, b: V, c: V) => vertices.push(...a, ...b, ...c); for (let i = 0; i < points.length - 1; i++)
        for (let j = 0; j < sides; j++) {
            const k = (j + 1) % sides;
            tri(points[i][j], points[i][k], points[i + 1][j]);
            tri(points[i][k], points[i + 1][k], points[i + 1][j]);
        } for (const [i, top] of [[0, false], [rings.length - 1, true]] as const) {
        const ring = rings[i], center: V = [ring[3] ?? 0, ring[0], ring[4] ?? 0];
        for (let j = 0; j < sides; j++) {
            const k = (j + 1) % sides;
            tri(center, points[i][top ? j : k], points[i][top ? k : j]);
        }
    } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(vertices, 3)); return this.add(g, [0, 0, 0], [1, 1, 1], color); }
    finish() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.positions, 3)); g.setAttribute('color', new Float32BufferAttribute(this.colors, 3)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
}
