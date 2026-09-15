import {useFrame} from '@react-three/fiber';
import {runtime} from '../game/runtime';
import { useLayoutEffect, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';
import { cityParts, type CityPart, cityRoutes } from '../game/CityLayout';
import { Html } from '@react-three/drei';

// Spatial batches retain useful frustum culling without one draw call per house.
const batches=new Map<string,CityPart[]>();
for(const p of cityParts){const key=Math.floor(p.p[0]/80)+':'+Math.floor(p.p[2]/80)+':'+p.color;const list=batches.get(key)??[];list.push(p);batches.set(key,list);}
function Batch({parts}:{parts:CityPart[]}){
 const ref=useRef<InstancedMesh>(null);
 useLayoutEffect(()=>{const mesh=ref.current;if(!mesh)return;const transform=new Object3D();parts.forEach((p,i)=>{transform.position.set(...p.p);transform.scale.set(...p.s);transform.rotation.set(p.angle,0,0);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();},[parts]);
 return <instancedMesh ref={ref} args={[undefined,undefined,parts.length]}><boxGeometry/><meshStandardMaterial color={parts[0].color} roughness={1}/></instancedMesh>;
}
export function CityScene(){const gate=useRef<HTMLElement>(null);useFrame(()=>{if(gate.current)gate.current.textContent=runtime.level==='mission'&&runtime.mission.gateEnabled?'EXTRACTION OPEN · enter below':'Extraction inactive';});return <group name="SM_Environment_City">
 {[...batches].map(([key,parts])=><Batch key={key} parts={parts}/>)}
 {cityRoutes.map(r=><Html key={r.id} position={[r.x,3,7]} center distanceFactor={18} style={{pointerEvents:'none'}}><div className="city-sign" style={{borderColor:r.color}}>{r.name}<small>{r.height} m anchors · plaza ↑</small></div></Html>)}
 <Html position={[0,5,-76]} center distanceFactor={24} style={{pointerEvents:'none'}}><div className="city-sign">NORTH GATE<small ref={gate}>Extraction inactive</small></div></Html>
 </group>;}
