import type { Vec } from './PlayerSimulation';

export const combatConfig=Object.freeze({windup:9,active:8,recovery:18,durability:100,cost:5,bodyDamage:5,napeDamage:40,maxSamples:32,bladeRadius:0.04});
export const dummyZones={
 body:{center:{x:0,y:1.1,z:0},half:{x:0.6,y:1.1,z:0.4}},
 nape:{center:{x:0,y:1.55,z:0.52},half:{x:0.32,y:0.3,z:0.12}},
};
export const combatFixtures=[
 {name:'Combat ground',p:[0,-0.5,0],s:[40,1,40],angle:0},
 {name:'Occlusion wall',p:[5,2,-2],s:[0.3,4,8],angle:0},
] as const;
export type Blade={base:Vec;tip:Vec};
export type CombatTarget={position:Vec;previous:Vec;yaw:number;previousYaw:number;zones:typeof dummyZones};
export type CombatHost={target?:CombatTarget;previous:Vec;position:Vec;velocity:Vec;ray:(p:Vec,d:Vec,max:number)=>{distance:number}|null};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const length=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a:Vec,b:Vec,t:number):Vec=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)});
export function bladePose(root:Vec,yaw:number,side:number,progress:number,variant:number):Blade{
 const angle=(-0.45+0.9*progress)*side;
 const localBase={x:side*0.36,y:0.35,z:0.12};
 const localTip={x:localBase.x+Math.sin(angle)*1.6,y:0.35+Math.sin(progress*Math.PI)*0.25*(variant%2?1:-1),z:0.12+Math.cos(angle)*1.6};
 const world=(v:Vec)=>({x:root.x+v.x*Math.cos(yaw)+v.z*Math.sin(yaw),y:root.y+v.y,z:root.z-v.x*Math.sin(yaw)+v.z*Math.cos(yaw)});
 return {base:world(localBase),tip:world(localTip)};
}
/** Entry fraction of a finite blade segment into an expanded box. */
export function segmentBox(a:Vec,b:Vec,center:Vec,half:Vec,radius=0):number|null{
 let lo=0,hi=1;
 for(const axis of ['x','y','z'] as const){
  const delta=b[axis]-a[axis],min=center[axis]-half[axis]-radius,max=center[axis]+half[axis]+radius;
  if(Math.abs(delta)<1e-10){if(a[axis]<min||a[axis]>max)return null;continue;}
  let t0=(min-a[axis])/delta,t1=(max-a[axis])/delta;if(t0>t1)[t0,t1]=[t1,t0];
  lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return null;
 }
 return lo;
}
export class DummyCombat{
 age=-1;
 attackId=0;
 yaw=0;
 durability:number=combatConfig.durability;
 health=100;
 damageEvents=0;
 defeats=0;
 samples=0;
 queries=0;
 lastDamage=0;
 lastPoint:Vec|null=null;
 lastZone:'body'|'nape'|null=null;
 feedback='Left click to slash · red patch is the rear nape';
 private struck=false;
 get state(){return this.age<0?'READY':this.age<combatConfig.windup?'WINDUP':this.age<combatConfig.windup+combatConfig.active?'ACTIVE':'RECOVERY';}
 get progress(){return Math.max(0,Math.min(1,(this.age-combatConfig.windup)/combatConfig.active));}
 reset(){this.lastPoint=null;this.lastZone=null;this.age=-1;this.attackId=0;this.yaw=0;this.durability=combatConfig.durability;this.health=100;this.damageEvents=this.defeats=this.samples=this.queries=this.lastDamage=0;this.struck=false;this.feedback='Left click to slash · red patch is the rear nape';}
 interrupt(){this.age=-1;this.struck=false;this.feedback='Attack interrupted';}
 refill(){this.durability=100;}
 private clear(host:CombatHost,a:Vec,b:Vec){
  const d=length(a,b);if(d<1e-8)return true;this.queries++;
  const hit=host.ray(a,{x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d},d);
  return !hit||hit.distance>=d-0.001;
 }
 step(host:CombatHost,pressed:boolean,viewYaw:number){
  this.samples=this.queries=0;
  if(![...Object.values(host.position),...Object.values(host.previous),...Object.values(host.velocity),viewYaw].every(Number.isFinite)){this.interrupt();return;}
  if(pressed&&this.age<0){
   if(this.durability<=0){this.feedback='Blades empty · return to the green supply pad';return;}
   this.age=0;this.attackId++;this.yaw=viewYaw+Math.PI;this.struck=false;this.lastDamage=0;this.lastZone=null;
   this.durability=Math.max(0,this.durability-combatConfig.cost);this.feedback='Windup';
  }
  if(this.age<0)return;
  const target=host.target??{position:{x:0,y:0,z:0},previous:{x:0,y:0,z:0},yaw:0,previousYaw:0,zones:dummyZones};
  if(![...Object.values(target.position),...Object.values(target.previous),target.yaw,target.previousYaw].every(Number.isFinite)){this.interrupt();return;}
  const yawDelta=Math.atan2(Math.sin(target.yaw-target.previousYaw),Math.cos(target.yaw-target.previousYaw));
  if(this.state==='ACTIVE'&&!this.struck&&this.health>0){
   const travel=length(host.previous,host.position)+length(target.previous,target.position)+Math.abs(yawDelta)*8;
   // Swept root bounds reject work outside the single target.
   if(length(host.position,{x:target.position.x,y:target.position.y+target.zones.body.center.y,z:target.position.z})<=3+Math.hypot(...Object.values(target.zones.body.half))+travel){
    const count=Math.min(combatConfig.maxSamples,Math.max(1,Math.ceil((travel+0.55)/0.06)));
    for(let sample=0;sample<=count&&!this.struck;sample++){
     this.samples++;
     const t=sample/count,root=mix(host.previous,host.position,t),progress=(this.age-combatConfig.windup+t)/combatConfig.active;
     const origin=mix(target.previous,target.position,t),yaw=target.previousYaw+yawDelta*t;
     const local=(v:Vec)=>{const x=v.x-origin.x,z=v.z-origin.z;return {x:x*Math.cos(yaw)-z*Math.sin(yaw),y:v.y-origin.y,z:x*Math.sin(yaw)+z*Math.cos(yaw)};};
     const candidates:{zone:'body'|'nape';point:Vec}[]=[];
     for(const side of [-1,1]){
      const blade=bladePose(root,this.yaw,side,progress,this.attackId);
      const entries=(['body','nape'] as const).map(zone=>({zone,t:segmentBox(local(blade.base),local(blade.tip),target.zones[zone].center,target.zones[zone].half,combatConfig.bladeRadius)})).filter((v):v is {zone:'body'|'nape';t:number}=>v.t!==null).sort((a,b)=>a.t-b.t);
      for(const entry of entries){
       const point=mix(blade.base,blade.tip,entry.t);
       if(!this.clear(host,root,blade.base)||!this.clear(host,blade.base,point)||!this.clear(host,root,point))break;
       if(entry.zone==='nape'&&local(root).z<=target.zones.nape.center.z)continue;
       candidates.push({zone:entry.zone,point});break;
      }
     }
     const hit=candidates.find(c=>c.zone==='nape')??candidates[0];
     if(hit){
      const d=length(root,hit.point)||1;
      const velocity={x:host.velocity.x-(target.position.x-target.previous.x)*60-yawDelta*60*(hit.point.z-origin.z),y:host.velocity.y-(target.position.y-target.previous.y)*60,z:host.velocity.z-(target.position.z-target.previous.z)*60+yawDelta*60*(hit.point.x-origin.x)};
      const approach=Math.max(0,(velocity.x*(hit.point.x-root.x)+velocity.y*(hit.point.y-root.y)+velocity.z*(hit.point.z-root.z))/d);
      const damage=hit.zone==='nape'?combatConfig.napeDamage*(1+0.5*Math.min(1,approach/30)):combatConfig.bodyDamage;
      const after=Math.max(hit.zone==='nape'?0:1,this.health-damage);
      this.lastPoint={...hit.point};this.lastZone=hit.zone;this.lastDamage=this.health-after;this.health=after;this.damageEvents++;this.struck=true;
      this.feedback=hit.zone==='nape'?'Nape hit · '+this.lastDamage.toFixed(0):'Body hit · reach the red patch from behind';
      if(this.health===0){this.defeats++;this.feedback=(host.target?'Giant':'Dummy')+' defeated · Reset to practise again';}
     }
    }
   }
  }
  this.age++;
  if(this.age===combatConfig.windup)this.feedback='Slash active';
  if(this.age===combatConfig.windup+combatConfig.active&&!this.struck)this.feedback='Miss · check distance, angle and timing';
  if(this.age>=combatConfig.windup+combatConfig.active+combatConfig.recovery)this.age=-1;
 }
}


