/** Versioned initial proposals only. No movement/physics system exists in Phase 1. */
export const movementConfig = Object.freeze({
  version: 1,
  units: 'metres-seconds',
  gravity: 22,
  groundAcceleration: 25,
  airAcceleration: 7,
  boostAcceleration: 28,
  reelSpeed: 12,
  hookSpeed: 120,
  hookRange: 50,
  normalSpeed: 35,
  safetySpeed: 60,
  airDrag: 0.08,
  brakeDrag: 2,
});
export const clockConfig = Object.freeze({
  stepSeconds: 1 / 60,
  maxFrameSeconds: 0.1,
  maxStepsPerFrame: 5,
});
