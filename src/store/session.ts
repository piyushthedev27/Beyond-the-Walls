import { create } from 'zustand';
import { runtime } from '../game/runtime';
import type { Phase } from '../game/runtime';

type Session = { phase: Phase; error: string; generation: number };
export const useSession = create<Session>(() => ({
  phase: runtime.phase, error: runtime.error, generation: runtime.generation,
}));
/** Lifecycle snapshots only. Clock ticks never enter this store. */
export function connectSession() {
  const sync = () => useSession.setState({
    phase: runtime.phase, error: runtime.error, generation: runtime.generation,
  });
  sync();
  return runtime.subscribe(sync);
}
