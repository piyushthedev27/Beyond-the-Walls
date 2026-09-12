import { cityLocation, type LevelId } from '../game/CityLayout';
import { CameraControls } from './CameraControls';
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
    runtime.cameraSettings.reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const disconnect = connectSession();
    const unbind = bindFoundationInput(window, runtime);
    const detach = attachDiagnostics();
    const timer = window.setInterval(() => {
      if(combatStatus.current){const c=runtime.simulation?.combat;combatStatus.current.value=c?`BLADES ${c.durability} / 100 · DUMMY ${c.health.toFixed(0)} / 100 · ${c.state} · ${c.feedback}`:'';}
      if(routeStatus.current){const route=runtime.simulation?.route;routeStatus.current.value=runtime.level==='city'&&runtime.simulation ? cityLocation(runtime.simulation.position) : route ? (route.complete?'':String(Math.min(8,route.stage+1))+'/8 · ')+route.instruction : '';}
      if (gasStatus.current) { const sim=runtime.simulation; gasStatus.current.value=sim ? 'GAS '+sim.gas.amount.toFixed(1)+' / 100'+(sim.refilling?' · REFILLING':sim.boosting?' · BOOST':sim.gas.amount<=0?' · EMPTY':'') : ''; }
      if (hookStatus.current) { const hook = runtime.simulation?.hook; hookStatus.current.value = hook ? 'L: ' + (hook.reason || hook.state) + (hook.attached ? ' · ' + hook.length.toFixed(1) + ' m' : '') + ' | R: ' + (runtime.simulation!.hookRight.reason || runtime.simulation!.hookRight.state) + (runtime.simulation!.hookRight.attached ? ' · ' + runtime.simulation!.hookRight.length.toFixed(1) + ' m' : '') : ''; }
      if (time.current) time.current.value = runtime.clock.seconds.toFixed(1) + ' s';
    }, 100);
    return () => { disconnect(); unbind(); detach(); window.clearInterval(timer); runtime.pause(); };
  }, []);

  useEffect(() => {
    action.current?.focus({ preventScroll: true });
    if (!panel.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = animate(panel.current, { opacity: [0.75, 1], duration: 180, ease: 'outQuad' });
    return () => { animation.revert(); };
  }, [phase]);

  const [lockError, setLockError] = useState('');
  async function start() {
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

  const showingScene = scene && ['LOADING', 'READY', 'PLAYING', 'PAUSED'].includes(phase);
  const titles = {
    MENU: 'Find your anchor.',
    LOADING: 'Preparing the scene.',
    READY: runtime.level==='combat'?'Blade practice ready.':runtime.level==='city' ? 'The city is open.' : 'Training ground ready.',
    PLAYING: 'On the ground.',
    PAUSED: 'Take a moment.',
    ERROR: 'Unable to enter.',
  };
  const descriptions = {
    MENU: 'Explore a fortified city through market roofs, bridges and watchtowers. Three routes lead north to the plaza; every street returns south to supply.',
    LOADING: 'Initializing the renderer and test scene.',
    READY: runtime.level==='combat' ? 'Walk close to the wooden dummy. Left click starts one slash; approach the red nape patch from behind. Body hits cannot finish it. The green pad restores blades and gas after two seconds standing still. Reset restores the dummy.' : (runtime.level==='city' ? 'Follow a colored street north to the plaza. Green supply pad is ahead at the entrance. ' : '') + 'Aim at a wall or overhead beam. Q toggles the left hook; E toggles the right. X releases both. R reels both; R+A or R+D selects one. Space jumps; release and press again in air to boost. Shift brakes. Stand still on the green pad to refill.',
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
      <span className="edition">DEVELOPMENT BUILD <b>08</b></span>
    </header>
    <section className="main-panel" id="main-panel" ref={panel} aria-labelledby="title">
      <p className="eyebrow"><span /> PHASE 08 / BLADE PRACTICE</p>
      <h1 id="title">{titles[phase]}</h1>
      <p className="description" role={phase === 'ERROR' ? 'alert' : undefined}>{descriptions[phase]}</p>
      <p role="status">{lockError}</p><div className="actions">
        {phase === 'MENU' && <button onClick={()=>load('combat')}>Practice combat <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button onClick={()=>load('city')}>Enter city <span aria-hidden="true">↗</span></button>}{phase === 'MENU' && <button ref={action} onClick={()=>load('training')}>Enter test scene <span aria-hidden="true">↗</span></button>}
        {phase === 'LOADING' && <p role="status">Loading…</p>}
        {phase === 'READY' && <button ref={action} onClick={() => void start()}>Start <span aria-hidden="true">▷</span></button>}
        {phase === 'PLAYING' && <button ref={action} onClick={() => runtime.pause()}>Pause <span aria-hidden="true">Ⅱ</span></button>}
        {phase === 'PAUSED' && <button ref={action} onClick={() => void start()}>Resume <span aria-hidden="true">▷</span></button>}
        {phase === 'ERROR' && <button ref={action} onClick={() => {
          if (error === SCENE_LOAD_ERROR) window.location.reload();
          else load();
        }}>Retry <span aria-hidden="true">↻</span></button>}
        {['READY', 'PLAYING', 'PAUSED'].includes(phase) &&
          <button className="secondary" onClick={() => runtime.reset()}>Reset</button>}
        {phase !== 'MENU' &&
          <button className="text-button" onClick={() => { runtime.menu(); setScene(null); }}>Main menu</button>}
      </div>
      <CameraControls/><p className="scope-note">Space: jump, then release/repress to boost · Green pad: refill</p>
    </section>
    {showingScene && <div className="scene-caption" aria-hidden="true"><span /> {runtime.level==='combat'?'COMBAT PRACTICE / STATIONARY DUMMY':runtime.level==='city'?'FORTIFIED DISTRICT / 160 × 160 M':'TRAINING COURTYARD / 1 M GRID'}</div>}
    {phase === "PLAYING" && <span className="aim-reticle" aria-hidden="true">+</span>}{showingScene && <div className="grapple-readout">{runtime.level==='combat'?<output ref={combatStatus} data-testid="combat-status"/>:<output ref={routeStatus} data-testid="route-status"/>}<br/><output ref={gasStatus} data-testid="gas-status"/><br/><output ref={hookStatus} data-testid="hook-status" /><p>Q/E HOOKS · R REEL · SPACE BOOST · SHIFT BRAKE</p></div>}<footer>
      <div><span className="status-dot" /> <span data-testid="phase">{phase}</span></div>
      <div className="clock-readout"><span>SIMULATION</span><output ref={time}>0.0 s</output></div>
      <p>{showingScene ? 'WASD MOVE · SPACE JUMP · SHIFT BRAKE · P / ESC PAUSE' : 'DESKTOP BROWSER · KEYBOARD + MOUSE'}</p>
    </footer>
    {DEBUG && <DebugPanel />}
  </main>;
}
