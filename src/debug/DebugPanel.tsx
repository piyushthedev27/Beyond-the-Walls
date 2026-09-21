import { runtime } from '../game/runtime';
import { useEffect, useState } from 'react';
import { snapshot } from './metrics';

export function DebugPanel() {
  const [data, setData] = useState(snapshot);
  useEffect(() => {
    const timer = window.setInterval(() => setData(snapshot()), 250);
    return () => window.clearInterval(timer);
  }, []);
  return <details className="debug-panel">
    <summary>Diagnostics <span>{data.fps ? Math.round(data.fps) + ' fps' : 'sampling'}</span></summary>
    <label><input type="checkbox" onChange={event=>{runtime.debugCombat=event.target.checked;}}/> Show combat zones</label><label><input type="checkbox" onChange={event => { runtime.debugCapsule = event.target.checked; }} /> Show player capsule</label><label><input type="checkbox" defaultChecked onChange={event=>{runtime.effectsEnabled=event.target.checked;}}/> Vapor effect</label><dl>
      <dt>Particles / trails / voices</dt><dd>{data.feedback.particles} / {data.feedback.trails} / {data.feedback.audioVoices}</dd><dt>Audio loops / status</dt><dd>{data.feedback.audioLoops} / {data.feedback.audioState}</dd><dt>Attack / samples / queries</dt><dd>{data.combat?.state} / {data.combat?.samples} / {data.combat?.queries}</dd><dt>Right / pair stalled</dt><dd>{data.rightHook?.state} / {String(data.pairStalled)}</dd><dt>Right error / iterations</dt><dd>{data.rightHook?.residual.toFixed(3) ?? 0} / {data.rightHook?.iterations ?? 0}</dd><dt>Hook / queries</dt><dd>{data.hook?.state} / {data.hook?.queries ?? 0}</dd><dt>Rope error / iterations</dt><dd>{data.hook?.residual.toFixed(3) ?? 0} m / {data.hook?.iterations ?? 0}</dd><dt>Grounded / contacts</dt><dd>{String(data.player?.grounded ?? false)} / {data.player?.contacts ?? 0}</dd><dt>Recoveries</dt><dd>{data.player?.recoveries ?? 0}</dd><dt>Frame p95</dt><dd>{data.p95.toFixed(2)} ms</dd>
      <dt>Clock / steps</dt><dd>{data.ticks} / {data.stepsLastFrame}</dd>
      <dt>Dropped time</dt><dd>{data.droppedSeconds.toFixed(3)} s</dd>
      <dt>Draw calls</dt><dd>{data.calls}</dd>
      <dt>Triangles</dt><dd>{data.triangles}</dd>
      <dt>Geometries / textures</dt><dd>{data.geometries} / {data.textures}</dd>
      <dt>Loop / input bindings</dt><dd>{data.coordinators} / {data.inputBindings}</dd>
      <dt>Viewport / DPR</dt><dd>{data.width} × {data.height} / {data.dpr}</dd>
    </dl>
    <p>Live measurements · last {data.samples} frames.<br />A foundation baseline, not a gameplay benchmark.</p>
  </details>;
}




