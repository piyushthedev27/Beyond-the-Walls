import { segmentBox } from './DummyCombat';
import type { Vec } from './PlayerSimulation';
export type GiantState='IDLE'|'PATROL'|'ALERT'|'TARGETING'|'ATTACKING'|'STAGGERED'|'DEFEATED';
export const giantZones={body:{center:{x:0,y:7.5,z:0},half:{x:1.6,y:7.5,z:1.2}},nape:{center:{x:0,y:13.2,z:1.45},half:{x:0.7,y:0.65,z:0.25}}};
export const giantConfig={windup:36,active:12,recovery:48,detect:45,reach:5.5,damage:35,invulnerability:60} as const;
export function toWorld(p:Vec,root:Vec,yaw:number):Vec{return {x:root.x+p.x*Math.cos(yaw)+p.z*Math.sin(yaw),y:root.y+p.y,z:root.z-p.x*Math.sin(yaw)+p.z*Math.cos(yaw)};}
export function toLocal(p:Vec,root:Vec,yaw:number):Vec{const x=p.x-root.x,z=p.z-root.z;return {x:x*Math.cos(yaw)-z*Math.sin(yaw),y:p.y-root.y,z:x*Math.sin(yaw)+z*Math.cos(yaw)};}
export class GiantEncounter{
 position:Vec={x:0,y:0,z:-61};previous:Vec={...this.position};yaw=Math.PI;previousYaw=Math.PI;
 state:GiantState='IDLE';age=0;tick=0;decisions=0;lost=0;staggerImmunity=0;attackId=0;defeats=0;blockedMoves=0;
 private remembered:Vec|null=null;private waypoint=0;private hitSpent=false;private seen=false;
 previousHand:Vec={x:0,y:0,z:0};hand:Vec={x:0,y:0,z:0};
 reset(){this.position={x:0,y:0,z:-61};this.previous={...this.position};this.yaw=this.previousYaw=Math.PI;this.state='IDLE';this.age=this.tick=this.decisions=this.lost=this.staggerImmunity=this.attackId=this.defeats=this.blockedMoves=0;this.remembered=null;this.waypoint=0;this.hitSpent=false;this.seen=false;this.hand=this.handPose();this.previousHand={...this.hand};}
 private enter(state:GiantState){this.state=state;this.age=0;if(state==='ATTACKING'){this.attackId++;this.hitSpent=false;}if(state==='DEFEATED')this.defeats++;}
 handPose():Vec{
  let p={x:-2.4,y:6,z:0};
  if(this.state==='ATTACKING'){
   if(this.age<36){const t=this.age/36;p={x:-3-t,y:6*(1-t)+1.4*t+Math.sin(Math.PI*t)*5,z:-1-3*t};}
   else if(this.age<48){const t=(this.age-36)/12;p={x:-4+8*t,y:1.4+Math.sin(Math.PI*t),z:-4};}
   else{const t=Math.min(1,(this.age-48)/48);p={x:4-1.6*t,y:1.4+4.6*t,z:-4+4*t};}
  }
  return toWorld(p,this.position,this.yaw);
 }
 step(player:Vec,visible:(a:Vec,b:Vec)=>boolean,move:(delta:Vec)=>Vec){
  this.previous={...this.position};this.previousYaw=this.yaw;this.previousHand={...this.hand};
  if(this.state==='DEFEATED'){this.age++;return;}
  this.tick++;this.age++;this.staggerImmunity=Math.max(0,this.staggerImmunity-1);
  const dx=player.x-this.position.x,dz=player.z-this.position.z,distance=Math.hypot(dx,player.y-7.5,dz),groundDistance=Math.hypot(dx,dz);
  if(this.tick%6===0){this.decisions++;this.seen=distance<=45&&(-Math.sin(this.yaw)*dx-Math.cos(this.yaw)*dz)/(groundDistance||1)>=0.5&&visible(toWorld({x:0,y:12.5,z:-1.3},this.position,this.yaw),player);if(this.seen)this.remembered={...player};}
  this.lost=this.seen?0:this.lost+1;
  if(this.state==='STAGGERED'){if(this.age>=30){this.staggerImmunity=60;this.enter('TARGETING');}}
  else if(this.state==='ATTACKING'){if(this.age>=96)this.enter('TARGETING');}
  else if(this.state==='ALERT'){if(this.age>=30)this.enter('TARGETING');}
  else if(this.state==='IDLE'||this.state==='PATROL'){if(this.seen)this.enter('ALERT');else if(this.state==='IDLE'&&this.age>=60)this.enter('PATROL');}
  else if(this.state==='TARGETING'){if(this.lost>=180)this.enter('PATROL');else if(this.seen&&groundDistance<5.5&&player.y<5)this.enter('ATTACKING');}
  if(this.state==='TARGETING'||(this.state==='ATTACKING'&&this.age<36)){
   const tracked=this.remembered??this.position;const desired=Math.atan2(this.position.x-tracked.x,this.position.z-tracked.z),diff=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw));this.yaw+=Math.max(-1/60,Math.min(1/60,diff));
  }
  if(this.state==='PATROL'||this.state==='TARGETING'){
   const tracked=this.remembered??this.position;
   const route=[{x:-7,z:-61},{x:7,z:-61}],target=this.state==='PATROL'?route[this.waypoint]:{x:Math.max(-11,Math.min(11,tracked.x)),z:Math.max(-65,Math.min(-57,tracked.z))};
   const x=target.x-this.position.x,z=target.z-this.position.z,d=Math.hypot(x,z);
   if(d<0.1&&this.state==='PATROL')this.waypoint=1-this.waypoint;
   if(this.state==='PATROL'&&d>0.1){const desired=Math.atan2(-x,-z),diff=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw));this.yaw+=Math.max(-1/60,Math.min(1/60,diff));}
   if(d>0.1&&!(this.state==='TARGETING'&&groundDistance<4.5)){
    const scale=Math.min(d,this.state==='PATROL'?1.5/60:2/60)/d,delta={x:x*scale,y:0,z:z*scale},actual=move(delta);
    this.position.x+=actual.x;this.position.z+=actual.z;
    if(Math.hypot(actual.x,actual.z)<Math.hypot(delta.x,delta.z)*0.5){this.blockedMoves++;if(this.state==='PATROL')this.waypoint=1-this.waypoint;}
   }
  }
  this.hand=this.handPose();
 }
 strike(previousPlayer:Vec,player:Vec,visible:(a:Vec,b:Vec)=>boolean){
  if(this.state!=='ATTACKING'||this.age<36||this.age>=48||this.hitSpent)return false;
  // Relative swept hand sphere against a conservative player capsule box.
  const a={x:this.previousHand.x-previousPlayer.x,y:this.previousHand.y-previousPlayer.y,z:this.previousHand.z-previousPlayer.z};
  const b={x:this.hand.x-player.x,y:this.hand.y-player.y,z:this.hand.z-player.z};
  if(segmentBox(a,b,{x:0,y:0,z:0},{x:1.15,y:1.7,z:1.15})===null||!visible(toWorld({x:0,y:7,z:-1.3},this.position,this.yaw),player))return false;
  this.hitSpent=true;return true;
 }
 react(zone:'body'|'nape'|null,health:number,source?:Vec){
  if(this.state==='DEFEATED')return;
  if(health<=0){this.enter('DEFEATED');return;}
  this.lost=0;if(source)this.remembered={...source};
  if(zone==='nape'&&this.staggerImmunity===0&&this.state!=='STAGGERED')this.enter('STAGGERED');
  else if(this.state==='IDLE'||this.state==='PATROL')this.enter('ALERT');
 }
}
