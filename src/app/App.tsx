import {SettingsPanel} from './SettingsPanel';
import {initializePreferences} from './preferences';
import {controlHint,keyLabel,mappedControls} from '../game/Settings';
import { sound } from '../game/Sound';
import { MissionHud } from './MissionHud';
import { loadBest,saveBest } from '../game/Mission';
import { cityLocation, type LevelId } from '../game/CityLayout';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { runtime } from '../game/runtime';
import { bindFoundationInput } from '../game/input';
import { connectSession, useSession } from '../store/session';
import { checkWebGL2 } from './capability';
import { SceneBoundary, SCENE_LOAD_ERROR } from './SceneBoundary';
import { DEBUG, attachDiagnostics } from '../debug/metrics';
import { DebugPanel } from '../debug/DebugPanel';

function createScene() { return lazy(() => import('../scene/FoundationScene')); }

export function App() {
  const [,refreshSettings]=useState(()=>{initializePreferences();return 0;});
  const hint=controlHint(runtime.settings);
  const mapped=(text:string)=>mappedControls(text,runtime.settings);
  const phase = useSession(s => s.phase);
  const error = useSession(s => s.error);
  const [scene, setScene] = useState<{ Component: ReturnType<typeof createScene>; generation: number } | null>(null);
  const panel = useRef<HTMLElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const combatStatus = useRef<HTMLOutputElement>(null);
  const routeStatus = useRef<HTMLOutputElement>(null);
  const gasStatus = useRef<HTMLOutputElement>(null);
  const hookStatus = useRef<HTMLOutputElement>(null);
  const time = useRef<HTMLOutputElement>(null);

  useEffect(() => {

    const disconnect = connectSession();
    const stopAudio=runtime.subscribe(()=>{if(!['PLAYING','COUNTDOWN'].includes(runtime.phase))sound.stop();});
    const clickAudio=(e:MouseEvent)=>{if((e.target as HTMLElement)?.closest('button,summary'))sound.play('click',runtime.simulation?.position??{x:0,y:0,z:0});};document.addEventListener('click',clickAudio);
    const unbind = bindFoundationInput(window, runtime);
    const detach = attachDiagnostics();
    const timer = window.setInterval(() => {
      if(combatStatus.current){const c=runtime.simulation?.combat;combatStatus.current.value=c?`BLADES ${c.durability} / 100 · ${runtime.level==='encounter'?'GIANT':'DUMMY'} ${c.health.toFixed(0)} / 100 · ${c.state} · ${mapped(c.feedback)}${runtime.level==='encounter'?' · HEALTH '+runtime.simulation!.playerHealth+' · '+runtime.simulation!.giant.state+(runtime.simulation!.giant.state==='ATTACKING'?(runtime.simulation!.giant.age<36?' — DODGE!':runtime.simulation!.giant.age<48?' — STRIKE':' — RECOVERING'):''):''}`:'';}
      if(routeStatus.current){const route=runtime.simulation?.route;routeStatus.current.value=runtime.level==='city'&&runtime.simulation ? cityLocation(runtime.simulation.position) : route ? (route.complete?'':String(Math.min(8,route.stage+1))+'/8 · ')+mapped(route.instruction) : '';}
      if (gasStatus.current) { const sim=runtime.simulation; gasStatus.current.value=sim ? 'GAS '+sim.gas.amount.toFixed(1)+' / 100'+(sim.refilling?' · REFILLING':sim.boosting?' · BOOST':sim.gas.amount<=0?' · EMPTY':'') : ''; }
      if (hookStatus.current) { const hook = runtime.simulation?.hook; hookStatus.current.value = hook ? 'L: ' + (hook.reason || hook.state) + (hook.attached ? ' · ' + hook.length.toFixed(1) + ' m' : '') + ' | R: ' + (runtime.simulation!.hookRight.reason || runtime.simulation!.hookRight.state) + (runtime.simulation!.hookRight.attached ? ' · ' + runtime.simulation!.hookRight.length.toFixed(1) + ' m' : '') : ''; }
      if (time.current) time.current.value = (runtime.level==='mission'?runtime.mission.seconds:runtime.clock.seconds).toFixed(1) + ' s';
    }, 100);
    return () => { disconnect();stopAudio();document.removeEventListener('click',clickAudio);sound.dispose(); unbind(); detach(); window.clearInterval(timer); runtime.pause(); };
  }, []);

  useEffect(() => {
    action.current?.focus({ preventScroll: true });
    if (!panel.current || runtime.cameraSettings.reducedMotion) return;
    const animation = animate(panel.current, { opacity: [0.75, 1], duration: 180, ease: 'outQuad' });
    return () => { animation.revert(); };
  }, [phase]);

  const [best,setBest]=useState<number|null>(()=>{try{return loadBest(localStorage);}catch{return null;}});
  useEffect(()=>{if(phase==='MISSION_COMPLETE'&&runtime.mission.result){try{setBest(saveBest(localStorage,runtime.mission.result));}catch{/* Optional storage. */}}},[phase]);
  const [lockError, setLockError] = useState('');
  async function start() {
    void sound.unlock();
    const canvas = document.querySelector('canvas');
    try {
      if (!canvas) throw new Error('Canvas unavailable');
      await canvas.requestPointerLock();
      if (document.pointerLockElement !== canvas) throw new Error('Pointer lock denied');
      setLockError(''); runtime.start();
    } catch { setLockError('Mouse capture was blocked. Click Start or Resume to try again.'); }
  }
  function load(level: LevelId = runtime.level) {
    runtime.level=level;
    setLockError('');
    const generation = runtime.beginLoad();
    if (!checkWebGL2()) {
      runtime.fail('WebGL2 is unavailable. Enable hardware acceleration in your browser, then retry.', generation);
      setScene(null);
      return;
    }
    setScene({ Component: createScene(), generation });
  }

  const showingScene = scene && ['LOADING', 'READY', 'PLAYING', 'PAUSED','COUNTDOWN','MISSION_COMPLETE','GAME_OVER'].includes(phase);
  const titles = {
    COUNTDOWN:'Prepare to deploy.',
    MISSION_COMPLETE:'Mission complete.',
    GAME_OVER:'Mission failed.',
    MENU: 'Find your anchor.',
    LOADING: 'Preparing the scene.',
    READY: runtime.level==='mission'?'Your mission awaits.':runtime.level==='encounter'?'The plaza awaits.':runtime.level==='combat'?'Blade practice ready.':runtime.level==='city' ? 'The city is open.' : 'Training ground ready.',
    PLAYING: 'On the ground.',
    PAUSED: 'Take a moment.',
    ERROR: 'Unable to enter.',
  };
  const descriptions = {
    COUNTDOWN:'Three seconds to prepare. Follow the blue street north to the plaza.',
    MISSION_COMPLETE:'The giant is defeated and you reached the north gate.',
    GAME_OVER:runtime.mission.result?.reason??'Retry to deploy again.',
    MENU: 'Explore a fortified city through market roofs, bridges and watchtowers. Three routes lead north to the plaza; every street returns south to supply.',
    LOADING: 'Initializing the renderer and test scene.',
    READY: runtime.level==='mission' ? 'Follow the blue street to the plaza. Right click locks a visible giant. Use Q/E on buildings and R to reel; reach its rear and left-click the nape. After defeating it, reach the north gate. Space jumps; release and press again to boost.' : runtime.level==='encounter' ? 'One giant patrols the plaza. Dodge its amber windup and red sweeping hand. Hook static overhead beams with Q/E, reel with R, and slash the red nape from behind with left click. Body hits cannot finish it. Supply restores blades and gas, but not health.' : runtime.level==='combat' ? 'Walk close to the wooden dummy. Left click starts one slash; approach the red nape patch from behind. Body hits cannot finish it. The green pad restores blades and gas after two seconds standing still. Reset restores the dummy.' : (runtime.level==='city' ? 'Follow a colored street north to the plaza. Green supply pad is ahead at the entrance. ' : '') + 'Aim at a wall or overhead beam. Q toggles the left hook; E toggles the right. X releases both. R reels both; R+A or R+D selects one. Space jumps; release and press again in air to boost. Shift brakes. Stand still on the green pad to refill.',
    PLAYING: 'WASD · MOUSE · SPACE TO JUMP · SHIFT TO BRAKE',
    PAUSED: 'Simulation time is frozen. Resume when you are ready.',
    ERROR: error,
  };

  return <main className={'app level-' + runtime.level + ' phase-' + phase.toLowerCase()}>
    <div className="scene" aria-label="Foundation 3D test scene">
      {showingScene && <SceneBoundary key={scene.generation}>
        <Suspense fallback={null}><scene.Component generation={scene.generation} /></Suspense>
      </SceneBoundary>}
    </div>
    <header className="masthead">
      <a href="#main-panel" className="wordmark" aria-label="AOT Lowpoly foundation">
        <span className="mark" aria-hidden="true">⌁</span> AOT <span>LOWPOLY</span>
      </a>
      <span className="edition">DEVELOPMENT BUILD <b>13</b></span>
    </header>
    <section className="main-panel" id="main-panel" ref={panel} aria-labelledby="title">
      <p className="eyebrow"><span /> PHASE 12 / YOUR CONTROLS</p>
      <h1 id="title">{titles[phase]}</h1>
      <p className="description" role={phase === 'ERROR' ? 'alert' : undefined}>{mapped(descriptions[phase])}</p>
      <p role="status">{lockError}</p><div className="actions">
        {phase === 'MENU' && <button ref={action} onClick={()=>load('mission')}>Play mission <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button onClick={()=>load('encounter')}>Enter encounter <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button onClick={()=>load('combat')}>Practice combat <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button onClick={()=>load('city')}>Enter city <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button onClick={()=>load('training')}>Enter test scene <span aria-hidden="true">↗</span></button>}
        {phase === 'MISSION_COMPLETE' && <button ref={action} onClick={()=>load('mission')}>Replay</button>}{phase === 'GAME_OVER' && <button ref={action} onClick={()=>load('mission')}>Retry</button>}{phase === 'COUNTDOWN' && <button onClick={()=>runtime.pause()}>Pause</button>}{phase === 'LOADING' && <p role="status">Loading…</p>}
        {phase === 'READY' && <button ref={action} onClick={() => void start()}>Start <span aria-hidden="true">▷</span></button>}
        {phase === 'PLAYING' && <button ref={action} onClick={() => runtime.pause()}>Pause <span aria-hidden="true">Ⅱ</span></button>}
        {phase === 'PAUSED' && <button ref={action} onClick={() => void start()}>Resume <span aria-hidden="true">▷</span></button>}
        {phase === 'ERROR' && <button ref={action} onClick={() => {
          if (error === SCENE_LOAD_ERROR) window.location.reload();
          else load();
        }}>Retry <span aria-hidden="true">↻</span></button>}
        {['READY', 'PLAYING', 'PAUSED','COUNTDOWN'].includes(phase) &&
          <button className="secondary" onClick={() => runtime.reset()}>Reset</button>}
        {phase !== 'MENU' &&
          <button className="text-button" onClick={() => { runtime.menu(); setScene(null); }}>Main menu</button>}
      </div>
      {runtime.mission.result&&runtime.level==='mission'&&<dl className="mission-results" data-testid="mission-results"><dt>Active time</dt><dd>{runtime.mission.result.seconds.toFixed(1)} s</dd><dt>Distance travelled</dt><dd>{runtime.mission.result.distance.toFixed(1)} m</dd><dt>Top speed</dt><dd>{runtime.mission.result.topSpeed.toFixed(1)} m/s</dd><dt>Successful attacks</dt><dd>{runtime.mission.result.successfulAttacks}</dd><dt>Damage received</dt><dd>{runtime.mission.result.damageReceived}</dd>{best!==null&&<><dt>Best extraction</dt><dd>{best.toFixed(1)} s</dd></>}</dl>}
      {!['PLAYING','COUNTDOWN','LOADING'].includes(phase)&&<SettingsPanel key={phase} changed={()=>refreshSettings(n=>n+1)}/>}<details className="how-to"><summary>How to play</summary><p>{hint}</p><p>Move with {['forward','left','back','right'].map(k=>keyLabel(runtime.settings.bindings[k as 'forward'])).join(' / ')}. Aim at buildings, reel upward, release and press jump again to boost. Strike the rear nape, then extract at the north gate. Stand still at the green supply pad for two seconds to refill gas and blades.</p></details><p className="desktop-note">Desktop keyboard and mouse required for gameplay. Menus remain available on small screens.</p><p className="scope-note">{hint}</p>
    </section>
    {showingScene && <div className="scene-caption" aria-hidden="true"><span /> {runtime.level==='mission'?'MISSION / THE NORTH GATE':runtime.level==='encounter'?'PLAZA / ONE GIANT':runtime.level==='combat'?'COMBAT PRACTICE / STATIONARY DUMMY':runtime.level==='city'?'FORTIFIED DISTRICT / 160 × 160 M':'TRAINING COURTYARD / 1 M GRID'}</div>}
    {phase === "PLAYING" && <span className="aim-reticle" aria-hidden="true">+</span>}{showingScene && runtime.level!=='mission' && <div className="grapple-readout">{(runtime.level==='combat'||runtime.level==='encounter')?<output ref={combatStatus} data-testid="combat-status"/>:<output ref={routeStatus} data-testid="route-status"/>}<br/><output ref={gasStatus} data-testid="gas-status"/><br/><output ref={hookStatus} data-testid="hook-status" /><p>{hint}</p></div>}<footer>
      <div><span className="status-dot" /> <span data-testid="phase">{phase}</span></div>
      <div className="clock-readout"><span>SIMULATION</span><output ref={time}>0.0 s</output></div>
      <p>{showingScene ? hint : 'DESKTOP BROWSER · KEYBOARD + MOUSE'}</p>
    </footer>
    {showingScene&&runtime.level==='mission'&&<MissionHud/>}{DEBUG && <DebugPanel />}
  </main>;
}
