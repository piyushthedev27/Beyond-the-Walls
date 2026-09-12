import { useState } from 'react';
import { runtime } from '../game/runtime';
import { cameraPresets } from '../game/FollowCamera';
export function CameraControls(){
  const [settings,setSettings]=useState(()=>({...runtime.cameraSettings,reducedMotion:runtime.cameraSettings.reducedMotion||window.matchMedia("(prefers-reduced-motion: reduce)").matches}));
  function change(next:typeof settings){setSettings(next);runtime.cameraSettings=next;runtime.cameraRevision++;}
  return <details className="camera-controls"><summary>Camera comfort</summary>
    <label>Preset <select value={settings.preset} onChange={e=>{const preset=e.target.value as keyof typeof cameraPresets;change({...settings,preset,dynamicFov:cameraPresets[preset].dynamicFov});}}><option value="comfort">Comfort</option><option value="traversal">Traversal</option></select></label>
    <label>Base FOV <input aria-label="Base FOV" type="range" min="60" max="75" value={settings.baseFov} onChange={e=>change({...settings,baseFov:Number(e.target.value)})}/>{settings.baseFov}°</label>
    <label><input type="checkbox" checked={settings.dynamicFov} onChange={e=>change({...settings,dynamicFov:e.target.checked})}/> Speed FOV</label>
    <label><input type="checkbox" checked={settings.reducedMotion} onChange={e=>change({...settings,reducedMotion:e.target.checked})}/> Reduced motion</label>
    <p>Reduced motion fixes FOV and removes anticipation. Horizon stays level; no shake or blur.</p>
  </details>;
}

