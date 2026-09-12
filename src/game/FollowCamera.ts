import type { Vec } from './PlayerSimulation';
export const cameraPresets = {
  comfort: { distance:5, baseFov:65, dynamicFov:false, lookAhead:0 },
  traversal: { distance:5.5, baseFov:65, dynamicFov:true, lookAhead:0.35 },
} as const;
export type CameraSettings={preset:keyof typeof cameraPresets;dynamicFov:boolean;reducedMotion:boolean;baseFov:number};
export const defaultCameraSettings=():CameraSettings=>({preset:'comfort',dynamicFov:false,reducedMotion:false,baseFov:65});
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export function softAccelerationScale(speed:number){return Math.max(0,Math.min(1,(60-speed)/25));}
export class FollowCamera {
  position:Vec={x:0,y:3,z:8};
  pivot:Vec={x:0,y:1.5,z:3};
  fov=65;
  boom=5;
  fadePlayer=false;
  queries=0;
  private epoch=-1;
  private lead:Vec={x:0,y:0,z:0};
  update(root:Vec,velocity:Vec,yaw:number,pitch:number,dt:number,epoch:number,settings:CameraSettings,cast:(origin:Vec,delta:Vec)=>number){
    const preset=cameraPresets[settings.preset];
    const reset=epoch!==this.epoch;this.epoch=epoch;
    if(reset){this.boom=preset.distance;this.fov=settings.baseFov;this.lead={x:0,y:0,z:0};}
    const elapsed=Math.max(0,Math.min(0.1,dt));const blend=1-Math.exp(-8*elapsed);
    const speed=Math.hypot(velocity.x,velocity.y,velocity.z);
    const leadScale=settings.reducedMotion?0:preset.lookAhead/Math.max(1,Math.hypot(velocity.x,velocity.z));
    this.lead.x=lerp(this.lead.x,velocity.x*leadScale,blend);this.lead.z=lerp(this.lead.z,velocity.z*leadScale,blend);
    // First sweep keeps the shoulder pivot out of walls/ceilings. Root lies inside the safe player capsule.
    const shoulder={x:Math.cos(yaw)*0.7+this.lead.x,y:0.6,z:-Math.sin(yaw)*0.7+this.lead.z};
    const pivotFraction=cast(root,shoulder);this.queries=1;
    this.pivot={x:root.x+shoulder.x*pivotFraction,y:root.y+shoulder.y*pivotFraction,z:root.z+shoulder.z*pivotFraction};
    const direction={x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)};
    const wanted={x:direction.x*preset.distance,y:direction.y*preset.distance,z:direction.z*preset.distance};
    const permitted=preset.distance*cast(this.pivot,wanted);this.queries++;
    this.boom=permitted<this.boom?permitted:lerp(this.boom,permitted,1-Math.exp(-5*elapsed));
    this.position={x:this.pivot.x+direction.x*this.boom,y:this.pivot.y+direction.y*this.boom,z:this.pivot.z+direction.z*this.boom};
    this.fadePlayer=Math.hypot(this.position.x-root.x,this.position.y-root.y,this.position.z-root.z)<1.1;
    const target=settings.reducedMotion||!settings.dynamicFov?settings.baseFov:Math.min(82,settings.baseFov+Math.min(17,speed*0.45));
    this.fov=settings.reducedMotion||!settings.dynamicFov?settings.baseFov:lerp(this.fov,target,1-Math.exp(-5*elapsed));
  }
}
