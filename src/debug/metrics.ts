import {Mesh,InstancedMesh,Texture,Light,type Object3D} from 'three';
import {BenchmarkSamples} from './BenchmarkSamples';
import {sound} from '../game/Sound';
import { runtime } from '../game/runtime';

export const DEBUG = import.meta.env.DEV || import.meta.env.VITE_DEBUG === '1';
export const benchmarkSamples=DEBUG?new BenchmarkSamples():null;
const frameTimes = new Float64Array(600);
let cursor = 0;
let count = 0;
let revision = 0;
let lastFrame = 0;
let calls = 0;
let triangles = 0;
let geometries = 0;
let textures = 0;
let cpuMs = 0;
let width = 0;
let height = 0;
let dpr = 1;
let gpu = 'Unavailable';

let inventory={objects:0,meshInstances:0,lights:0,shadowLights:0,geometryBytes:0,knownTextureBytes:0,unknownTextures:0,postprocessingPasses:0};
export function recordInventory(scene:Object3D){if(!DEBUG)return;const geometries=new Set<Mesh['geometry']>(),texturesSeen=new Set<Texture>();inventory={objects:0,meshInstances:0,lights:0,shadowLights:0,geometryBytes:0,knownTextureBytes:0,unknownTextures:0,postprocessingPasses:0};scene.traverse(o=>{inventory.objects++;if(o instanceof Light){inventory.lights++;if(o.castShadow)inventory.shadowLights++;}if(o instanceof Mesh){inventory.meshInstances+=o instanceof InstancedMesh?o.count:1;geometries.add(o.geometry);if(o instanceof InstancedMesh)inventory.geometryBytes+=o.instanceMatrix.array.byteLength;for(const mat of Array.isArray(o.material)?o.material:[o.material])for(const value of Object.values(mat))if(value instanceof Texture)texturesSeen.add(value);}});for(const g of geometries){for(const a of Object.values(g.attributes))inventory.geometryBytes+=a.array.byteLength;inventory.geometryBytes+=g.index?.array.byteLength??0;}for(const t of texturesSeen){const image=t.image as {width?:number;height?:number}|undefined;if(image?.width&&image.height)inventory.knownTextureBytes+=image.width*image.height*4*(t.generateMipmaps?4/3:1);else inventory.unknownTextures++;}}
export function recordFrame(ms: number) {
  if (!DEBUG || !Number.isFinite(ms) || ms <= 0) return;
  frameTimes[cursor] = ms;
  cursor = (cursor + 1) % frameTimes.length;
  count = Math.min(count + 1, frameTimes.length);
  lastFrame = ms;
  revision++;
}
export function recordRenderer(values: {
  calls: number; triangles: number; geometries: number; textures: number;
  cpuMs: number; width: number; height: number; dpr: number;
}) {
  if (!DEBUG) return;
  ({ calls, triangles, geometries, textures, cpuMs, width, height, dpr } = values);
  benchmarkSamples?.record(lastFrame,cpuMs,{calls,triangles,geometries,textures,queries:(runtime.simulation?.hook.queries??0)+(runtime.simulation?.hookRight.queries??0)+(runtime.simulation?.combat.queries??0)+runtime.cameraMetrics.queries,particles:runtime.feedback.active,voices:sound.active});
}
export function setGpu(value: string) { gpu = value; }
export function resetSamples() { count = 0; cursor = 0; revision = 0; }

