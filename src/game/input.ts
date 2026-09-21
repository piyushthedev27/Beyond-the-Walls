import type { FoundationRuntime } from './runtime';
export function bindFoundationInput(target: Window, game: FoundationRuntime) {
  const held = new Set<string>();

  const pressed=(action:keyof typeof game.settings.bindings)=>held.has(game.settings.bindings[action]);
  const clear = () => { held.clear(); game.input.attack=false;game.input.lock=false;game.input.boostHeld=false; game.input.hookRight = game.input.selectLeft = game.input.selectRight = game.input.hook = game.input.cancel = game.input.reel = false; game.input.x = game.input.z = 0; game.input.jump = game.input.brake = false; };
  const update = () => {
    game.input.x = Number(pressed('right')) - Number(pressed('left'));
    game.input.z = Number(pressed('forward')) - Number(pressed('back'));
    game.input.reel = pressed('reel');
    game.input.boostHeld = pressed('jump');
    game.input.selectLeft = pressed('left'); game.input.selectRight = pressed('right');
    game.input.brake = pressed('brake');
  };
  const edge=(code:string)=>{if(code===game.settings.bindings.attack)game.input.attack=true;if(code===game.settings.bindings.lock)game.input.lock=true;};
  const onKey = (event: KeyboardEvent) => {
    const element = event.target as HTMLElement | null;
    if (element?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if (!event.repeat && (event.code === 'Escape' || event.code === game.settings.bindings.pause)) game.pause();
    if (game.phase !== 'PLAYING') return;
    if (Object.values(game.settings.bindings).includes(event.code)) event.preventDefault();
    held.add(event.code); update();if(!event.repeat)edge(event.code);
    if (event.code === game.settings.bindings.hookRight && !event.repeat) game.input.hookRight = true;
    if (event.code === game.settings.bindings.hook && !event.repeat) game.input.hook = true;
    if (event.code === game.settings.bindings.cancel && !event.repeat) game.input.cancel = true;
    if (event.code === game.settings.bindings.jump && !event.repeat) game.input.jump = true;
  };
  const onUp = (event: KeyboardEvent) => { held.delete(event.code); update(); };
  const onBlur = () => { clear(); game.pause(); };
  const onVisibility = () => { if (target.document.hidden) onBlur(); };
  const onLock = () => { if (!target.document.pointerLockElement) onBlur(); };
  const onDown=(event:MouseEvent)=>{if(!target.document.pointerLockElement)return;const code='Mouse'+event.button;if(code===game.settings.bindings.pause){game.pause();return;}if(game.phase!=='PLAYING')return;if(held.has(code))return;held.add(code);update();edge(code);if(code===game.settings.bindings.hook)game.input.hook=true;if(code===game.settings.bindings.hookRight)game.input.hookRight=true;if(code===game.settings.bindings.cancel)game.input.cancel=true;if(code===game.settings.bindings.jump)game.input.jump=true;};
  const onMouseUp=(event:MouseEvent)=>{held.delete('Mouse'+event.button);update();};
  const onMouse = (event: MouseEvent) => {
    if (game.phase !== 'PLAYING' || !target.document.pointerLockElement) return;
    game.input.yaw -= event.movementX * 0.002 * game.settings.sensitivity;
    game.input.pitch = Math.max(-1.3, Math.min(1.3, game.input.pitch + event.movementY * 0.002 * game.settings.sensitivity * (game.settings.invertY?-1:1)));
  };
  const onContext=(event:MouseEvent)=>{if((game.phase==='PLAYING'||game.phase==='COUNTDOWN')&&event.target===target.document.querySelector('canvas'))event.preventDefault();};
  target.addEventListener('contextmenu',onContext);
  const unsubscribe = game.subscribe(() => {
    if (game.phase !== 'PLAYING') { clear(); if(game.phase!=='COUNTDOWN') if (target.document.pointerLockElement) target.document.exitPointerLock(); }
  });
  target.addEventListener('mousedown',onDown);target.addEventListener('mouseup',onMouseUp);
  target.addEventListener('keydown', onKey); target.addEventListener('keyup', onUp);
  target.addEventListener('mousemove', onMouse); target.addEventListener('blur', onBlur);
  target.document.addEventListener('visibilitychange', onVisibility);
  target.document.addEventListener('pointerlockchange', onLock);
  game.inputBindings++;
  return () => {
    clear(); unsubscribe();target.removeEventListener('contextmenu',onContext);
    target.removeEventListener('mousedown',onDown);target.removeEventListener('mouseup',onMouseUp);
    target.removeEventListener('keydown', onKey); target.removeEventListener('keyup', onUp);
    target.removeEventListener('mousemove', onMouse); target.removeEventListener('blur', onBlur);
    target.document.removeEventListener('visibilitychange', onVisibility);
    target.document.removeEventListener('pointerlockchange', onLock); game.inputBindings--;
  };
}



