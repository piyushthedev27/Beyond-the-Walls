import { clockConfig } from './config';

/** Renderer-independent clock. This integrates time only, not future gameplay. */
export class FixedClock {
  ticks = 0;
  accumulator = 0;
  droppedSeconds = 0;
  stepsLastFrame = 0;
  private running = false;
  private skipNextFrame = true;

  get seconds() { return this.ticks * clockConfig.stepSeconds; }
  get alpha() { return this.accumulator / clockConfig.stepSeconds; }

  setRunning(value: boolean) {
    this.running = value;
    this.accumulator = 0;
    this.stepsLastFrame = 0;
    this.skipNextFrame = true;
  }

  reset() {
    this.ticks = 0;
    this.droppedSeconds = 0;
    this.setRunning(false);
  }

  advance(elapsed: number, step?: (dt: number) => void) {
    this.stepsLastFrame = 0;
    if (!this.running || !Number.isFinite(elapsed) || elapsed < 0) return;
    // R3F's next delta can span a paused/hidden interval. Discard that boundary.
    if (this.skipNextFrame) { this.skipNextFrame = false; return; }
    const accepted = Math.min(elapsed, clockConfig.maxFrameSeconds);
    this.droppedSeconds += elapsed - accepted;
    this.accumulator += accepted;
    const available = Math.floor((this.accumulator + 1e-10) / clockConfig.stepSeconds);
    const steps = Math.min(available, clockConfig.maxStepsPerFrame);
    for (let i = 0; i < steps; i++) { step?.(clockConfig.stepSeconds); this.ticks++; }
    this.stepsLastFrame = steps;
    this.accumulator -= steps * clockConfig.stepSeconds;
    if (available > steps) {
      const discarded = (available - steps) * clockConfig.stepSeconds;
      this.accumulator -= discarded;
      this.droppedSeconds += discarded;
    }
    this.accumulator = Math.max(0, this.accumulator);
  }
}

