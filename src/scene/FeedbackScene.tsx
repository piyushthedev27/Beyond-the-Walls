import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {BufferAttribute,Color,InstancedMesh,LineSegments,Object3D} from 'three';
import {runtime} from '../game/runtime';
import {sound} from '../game/Sound';
export function FeedbackScene(){
 const mesh=useRef<InstancedMesh>(null),lines=useRef<LineSegments>(null),transform=useRef(new Object3D()),color=useRef(new Color());
 const positions=useRef(new Float32Array(32*6));
 const cursor=useRef(0),epoch=useRef(-1);
 useFrame(()=>{
 const s=runtime.simulation,fx=runtime.feedback,phase=runtime.phase;
 if(epoch.current!==runtime.generation){epoch.current=runtime.generation;cursor.current=0;sound.stop();}
 const audible=phase==='PLAYING'||phase==='COUNTDOWN'||phase==='MISSION_COMPLETE';
 for(const e of fx.events)if(e.id>cursor.current){if(audible)sound.play(e.kind,e.point);cursor.current=e.id;}
 if(s){const eligible=phase==='PLAYING'&&s.playerHealth>0;
 sound.syncLoops(eligible?[...(s.boosting?['gas']:[]),...(s.hook.lengthRate<0||s.hookRight.lengthRate<0?['reel']:[]),...(!s.grounded&&Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)>3?['gear']:[])]:[],s.position);sound.spatial(s.position,runtime.input.yaw);}
 if(mesh.current){mesh.current.visible=runtime.fullEffects&&phase==='PLAYING';fx.particles.forEach((p,i)=>{transform.current.position.set(p.position.x,p.position.y,p.position.z);transform.current.scale.setScalar(p.life>0?0.045*(p.life/p.maxLife):0);transform.current.updateMatrix();mesh.current!.setMatrixAt(i,transform.current.matrix);color.current.set(p.kind==='hit'||p.kind==='attach'?'#e6c585':p.kind==='hurt'?'#ad7053':'#b2ac97');mesh.current!.setColorAt(i,color.current);});mesh.current.instanceMatrix.needsUpdate=true;if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;}
 if(lines.current){lines.current.visible=runtime.fullEffects&&phase==='PLAYING'&&!runtime.cameraMetrics.faded;
 fx.trails.forEach((t,i)=>{const j=i*6;positions.current[j]=t.life>0?t.base.x:0;positions.current[j+1]=t.life>0?t.base.y:0;positions.current[j+2]=t.life>0?t.base.z:0;positions.current[j+3]=t.life>0?t.tip.x:0;positions.current[j+4]=t.life>0?t.tip.y:0;positions.current[j+5]=t.life>0?t.tip.z:0;});const attr=lines.current.geometry.getAttribute('position');if(attr)attr.needsUpdate=true;}
 });
 return <><instancedMesh ref={mesh} args={[undefined,undefined,96]} frustumCulled={false}><icosahedronGeometry args={[1,0]}/><meshBasicMaterial transparent opacity={0.65} depthWrite={false}/></instancedMesh>
 <lineSegments ref={lines} frustumCulled={false}><bufferGeometry ref={g=>{if(g&&!g.getAttribute('position'))g.setAttribute('position',new BufferAttribute(positions.current,3));}}/><lineBasicMaterial color="#d4d8c8" transparent opacity={0.2} depthWrite={false}/></lineSegments></>;
}
