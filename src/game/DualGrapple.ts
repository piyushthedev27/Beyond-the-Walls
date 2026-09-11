import { distance, grappleConfig, SingleGrapple, type GrappleHost } from './SingleGrapple';
/** Two independent lifecycles, one bounded joint constraint solve. */
export class DualGrapple {
  readonly left=new SingleGrapple();
  readonly right=new SingleGrapple();
  tick=0;
  pairStalled=false;
  reset(){this.left.reset();this.right.reset();this.tick=0;this.pairStalled=false;}
  release(reason:string){this.left.release(reason);this.right.release(reason);}
  solve(host:GrappleHost,dt:number,reelLeft:boolean,reelRight:boolean,brake:boolean,fuelScale=1){
    const hooks=[this.left,this.right];
    const plans=[this.left.prepare(host,dt,reelLeft&&fuelScale>0,brake),this.right.prepare(host,dt,reelRight&&fuelScale>0,brake)];
    this.pairStalled=false;
    const requested=plans.reduce((sum,plan)=>sum+(plan ? plan.old-plan.next : 0),0);
    const scale=requested>0 ? Math.min(1,grappleConfig.reelSpeed*dt/requested) : 1;
    for(const plan of plans)if(plan)plan.next=plan.old-(plan.old-plan.next)*scale*fuelScale;
    const [a,b]=plans;
    if(a && b && this.left.anchor && this.right.anchor && (a.next<a.old || b.next<b.old)) {
      const separation=distance(this.left.anchor.point,this.right.anchor.point);
      if(a.next+b.next<separation+0.02){
        a.stalled=a.next<a.old;b.stalled=b.next<b.old;a.next=a.old;b.next=b.old;this.pairStalled=true;
      }
    }
    const order=this.tick++%2===0?[0,1]:[1,0];
    for(let iteration=0;iteration<grappleConfig.iterations;iteration++) for(const i of order){
      const plan=plans[i];if(plan)hooks[i].project(host,plan.next);
    }
    // Commit shortening only if the final shared pose satisfies BOTH proposed lengths.
    const blocked=plans.some((plan,i)=>plan && hooks[i].anchor && distance(host.position,hooks[i].anchor!.point)>plan.next+0.001);
    if(blocked)for(const plan of plans)if(plan && plan.next<plan.old){plan.stalled=true;this.pairStalled=true;}
    for(const i of order){const plan=plans[i];if(plan)hooks[i].commit(host,dt,plan);}
    for(let iteration=0;iteration<grappleConfig.iterations;iteration++)for(const i of order)hooks[i].projectVelocity(host);
  }
}
export function reelSelection(held:boolean,left:boolean,right:boolean):[boolean,boolean]{
  return [held&&(!right||left),held&&(!left||right)];
}


