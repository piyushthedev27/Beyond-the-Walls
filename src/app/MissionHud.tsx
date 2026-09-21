import {useEffect,useState} from 'react';
import {controlHint,mappedControls} from '../game/Settings';
import {runtime} from '../game/runtime';
export function MissionHud(){
 const [,refresh]=useState(0);useEffect(()=>{const id=setInterval(()=>refresh(n=>n+1),100);return ()=>clearInterval(id);},[]);
 const s=runtime.simulation;if(!s)return null;
 if(runtime.phase==='COUNTDOWN')return <div className="countdown" role="status" data-testid="countdown">{Math.ceil(runtime.countdown/60)}</div>;
 if(runtime.phase!=='PLAYING')return null;
 return <div className="mission-hud">
 <div className="mission-resources">{[['Health',s.playerHealth],['Gas',s.gas.amount],['Blades',s.combat.durability]].map(([name,value])=><label key={name}><span>{name} · {Number(value).toFixed(0)}{Number(value)<=0?' · EMPTY':''}</span><meter min={0} max={100} value={Number(value)} aria-label={String(name)}/></label>)}</div>
 <div className="mission-objective" data-testid="objective"><small>OBJECTIVE</small><strong>{runtime.mission.gateEnabled?'Reach the north gate':'Defeat the plaza giant'}</strong><span>{runtime.mission.gateEnabled?'Extraction enabled · north of the plaza':'Giant '+s.combat.health.toFixed(0)+' / 100 · strike its rear nape'}</span><span data-testid="target-status">{mappedControls(s.assist.status,runtime.settings)}</span></div>
 <div className="mission-cables"><span>L · {s.hook.reason||s.hook.state}</span><span>R · {s.hookRight.reason||s.hookRight.state}</span></div>
 <div className="mission-feedback" role="status">{s.giant.state==='ATTACKING'?(s.giant.age<36?'DODGE · incoming sweep':s.giant.age<48?'STRIKE · move clear':'Giant recovering'):mappedControls(s.combat.feedback,runtime.settings)}<small>{controlHint(runtime.settings)}</small></div>
 </div>;
}
