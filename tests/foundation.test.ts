import { describe, expect, it } from 'vitest';
import { FixedClock } from '../src/game/FixedClock';
import { FoundationRuntime } from '../src/game/runtime';
import { bindFoundationInput } from '../src/game/input';

describe('fixed simulation clock', () => {
  it.each([30, 60, 144])('runs 1,200 fixed ticks in 20 seconds at %i render FPS', fps => {
    const clock = new FixedClock();
    clock.setRunning(true);
    clock.advance(0);
    for (let i = 0; i < fps * 20; i++) clock.advance(1 / fps);
    expect(clock.ticks).toBe(1200);
    expect(clock.seconds).toBeCloseTo(20, 10);
    expect(clock.alpha).toBeGreaterThanOrEqual(0);
    expect(clock.alpha).toBeLessThan(1);
    expect(clock.droppedSeconds).toBe(0);
  });

  it('bounds a 250ms hitch to five steps and records discarded time', () => {
    const clock = new FixedClock();
    clock.setRunning(true);
    clock.advance(0);
    clock.advance(0.25);
    expect(clock.stepsLastFrame).toBe(5);
    expect(clock.ticks).toBe(5);
    expect(clock.droppedSeconds).toBeCloseTo(0.25 - 5 / 60, 10);
    expect(clock.alpha).toBeLessThan(1);
  });

  it('does not accumulate pause debt or replay a resumed hidden-tab delta', () => {
    const clock = new FixedClock();
    clock.setRunning(true); clock.advance(0); clock.advance(1 / 60);
    clock.setRunning(false);
    clock.advance(30);
    expect(clock.ticks).toBe(1);
    clock.setRunning(true);
    clock.advance(30);
    expect(clock.ticks).toBe(1);
    expect(clock.droppedSeconds).toBe(0);
    clock.advance(1 / 60);
    expect(clock.ticks).toBe(2);
  });

  it('rejects invalid deltas without poisoning time', () => {
    const clock = new FixedClock();
    clock.setRunning(true); clock.advance(0);
    for (const delta of [NaN, Infinity, -1]) clock.advance(delta);
    expect(clock.ticks).toBe(0);
    expect(clock.accumulator).toBe(0);
    clock.advance(1 / 60);
    expect(clock.ticks).toBe(1);
    clock.reset();
    expect(clock.seconds).toBe(0);
    expect(clock.alpha).toBe(0);
    expect(clock.droppedSeconds).toBe(0);
  });
});

describe('foundation lifecycle', () => {
  it('requires readiness and leaves no clock work in menu/loading/ready', () => {
    const game = new FoundationRuntime();
    game.start(); game.advance(1);
    expect(game.phase).toBe('MENU');
    const generation = game.beginLoad();
    game.start();
    expect(game.phase).toBe('LOADING');
    game.ready(generation);
    expect(game.phase).toBe('READY');
    game.advance(1);
    expect(game.clock.ticks).toBe(0);
    game.start(); game.advance(0); game.advance(1 / 60);
    expect(game.clock.ticks).toBe(1);
  });

  it('ignores stale loads/errors after returning to menu or retrying', () => {
    const game = new FoundationRuntime();
    const old = game.beginLoad();
    game.menu();
    game.ready(old); game.fail('old error', old);
    expect(game.phase).toBe('MENU');
    const current = game.beginLoad();
    game.ready(old);
    expect(game.phase).toBe('LOADING');
    game.ready(current);
    expect(game.phase).toBe('READY');
  });

  it('pauses idempotently and resets repeatedly without subscriptions multiplying', () => {
    const game = new FoundationRuntime();
    game.ready(game.beginLoad());
    let notifications = 0;
    const off = game.subscribe(() => notifications++);
    game.start(); game.pause(); game.pause();
    expect(notifications).toBe(2);
    for (let i = 0; i < 10; i++) {
      game.start(); game.advance(0); game.advance(1 / 60); game.reset();
      expect(game.phase).toBe('READY');
      expect(game.clock.ticks).toBe(0);
      expect(game.clock.accumulator).toBe(0);
    }
    off();
    const before = notifications;
    game.start();
    expect(notifications).toBe(before);
  });

  it('stops on errors and retry clears the error and clock', () => {
    const game = new FoundationRuntime();
    game.ready(game.beginLoad());
    game.start(); game.advance(0); game.advance(1 / 60);
    game.fail('Graphics lost');
    expect(game.phase).toBe('ERROR');
    game.advance(1);
    expect(game.clock.ticks).toBe(1);
    game.ready(game.beginLoad());
    expect(game.phase).toBe('READY');
    expect(game.error).toBe('');
    expect(game.clock.ticks).toBe(0);
  });

  it('binds and cleans up one input set, including blur', () => {
    const target = new EventTarget();
    Object.assign(target, { document: Object.assign(new EventTarget(), { hidden: false }) });
    const game = new FoundationRuntime();
    game.ready(game.beginLoad());
    const cleanup = bindFoundationInput(target as unknown as Window, game);
    expect(game.inputBindings).toBe(1);
    game.start();
    target.dispatchEvent(new Event('blur'));
    expect(game.phase).toBe('PAUSED');
    cleanup();
    expect(game.inputBindings).toBe(0);
    game.start();
    target.dispatchEvent(new Event('blur'));
    expect(game.phase).toBe('PLAYING');
  });
});
