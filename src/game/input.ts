import type { FoundationRuntime } from './runtime';
export function bindFoundationInput(target: Window, game: FoundationRuntime) {
  const held = new Set<string>();
  let mouseHeld=false;
  const clear = () => { held.clear(); mouseHeld=false;game.input.attack=false;game.input.lock=false;game.input.boostHeld=false; game.input.hookRight = game.input.selectLeft = game.input.selectRight = game.input.hook = game.input.cancel = game.input.reel = false; game.input.x = game.input.z = 0; game.input.jump = game.input.brake = false; };
  const update = () => {
    game.input.x = Number(held.has('KeyD') || held.has('ArrowRight')) - Number(held.has('KeyA') || held.has('ArrowLeft'));
    game.input.z = Number(held.has('KeyW') || held.has('ArrowUp')) - Number(held.has('KeyS') || held.has('ArrowDown'));
    game.input.reel = held.has('KeyR');
    game.input.boostHeld = held.has('Space');
    game.input.selectLeft = held.has('KeyA'); game.input.selectRight = held.has('KeyD');
    game.input.brake = held.has('ShiftLeft') || held.has('ShiftRight');
  };
  const onKey = (event: KeyboardEvent) => {
    const element = event.target as HTMLElement | null;
    if (element?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if (!event.repeat && (event.code === 'Escape' || event.code === 'KeyP')) game.pause();
    if (game.phase !== 'PLAYING') return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    held.add(event.code); update();
    if (event.code === 'KeyE' && !event.repeat) game.input.hookRight = true;
    if (event.code === 'KeyQ' && !event.repeat) game.input.hook = true;
    if (event.code === 'KeyX' && !event.repeat) game.input.cancel = true;
    if (event.code === 'Space' && !event.repeat) game.input.jump = true;
  };
  const onUp = (event: KeyboardEvent) => { held.delete(event.code); update(); };
  const onBlur = () => { clear(); game.pause(); };
  const onVisibility = () => { if (target.document.hidden) onBlur(); };
  const onLock = () => { if (!target.document.pointerLockElement) onBlur(); };
  const onDown=(event:MouseEvent)=>{if(event.button===2&&game.phase==='PLAYING'&&target.document.pointerLockElement){game.input.lock=true;return;}if(event.button!==0||game.phase!=='PLAYING'||!target.document.pointerLockElement)return;if(!mouseHeld)game.input.attack=true;mouseHeld=true;};
  const onMouseUp=(event:MouseEvent)=>{if(event.button===0)mouseHeld=false;};
  const onMouse = (event: MouseEvent) => {
    if (game.phase !== 'PLAYING' || !target.document.pointerLockElement) return;
    game.input.yaw -= event.movementX * 0.002;
    game.input.pitch = Math.max(-1.3, Math.min(1.3, game.input.pitch + event.movementY * 0.002));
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



