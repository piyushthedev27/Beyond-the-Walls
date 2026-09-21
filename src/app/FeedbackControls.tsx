import {useState} from 'react';
import {runtime} from '../game/runtime';
import {sound} from '../game/Sound';
export function FeedbackControls(){const [,refresh]=useState(0);const changed=()=>refresh(n=>n+1);return <details className="camera-controls"><summary>Sound and effects</summary>
 <label><input type="checkbox" checked={sound.enabled} onChange={e=>{sound.enabled=e.target.checked;sound.applyVolume();changed();}}/> Sound enabled</label>
 <label>Volume <input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={sound.volume} onChange={e=>{sound.volume=Number(e.target.value);sound.applyVolume();changed();}}/></label>
 <label><input type="checkbox" checked={runtime.reducedEffects} onChange={e=>{runtime.reducedEffects=e.target.checked;if(e.target.checked)runtime.feedback.clearVisuals();changed();}}/> Reduced effects</label>
 <p>Reduced effects hides smoke, sparks and trails. Warnings and hit confirmation stay visible. Audio starts with Start or Resume; blocked audio stays silent.</p>
 </details>;}