export function snapshot() {
  const sorted = Array.from(frameTimes.subarray(0, count)).sort((a, b) => a - b);
  const sum = sorted.reduce((total, n) => total + n, 0);
  const p = (q: number) => sorted[Math.max(0, Math.ceil(count * q) - 1)] ?? 0;
  return {
    inventory:{...inventory},
    feedback:{particles:runtime.feedback.active,trails:runtime.feedback.trails.filter(t=>t.life>0).length,events:runtime.feedback.emitted,dropped:runtime.feedback.dropped,full:runtime.fullEffects,audioVoices:sound.active,audioLoops:sound.loops,audioLoopNames:sound.voices.flatMap(v=>v?.loop?[v.loop]:[]),audioPlayed:sound.played,audioDropped:sound.dropped,audioState:sound.context?.state??'not initialized',audioStatus:sound.status},
    mission:{countdown:runtime.countdown,seconds:runtime.mission.seconds,gateEnabled:runtime.mission.gateEnabled,result:runtime.mission.result},assist:runtime.simulation?{locked:runtime.simulation.assist.locked,napeVisible:runtime.simulation.assist.napeVisible,status:runtime.simulation.assist.status}:null,
    encounter:runtime.simulation?{state:runtime.simulation.giant.state,age:runtime.simulation.giant.age,position:{...runtime.simulation.giant.position},yaw:runtime.simulation.giant.yaw,decisions:runtime.simulation.giant.decisions,attackId:runtime.simulation.giant.attackId,defeats:runtime.simulation.giant.defeats,playerHealth:runtime.simulation.playerHealth,invulnerableTicks:runtime.simulation.invulnerableTicks,hitsTaken:runtime.simulation.hitsTaken}:null,
    combat:runtime.simulation?{state:runtime.simulation.combat.state,age:runtime.simulation.combat.age,attackId:runtime.simulation.combat.attackId,durability:runtime.simulation.combat.durability,health:runtime.simulation.combat.health,events:runtime.simulation.combat.damageEvents,defeats:runtime.simulation.combat.defeats,damage:runtime.simulation.combat.lastDamage,feedback:runtime.simulation.combat.feedback,samples:runtime.simulation.combat.samples,queries:runtime.simulation.combat.queries}:null,
    level:runtime.level, outsideCity:runtime.simulation?.outsideCity??false, camera: {...runtime.cameraMetrics}, route:runtime.simulation?{stage:runtime.simulation.route.stage,complete:runtime.simulation.route.complete,invalid:runtime.simulation.route.invalid}:null,
    gas: runtime.simulation ? { amount:runtime.simulation.gas.amount,spent:runtime.simulation.gas.spent,refilled:runtime.simulation.gas.refilled,boosting:runtime.simulation.boosting,boostScale:runtime.simulation.boostScale,refilling:runtime.simulation.refilling } : null,
    rightHook: runtime.simulation ? { state: runtime.simulation.hookRight.state, length: runtime.simulation.hookRight.length, lengthRate: runtime.simulation.hookRight.lengthRate, residual: runtime.simulation.hookRight.residual, iterations: runtime.simulation.hookRight.iterations, queries: runtime.simulation.hookRight.queries, launches: runtime.simulation.hookRight.launches, reason: runtime.simulation.hookRight.reason, anchor: runtime.simulation.hookRight.anchor } : null,
    pairStalled: runtime.simulation?.grapples.pairStalled ?? false,
    hook: runtime.simulation ? { state: runtime.simulation.hook.state, length: runtime.simulation.hook.length, lengthRate: runtime.simulation.hook.lengthRate, residual: runtime.simulation.hook.residual, iterations: runtime.simulation.hook.iterations, queries: runtime.simulation.hook.queries, launches: runtime.simulation.hook.launches, reason: runtime.simulation.hook.reason, candidate: runtime.simulation.hook.candidate, anchor: runtime.simulation.hook.anchor } : null,
    player: runtime.simulation ? { position: { ...runtime.simulation.position }, velocity: { ...runtime.simulation.velocity }, grounded: runtime.simulation.grounded, recoveries: runtime.simulation.recoveries, contacts: runtime.simulation.contacts, yaw: runtime.input.yaw, pitch: runtime.input.pitch } : null, phase: runtime.phase, generation: runtime.generation, ticks: runtime.clock.ticks,
    seconds: runtime.clock.seconds, alpha: runtime.clock.alpha,
    droppedSeconds: runtime.clock.droppedSeconds, stepsLastFrame: runtime.clock.stepsLastFrame,
    coordinators: runtime.coordinators, inputBindings: runtime.inputBindings,
    samples: count, revision, fps: sum ? 1000 * count / sum : 0,
    frameMs: lastFrame, p50: p(0.5), p95: p(0.95), p99: p(0.99),
    max: sorted[count - 1] ?? 0, calls, triangles, geometries, textures, cpuMs,
    width, height, dpr, gpu,
  };
}
export type Metrics = ReturnType<typeof snapshot>;
declare global {
  interface Window { __foundation?: { snapshot: typeof snapshot; resetSamples: typeof resetSamples; benchmark:()=>Promise<ReturnType<typeof import('./benchmark')['installBenchmark']>> } }
}
export function attachDiagnostics() {
  if (!DEBUG) return () => {};
  window.__foundation = { snapshot, resetSamples,benchmark:async()=>{const module=await import('./benchmark');return module.installBenchmark();} };
  return () => { delete window.__foundation; };
}
