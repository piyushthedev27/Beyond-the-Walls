import {ModelBuilder} from './ModelGeometry';
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { bladePose, dummyZones } from '../game/DummyCombat';
import { runtime } from '../game/runtime';
import { DEBUG } from '../debug/metrics';

export function Blade({side}:{side:number}){
 const geometry=useMemo(()=>{const b=new ModelBuilder();b.profile([[-.5,.035,.014],[.39,.035,.014],[.5,.001,.001]],'#c3ced0',4);const g=b.finish();g.rotateX(Math.PI/2);const blade=new ModelBuilder().add(g,[0,0,0],[1,1,1],'#c3ced0');blade.box([0,0,-.51],[.13,.045,.025],'#586361');blade.box([0,0,-.57],[.045,.045,.12],'#373d38');for(let i=0;i<7;i++)blade.box([0,.013,-.4+i*.11],[.06,.002,.006],'#7a8788');return blade.finish();},[]);useEffect(()=>()=>geometry.dispose(),[geometry]);
 const ref=useRef<Mesh>(null),direction=useRef(new Vector3()),axis=useRef(new Vector3(0,0,1));
 useFrame(()=>{
  const s=runtime.simulation,m=ref.current;if(!s||!m)return;
  m.visible=!runtime.cameraMetrics.faded;
  const c=s.combat,a=runtime.phase==='PLAYING'?runtime.clock.alpha:1;
  const root={x:s.previous.x+(s.position.x-s.previous.x)*a,y:s.previous.y+(s.position.y-s.previous.y)*a,z:s.previous.z+(s.position.z-s.previous.z)*a};
  const pose=bladePose(root,c.state==='READY'?s.yaw:c.yaw,side,c.progress,c.attackId);
  if(c.state==='READY')pose.tip={x:pose.base.x,y:pose.base.y-1.1,z:pose.base.z+0.2};
  direction.current.set(pose.tip.x-pose.base.x,pose.tip.y-pose.base.y,pose.tip.z-pose.base.z);
  m.position.set((pose.base.x+pose.tip.x)/2,(pose.base.y+pose.tip.y)/2,(pose.base.z+pose.tip.z)/2);
  m.scale.set(1,1,direction.current.length());m.quaternion.setFromUnitVectors(axis.current,direction.current.normalize());
  (m.material as MeshStandardMaterial).color.set(c.state==='ACTIVE'?'#fff7d8':'#a9b6b7');
 });
 return <mesh ref={ref} geometry={geometry}><meshStandardMaterial vertexColors metalness={0.45} roughness={0.4}/></mesh>;
}
export function CombatScene(){
 const zones=useRef<Group>(null),patch=useRef<Mesh>(null);
 useFrame(()=>{if(zones.current)zones.current.visible=runtime.debugCombat;if(patch.current){const c=runtime.simulation?.combat;(patch.current.material as MeshStandardMaterial).color.set(c?.health===0?'#606b62':c?.lastDamage&&c.state==='RECOVERY'?'#e1b65f':'#b54b38');}});
 return <group name="SM_Practice_Dummy">
  <mesh position={[0,0.9,0]}><boxGeometry args={[1.2,1.8,0.8]}/><meshStandardMaterial color="#a18b61"/></mesh>
  <mesh position={[0,1.95,0]}><boxGeometry args={[0.5,0.5,0.5]}/><meshStandardMaterial color="#b3a27e"/></mesh>
  <mesh position={[0,1.97,-0.26]}><boxGeometry args={[0.38,0.12,0.03]}/><meshStandardMaterial color="#3f463d"/></mesh>
  <mesh ref={patch} position={[0,1.55,0.52]}><boxGeometry args={[0.64,0.6,0.24]}/><meshStandardMaterial color="#b54b38"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.02,0]}><ringGeometry args={[2.1,2.2,32]}/><meshBasicMaterial color="#a95030"/></mesh>
  {DEBUG&&<group ref={zones} visible={false}>{Object.entries(dummyZones).map(([name,v])=><mesh key={name} position={[v.center.x,v.center.y,v.center.z]}><boxGeometry args={[v.half.x*2,v.half.y*2,v.half.z*2]}/><meshBasicMaterial color={name==='nape'?'#ff5060':'#50d5ff'} wireframe depthTest={false}/></mesh>)}</group>}
  <Blade side={-1}/><Blade side={1}/>
 </group>;
}
