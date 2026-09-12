import type { LevelId } from './CityLayout';
import { defaultCameraSettings } from './FollowCamera';
import type { Controls, PlayerSimulation } from './PlayerSimulation';
import { FixedClock } from './FixedClock';

export type Phase = 'MENU' | 'LOADING' | 'READY' | 'PLAYING' | 'PAUSED' | 'ERROR';
type Listener = () => void;

export class FoundationRuntime {
  level: LevelId = 'training';
  readonly clock = new FixedClock();
  simulation: PlayerSimulation | null = null;
  debugCapsule = false;
  debugCombat = false;
  effectsEnabled = true;
  cameraSettings = defaultCameraSettings();
  cameraRevision = 0;
  cameraMetrics = { fov:65, boom:5, queries:0, faded:false };
  input: Controls = { x: 0, z: 0, jump: false, brake: false, yaw: 0, pitch: 0.2 };
  phase: Phase = 'MENU';
  error = '';
  generation = 0;
  coordinators = 0;
  inputBindings = 0;
  private listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private notify() { for (const listener of this.listeners) listener(); }

  beginLoad() {
    this.generation++;
    this.clock.reset();
    this.phase = 'LOADING';
    this.error = '';
    this.notify();
    return this.generation;
  }

  ready(generation: number) {
    if (generation !== this.generation || this.phase !== 'LOADING') return;
    this.phase = 'READY';
    this.notify();
  }

  fail(message: string, generation = this.generation) {
    if (generation !== this.generation) return;
    this.clock.setRunning(false);
    this.phase = 'ERROR';
    this.error = message;
    this.notify();
  }

  start() {
    if (this.phase !== 'READY' && this.phase !== 'PAUSED') return;
    this.clock.setRunning(true);
    this.phase = 'PLAYING';
    this.notify();
  }

  pause() {
    if (this.phase !== 'PLAYING') return;
    this.clock.setRunning(false);
    this.phase = 'PAUSED';
    this.notify();
  }

  reset() {
    if (!['READY', 'PLAYING', 'PAUSED'].includes(this.phase)) return;
    this.simulation?.reset();
    this.input.yaw = 0; this.input.pitch = 0.2;
    this.generation++;
    this.clock.reset();
    this.phase = 'READY';
    this.notify();
  }

  menu() {
    this.generation++;
    this.clock.reset();
    this.phase = 'MENU';
    this.error = '';
    this.notify();
  }

  advance(delta: number) {
    if (this.phase === 'PLAYING') {this.clock.advance(delta, dt => this.simulation?.step(dt, this.input));if(this.simulation?.outsideCity)this.fail('You left the city boundary. Retry to return to the courtyard.');}
  }
}
export const runtime = new FoundationRuntime();
