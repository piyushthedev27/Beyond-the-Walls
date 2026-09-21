import type {Cue} from './Feedback';
import type {Vec} from './PlayerSimulation';
type Voice={osc:OscillatorNode;gain:GainNode;pan:StereoPannerNode;point:Vec;loop:string|null;level:number};
const profiles:Record<Cue,[number,number,OscillatorType]>={launch:[420,0.09,'sawtooth'],attach:[740,0.07,'triangle'],swing:[260,0.12,'triangle'],hit:[160,0.14,'square'],hurt:[85,0.22,'triangle'],reaction:[65,0.35,'sawtooth'],landing:[95,0.12,'triangle'],brake:[180,0.12,'sawtooth'],gas:[120,0.15,'sawtooth'],countdown:[660,0.12,'sine'],complete:[660,0.7,'sine'],click:[440,0.05,'sine']};
/** Original synthesized cues behind an audio service; replace profiles with recorded assets later. */
export class Sound{
 private unlocked=false;
 context:AudioContext|null=null;private master:GainNode|null=null;
 readonly voices:(Voice|null)[]=Array.from({length:16},()=>null);
 enabled=true;volume=0.35;status='Starts with your Start click';played=0;dropped=0;
 get active(){return this.voices.filter(Boolean).length;}
 get loops(){return this.voices.filter(v=>v?.loop).length;}
 async unlock(){try{this.context??=new AudioContext();if(!this.master){this.master=this.context.createGain();this.master.connect(this.context.destination);}await this.context.resume();this.unlocked=this.context.state==='running';this.status=this.unlocked?'Ready':'Silent · browser audio unavailable';this.applyVolume();}catch{this.unlocked=false;this.status='Silent · audio unavailable';}}
 applyVolume(){if(this.context&&this.master)this.master.gain.setTargetAtTime(this.enabled?this.volume:0,this.context.currentTime,0.015);if(!this.enabled)this.stop();}
 private remove(i:number){const v=this.voices[i];if(!v)return;this.voices[i]=null;try{v.osc.stop();}catch{/* Already stopped. */}v.osc.disconnect();v.gain.disconnect();v.pan.disconnect();}
 stop(){for(let i=0;i<this.voices.length;i++)this.remove(i);}
 dispose(){this.unlocked=false;this.stop();this.master?.disconnect();this.master=null;void this.context?.close().catch(()=>{});this.context=null;}
 private voice(frequency:number,duration:number,type:OscillatorType,point:Vec,loop:string|null){
 const c=this.context;if(!this.unlocked||!this.enabled||c?.state!=='running'||!this.master)return;
 const i=this.voices.indexOf(null);if(i<0){this.dropped++;return;}
 try{const osc=c.createOscillator(),gain=c.createGain(),pan=c.createStereoPanner();osc.type=type;osc.frequency.setValueAtTime(frequency,c.currentTime);if(!loop)osc.frequency.exponentialRampToValueAtTime(Math.max(40,frequency*0.6),c.currentTime+duration);
 const level=loop?0.018:0.045;gain.gain.setValueAtTime(0,c.currentTime);gain.gain.linearRampToValueAtTime(level,c.currentTime+0.008);if(!loop)gain.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+duration);
 osc.connect(gain);gain.connect(pan);pan.connect(this.master);const v:Voice={osc,gain,pan,point:{...point},loop,level};this.voices[i]=v;
 osc.onended=()=>{if(this.voices[i]===v)this.remove(i);};osc.start();if(!loop)osc.stop(c.currentTime+duration+0.01);this.played++;
 }catch{this.remove(i);this.status='Silent · audio playback unavailable';}
 }
 play(kind:Cue,point:Vec){const [f,d,w]=profiles[kind];this.voice(f,d,w,point,null);}
 syncLoops(names:string[],point:Vec){for(let i=0;i<this.voices.length;i++){const v=this.voices[i];if(v?.loop&&!names.includes(v.loop))this.remove(i);}
 for(const name of names){const v=this.voices.find(v=>v?.loop===name);if(v)Object.assign(v.point,point);else this.voice(name==='gas'?100:name==='reel'?210:65,0,'sawtooth',point,name);}}
 spatial(listener:Vec,yaw:number){const c=this.context;if(!c)return;for(const v of this.voices){if(!v)continue;const dx=v.point.x-listener.x,dz=v.point.z-listener.z,d=Math.hypot(dx,v.point.y-listener.y,dz);
 v.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/12)),c.currentTime,0.03);
 // One-shot envelopes remain intact; only continuing mechanical loops track attenuation.
 if(v.loop)v.gain.gain.setTargetAtTime(v.level/(1+d/20),c.currentTime,0.03);
 }}
}
export const sound=new Sound();
