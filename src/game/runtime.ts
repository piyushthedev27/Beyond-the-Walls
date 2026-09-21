import { Feedback } from './Feedback';
import { Mission } from './Mission';
import type { LevelId } from './CityLayout';
import {defaults} from './Settings';
import type { Controls, PlayerSimulation } from './PlayerSimulation';
import { FixedClock } from './FixedClock';

export type Phase = 'MENU' | 'LOADING' | 'READY' | 'PLAYING' | 'PAUSED' | 'ERROR' | 'COUNTDOWN' | 'GAME_OVER' | 'MISSION_COMPLETE';
type Listener = () => void;

export class FoundationRuntime {
  readonly feedback=new Feedback();
  settings=defaults();
  get reducedEffects(){return this.settings.reducedEffects;}
  set reducedEffects(value:boolean){this.settings.reducedEffects=value;}
  get fullEffects(){return this.effectsEnabled&&!this.reducedEffects&&!this.cameraSettings.reducedMotion;}
  readonly mission=new Mission();
  countdown=180;private resumePhase:'COUNTDOWN'|'PLAYING'='PLAYING';
  level: LevelId = 'training';
  readonly clock = new FixedClock();
  simulation: PlayerSimulation | null = null;
  debugCapsule = false;
  debugCombat = false;
  effectsEnabled = true;
  get cameraSettings(){return this.settings.camera;}
  set cameraSettings(value:typeof this.settings.camera){this.settings.camera=value;}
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
    this.input.yaw=0;this.input.pitch=this.level==='encounter'?-0.3:0.2;
    this.generation++;
    this.mission.reset();this.feedback.reset();this.countdown=180;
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
    this.phase = this.phase==='PAUSED'?this.resumePhase:this.level==='mission'?'COUNTDOWN':'PLAYING';
    this.notify();
  }

  pause() {
    if (this.phase !== 'PLAYING'&&this.phase!=='COUNTDOWN') return;
    this.resumePhase=this.phase;
    this.clock.setRunning(false);
    this.phase = 'PAUSED';
    this.notify();
  }

  reset() {
    if (!['READY', 'PLAYING', 'PAUSED','COUNTDOWN'].includes(this.phase)) return;
    this.simulation?.reset();this.mission.reset();this.feedback.reset();this.countdown=180;
    this.input.yaw = 0; this.input.pitch = this.level==='encounter'?-0.3:0.2;
    this.generation++;
    this.clock.reset();
    this.phase = 'READY';
    this.notify();
  }

  menu() {
    this.generation++;
    this.clock.reset();
    this.feedback.reset();this.phase = 'MENU';
    this.error = '';
    this.notify();
  }

  advance(delta: number) {
    if(this.phase==='COUNTDOWN'){
      this.clock.advance(delta,()=>{if(this.countdown%60===0&&this.countdown>0)this.feedback.cue('countdown',{x:0,y:0,z:0},false);if(this.countdown>0)this.countdown--;});
      if(this.countdown===0){this.phase='PLAYING';this.notify();}
      return;
    }
    if(this.phase!=='PLAYING')return;
    this.clock.advance(delta,dt=>{
      if(this.phase!=='PLAYING'||!this.simulation)return;
      const before=this.simulation.recoveries;this.simulation.step(dt,this.input);if(this.simulation.recoveries!==before)this.feedback.clearVisuals();this.feedback.step(this.simulation,this.input.brake,this.fullEffects);
      if(this.level==='mission'){
        this.mission.step(dt,this.simulation,this.simulation.recoveries!==before);
        if(this.mission.result){
          if(this.mission.result.success)this.feedback.cue('complete',this.simulation.position,false);
          this.phase=this.mission.result.success?'MISSION_COMPLETE':'GAME_OVER';
          this.simulation.combat.interrupt();this.simulation.grapples.release('Mission ended');this.simulation.assist.reset();this.clock.setRunning(false);this.notify();
        }
      }
    });
    if(this.level!=='mission'){if(this.simulation?.playerHealth===0)this.fail('You fell in battle. Retry to restore the encounter.');else if(this.simulation?.outsideCity)this.fail('You left the city boundary. Retry to return to the courtyard.');}
  }
}
export const runtime = new FoundationRuntime();
