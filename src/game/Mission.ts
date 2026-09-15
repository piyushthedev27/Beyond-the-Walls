import type {Vec} from './PlayerSimulation';
import {cityVolumes} from './CityLayout';
export type MissionResult={success:boolean;seconds:number;distance:number;topSpeed:number;successfulAttacks:number;damageReceived:number;reason:string};
export class Mission{
 seconds=0;distance=0;topSpeed=0;gateEnabled=false;result:MissionResult|null=null;
 reset(){this.seconds=this.distance=this.topSpeed=0;this.gateEnabled=false;this.result=null;}
 step(dt:number,s:{position:Vec;previous:Vec;velocity:Vec;playerHealth:number;outsideCity:boolean;recoveries:number;combat:{health:number;damageEvents:number};hitsTaken:number},recovered:boolean){
 if(this.result)return;
 this.seconds+=dt;if(!recovered)this.distance+=Math.hypot(s.position.x-s.previous.x,s.position.y-s.previous.y,s.position.z-s.previous.z);
 this.topSpeed=Math.max(this.topSpeed,Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z));
 const failed=s.playerHealth<=0||s.outsideCity;this.gateEnabled=s.combat.health<=0&&!failed;
 const v=cityVolumes.extraction,inside=s.position.x>=v.minX&&s.position.x<=v.maxX&&s.position.z>=v.minZ&&s.position.z<=v.maxZ&&s.position.y>=0&&s.position.y<8;
 if(failed||(this.gateEnabled&&inside))this.result={success:!failed,seconds:this.seconds,distance:this.distance,topSpeed:this.topSpeed,successfulAttacks:s.combat.damageEvents,damageReceived:Math.min(100,s.hitsTaken*35),reason:s.playerHealth<=0?'You fell in battle.':s.outsideCity?'You left the mission boundary.':'Giant defeated. Extraction complete.'};
 }
}
export function loadBest(storage:Pick<Storage,'getItem'>):number|null{try{const v=JSON.parse(storage.getItem('odm-best-v1')??'null');return v?.version===1&&Number.isFinite(v.seconds)&&v.seconds>0&&v.seconds<86400?v.seconds:null;}catch{return null;}}
export function saveBest(storage:Pick<Storage,'getItem'|'setItem'>,result:MissionResult):number|null{const old=loadBest(storage);if(!result.success||!Number.isFinite(result.seconds)||result.seconds<=0)return old;const best=Math.min(old??Infinity,result.seconds);try{storage.setItem('odm-best-v1',JSON.stringify({version:1,seconds:best}));}catch{/* Storage is optional. */}return best;}
