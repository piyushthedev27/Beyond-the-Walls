export const gasConfig = Object.freeze({ capacity: 100, boostRate: 18, reelRate: 6, boostAcceleration: 28, pitchLimit: Math.PI/4, refillRate: 30, supplyX: 0, supplyZ: 6, supplyRadius: 1.5 });
/** A tick reserves proportionally, then charges only work actually accepted. */
export class GasTank {
  amount: number = gasConfig.capacity;
  spent = 0;
  refilled = 0;
  reset(){this.amount=gasConfig.capacity;this.spent=this.refilled=0;}
  scale(dt:number,boost:boolean,reels:number){const cost=dt*((boost?gasConfig.boostRate:0)+reels*gasConfig.reelRate);return cost>0?Math.min(1,this.amount/cost):0;}
  consume(value:number){const paid=Math.min(this.amount,Math.max(0,value));this.amount=Math.max(0,this.amount-paid);this.spent+=paid;return paid;}
  refill(dt:number){const value=Math.min(gasConfig.capacity-this.amount,gasConfig.refillRate*dt);this.amount+=value;this.refilled+=value;}
}

