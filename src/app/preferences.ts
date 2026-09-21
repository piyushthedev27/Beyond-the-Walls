import {runtime} from '../game/runtime';
import {sound} from '../game/Sound';
import {defaults,loadSettings,saveSettings,type Settings} from '../game/Settings';
export function applyPreferences(s:Settings){runtime.settings=s;runtime.effectsEnabled=s.effects;runtime.cameraRevision++;if(!runtime.fullEffects)runtime.feedback.clearVisuals();sound.enabled=s.sound;sound.volume=s.volume;sound.applyVolume();document.documentElement.dataset.theme=s.theme;}
export function initializePreferences(){const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let s=defaults(reduced);try{s=loadSettings(localStorage,reduced);}catch{/* Storage is optional. */}applyPreferences(s);}
export function persistPreferences(s:Settings){applyPreferences(s);try{return saveSettings(localStorage,s);}catch{return false;}}
