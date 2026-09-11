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
    <label><input type="checkbox" onChange={event => { runtime.debugCapsule = event.target.checked; }} /> Show player capsule</label><dl>
      <dt>Grounded / contacts</dt><dd>{String(data.player?.grounded ?? false)} / {data.player?.contacts ?? 0}</dd><dt>Recoveries</dt><dd>{data.player?.recoveries ?? 0}</dd><dt>Frame p95</dt><dd>{data.p95.toFixed(2)} ms</dd>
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

