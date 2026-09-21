import {defaultCameraSettings,type CameraSettings} from './FollowCamera';
export const defaultBindings={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',brake:'ShiftLeft',hook:'KeyQ',hookRight:'KeyE',cancel:'KeyX',reel:'KeyR',pause:'KeyP',attack:'Mouse0',lock:'Mouse2'};
export type Action=keyof typeof defaultBindings;
export type Settings={version:1;theme:'light'|'dark';quality:'low'|'high';sensitivity:number;invertY:boolean;sound:boolean;music:boolean;volume:number;effects:boolean;reducedEffects:boolean;camera:CameraSettings;bindings:typeof defaultBindings};
export const defaults=(reduced=false):Settings=>({version:1,theme:'light',quality:'high',sensitivity:1,invertY:false,sound:true,music:true,volume:.35,effects:true,reducedEffects:false,camera:{...defaultCameraSettings(),reducedMotion:reduced},bindings:{...defaultBindings}});
const object=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const number=(v:unknown,d:number,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
export const validBinding=(v:unknown):v is string=>typeof v==='string'&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight|ControlLeft|ControlRight|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Mouse[02])$/.test(v);
export function validateSettings(value:unknown,reduced=false):Settings{const d=defaults(reduced),v=object(value);if(v.version!==1)return d;
 for(const key of ['invertY','sound','music','effects','reducedEffects'] as const)if(typeof v[key]==='boolean')d[key]=v[key];
 d.theme=v.theme==='dark'?'dark':'light';d.quality=v.quality==='low'?'low':'high';d.sensitivity=number(v.sensitivity,1,.25,3);d.volume=number(v.volume,.35,0,1);
 const c=object(v.camera);d.camera={preset:c.preset==='traversal'?'traversal':'comfort',baseFov:number(c.baseFov,65,60,75),dynamicFov:typeof c.dynamicFov==='boolean'?c.dynamicFov:false,reducedMotion:typeof c.reducedMotion==='boolean'?c.reducedMotion:reduced};
 const b=object(v.bindings),keys=Object.keys(d.bindings) as Action[];if(keys.every(k=>validBinding(b[k]))&&new Set(keys.map(k=>b[k])).size===keys.length)for(const k of keys)d.bindings[k]=b[k] as string;return d;}
export const SETTINGS_KEY='odm-settings-v1';
export function loadSettings(storage:Pick<Storage,'getItem'>,reduced=false){try{return validateSettings(JSON.parse(storage.getItem(SETTINGS_KEY)??'null'),reduced);}catch{return defaults(reduced);}}
export function saveSettings(storage:Pick<Storage,'setItem'>,settings:Settings){try{storage.setItem(SETTINGS_KEY,JSON.stringify(settings));return true;}catch{return false;}}
export const keyLabel=(code:string)=>code.replace('Key','').replace('Digit','').replace('Mouse0','Left click').replace('Mouse2','Right click').replace('ShiftLeft','Left Shift').replace('ShiftRight','Right Shift');
export function controlHint(s:Settings){const b=s.bindings;return keyLabel(b.hook)+' / '+keyLabel(b.hookRight)+' hooks · '+keyLabel(b.reel)+' reel · '+keyLabel(b.jump)+' jump / boost · '+keyLabel(b.attack)+' slash · '+keyLabel(b.lock)+' lock · '+keyLabel(b.pause)+' pause';}

export const mappedControls=(text:string,settings:Settings)=>text.replace(/Right click|right click|Left click|left-click|left click|Q\/E|Space|SPACE|Shift|SHIFT|WASD|R\+A|R\+D|\b[QERX]\b/g,token=>{const b=settings.bindings;const map:Record<string,string>={"Right click":keyLabel(b.lock),"right click":keyLabel(b.lock),"Left click":keyLabel(b.attack),"left-click":keyLabel(b.attack),"left click":keyLabel(b.attack),"Q/E":keyLabel(b.hook)+" / "+keyLabel(b.hookRight),Space:keyLabel(b.jump),SPACE:keyLabel(b.jump),Shift:keyLabel(b.brake),SHIFT:keyLabel(b.brake),WASD:[b.forward,b.left,b.back,b.right].map(keyLabel).join(" / "),"R+A":keyLabel(b.reel)+" + "+keyLabel(b.left),"R+D":keyLabel(b.reel)+" + "+keyLabel(b.right),Q:keyLabel(b.hook),E:keyLabel(b.hookRight),R:keyLabel(b.reel),X:keyLabel(b.cancel)};return map[token]??token;});
