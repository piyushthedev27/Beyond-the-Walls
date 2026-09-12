export const routeSteps=['Jump into the air','Attach the left hook to the beam','Reel up at least one metre','Attach the right hook too','Release Space, then boost briefly','Release both hooks with X','Land safely','Return to the green pad and refill'] as const;
export type RouteSample={y:number;grounded:boolean;left:boolean;right:boolean;reeling:boolean;boosting:boolean;gas:number;refilling:boolean;recovered:boolean};
export class PracticeRoute {
  stage=0;
  startY=0.92;
  invalid=false;
  get complete(){return this.stage===routeSteps.length&&!this.invalid;}
  get instruction(){return this.invalid?'Recovery used — Reset to retry':this.complete?'Practice route complete':routeSteps[this.stage];}
  reset(){this.stage=0;this.startY=0.92;this.invalid=false;}
  update(s:RouteSample){
    if(s.recovered){this.invalid=true;return;}if(this.invalid||this.complete)return;
    const pass=[!s.grounded&&s.y>this.startY+0.15,s.left,s.reeling&&s.y>this.startY+1,s.left&&s.right,s.boosting,!s.left&&!s.right,s.grounded,s.grounded&&s.refilling&&s.gas>=99.999][this.stage];
    if(pass)this.stage++;
  }
}
