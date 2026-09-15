import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group} from 'three';
import {Html} from '@react-three/drei';
import {runtime} from '../game/runtime';
export function TargetMarker(){const ref=useRef<Group>(null),label=useRef<HTMLDivElement>(null);useFrame(()=>{const s=runtime.simulation;if(!ref.current||!s)return;ref.current.visible=runtime.phase==='PLAYING'&&s.assist.napeVisible;if(label.current)label.current.style.display=ref.current.visible?'block':'none';ref.current.position.set(s.assist.point.x,s.assist.point.y,s.assist.point.z);});return <group ref={ref} visible={false}><Html center style={{pointerEvents:'none'}}><div ref={label} style={{display:'none'}} className="nape-marker" data-testid="nape-marker">⌖<small>NAPE</small></div></Html></group>;}
