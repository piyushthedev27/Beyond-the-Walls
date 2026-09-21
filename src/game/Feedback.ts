import {bladePose} from './DummyCombat';
import type {PlayerSimulation,Vec} from './PlayerSimulation';
export type Cue='launch'|'attach'|'swing'|'hit'|'hurt'|'reaction'|'landing'|'brake'|'gas'|'countdown'|'complete'|'click';
export type CueEvent={id:number;kind:Cue;point:Vec};
const zero=():Vec=>({x:0,y:0,z:0});
export class Feedback{
 readonly particles=Array.from({length:96},()=>({position:zero(),velocity:zero(),life:0,maxLife:0.5,kind:'landing' as Cue}));
 readonly trails=Array.from({length:32},()=>({base:zero(),tip:zero(),life:0}));
 events:CueEvent[]=[];serial=0;dropped=0;emitted=0;private launch=[0,0];private attached=[false,false];private attack=0;private hits=0;private hurt=0;private reaction='IDLE';private grounded=false;private vy=0;private brake=false;private boosting=false;
 get active(){return this.particles.filter(p=>p.life>0).length;}
 reset(){for(const p of this.particles)p.life=0;for(const t of this.trails)t.life=0;this.events=[];this.serial=this.dropped=this.emitted=0;this.launch=[0,0];this.attached=[false,false];this.attack=this.hits=this.hurt=0;this.reaction='IDLE';this.grounded=this.brake=this.boosting=false;this.vy=0;}
 clearVisuals(){for(const p of this.particles)p.life=0;for(const t of this.trails)t.life=0;}
 cue(kind:Cue,point:Vec,visuals=true){
 this.events.push({id:++this.serial,kind,point:{...point}});if(this.events.length>32)this.events.shift();this.emitted++;
 if(!visuals||!['attach','hit','hurt','landing','brake','reaction'].includes(kind))return;
 for(let i=0;i<8;i++){const p=this.particles.find(p=>p.life<=0);if(!p){this.dropped++;continue;}const angle=(this.serial*2.399+i*0.785);Object.assign(p.position,point);Object.assign(p.velocity,{x:Math.sin(angle)*1.7,y:0.6+(i%3)*0.4,z:Math.cos(angle)*1.7});p.life=p.maxLife=kind==='hit'||kind==='attach'?0.25:0.5;p.kind=kind;}
 }
 step(s:PlayerSimulation,brake:boolean,visuals:boolean){
 for(const p of this.particles)if(p.life>0){p.life=Math.max(0,p.life-1/60);p.position.x+=p.velocity.x/60;p.position.y+=p.velocity.y/60;p.position.z+=p.velocity.z/60;p.velocity.y-=2/60;}
 for(const t of this.trails)t.life=Math.max(0,t.life-1/60);
 if(!visuals)this.clearVisuals();
 [s.hook,s.hookRight].forEach((h,i)=>{if(h.launches>this.launch[i])this.cue('launch',s.position,visuals);if(h.attached&&!this.attached[i])this.cue('attach',h.anchor?.point??s.position,visuals);this.launch[i]=h.launches;this.attached[i]=h.attached;});
 if(s.combat.state==='ACTIVE'&&s.combat.attackId!==this.attack){this.attack=s.combat.attackId;this.cue('swing',s.position,visuals);}
 if(visuals&&s.combat.state==='ACTIVE')for(const side of [-1,1]){const slot=this.trails.find(t=>t.life<=0);if(slot){const pose=bladePose(s.position,s.combat.yaw,side,s.combat.progress,s.combat.attackId);Object.assign(slot.base,pose.base);Object.assign(slot.tip,pose.tip);slot.life=0.12;}}
 if(s.combat.damageEvents>this.hits)this.cue('hit',s.combat.lastPoint??s.position,visuals);
 if(s.hitsTaken>this.hurt)this.cue('hurt',s.position,visuals);
 if(s.giant.state!==this.reaction&&['ALERT','STAGGERED','DEFEATED'].includes(s.giant.state))this.cue('reaction',{...s.giant.position,y:8},visuals);
 if(s.grounded&&!this.grounded&&this.vy< -3)this.cue('landing',{...s.position,y:s.position.y-0.85},visuals);
 if(brake&&!this.brake&&Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)>3)this.cue('brake',s.position,visuals);
 if(s.boosting&&!this.boosting)this.cue('gas',s.position,visuals);
 this.hits=s.combat.damageEvents;this.hurt=s.hitsTaken;this.reaction=s.giant.state;this.grounded=s.grounded;this.vy=s.velocity.y;this.brake=brake;this.boosting=s.boosting;
 }
}
