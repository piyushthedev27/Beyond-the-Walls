import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { runtime } from '../game/runtime';

export const SCENE_LOAD_ERROR = 'The test scene could not load. Retry will reload the page to recover its files.';

export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Scene initialization failed:', error, info.componentStack);
    runtime.fail(SCENE_LOAD_ERROR);
  }
  render() { return this.state.failed ? null : this.props.children; }
}
