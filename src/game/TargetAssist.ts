import {segmentBox} from './DummyCombat';
import type {Vec} from './PlayerSimulation';
import {toLocal,toWorld,giantZones} from './GiantEncounter';
export class TargetAssist{
 private yawOffset=0;private pitchOffset=0;
 locked=false;hiddenTicks=0;napeVisible=false;status='Right click to lock';point:Vec={x:0,y:0,z:0};distance=0;
 reset(){this.yawOffset=this.pitchOffset=0;this.locked=false;this.hiddenTicks=0;this.napeVisible=false;this.status='Right click to lock';}
 step(toggle:boolean,player:Vec,origin:Vec,direction:Vec,target:{position:Vec;yaw:number;state:string},visible:(a:Vec,b:Vec)=>boolean){
 const aim=toWorld({x:0,y:10,z:0},target.position,target.yaw);
 this.point=toWorld(giantZones.nape.center,target.position,target.yaw);
 this.distance=Math.hypot(aim.x-player.x,aim.y-player.y,aim.z-player.z);
 const d=Math.hypot(aim.x-origin.x,aim.y-origin.y,aim.z-origin.z)||1;
 const angle=((aim.x-origin.x)*direction.x+(aim.y-origin.y)*direction.y+(aim.z-origin.z)*direction.z)/d;
 const seen=visible(origin,aim)||visible(origin,toWorld({x:0,y:13.7,z:0},target.position,target.yaw)),alive=target.state!=='DEFEATED';
 if(toggle){if(this.locked)this.reset();else if(alive&&this.distance<=60&&angle>=Math.cos(Math.PI/3)&&seen){this.locked=true;this.hiddenTicks=0;}else this.status='No visible target in range';}
 if(this.locked){this.hiddenTicks=seen?0:this.hiddenTicks+1;if(!alive||this.distance>75||this.hiddenTicks>30){this.reset();this.status=alive?'Lock lost':'Target defeated';}}
 const bodyEntry=segmentBox(toLocal(origin,target.position,target.yaw),toLocal(this.point,target.position,target.yaw),giantZones.body.center,giantZones.body.half);
 this.napeVisible=(bodyEntry===null||bodyEntry>=0.999)&&this.locked&&toLocal(player,target.position,target.yaw).z>giantZones.nape.center.z&&visible(origin,this.point);
 if(this.locked)this.status=this.napeVisible?'Nape exposed':seen?'Target locked · reach its rear':'Target occluded';
 }
 framing(yaw:number,pitch:number,origin:Vec,dt:number){
 if(!this.locked||this.hiddenTicks){this.yawOffset=this.pitchOffset=0;return {yaw,pitch};}
 const dx=this.point.x-origin.x,dy=this.point.y-origin.y,dz=this.point.z-origin.z;
 const desiredYaw=Math.atan2(-dx,-dz),desiredPitch=-Math.atan2(dy,Math.hypot(dx,dz));
 const delta=Math.atan2(Math.sin(desiredYaw-yaw),Math.cos(desiredYaw-yaw));
 // A bounded visual offset; never mutate input, physics, weapons or hook aiming.
 const limit=0.16,blend=1-Math.exp(-Math.min(dt,0.1)*12);
 this.yawOffset+=(Math.max(-limit,Math.min(limit,delta))-this.yawOffset)*blend;
 this.pitchOffset+=(Math.max(-limit,Math.min(limit,desiredPitch-pitch))-this.pitchOffset)*blend;
 return {yaw:yaw+this.yawOffset,pitch:pitch+this.pitchOffset};
 }
}
