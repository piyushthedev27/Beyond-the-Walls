import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D } from 'three';
import { runtime } from '../game/runtime';
/** Fixed 24-instance cosmetic exhaust; no simulation feedback. */
export function BoostVapor(){
  const mesh=useRef<InstancedMesh>(null);const transform=useRef(new Object3D());
  useFrame(()=>{
    const sim=runtime.simulation;if(!mesh.current)return;
    mesh.current.visible=!!sim?.boosting&&runtime.phase==='PLAYING'&&runtime.effectsEnabled;
    if(!sim||!mesh.current.visible)return;
    for(let i=0;i<24;i++){
      const age=(runtime.clock.seconds*2+i/24)%1;
      const side=i%2===0?-1:1;
      transform.current.position.set(sim.position.x+Math.sin(runtime.input.yaw)*age*2+side*0.2,sim.position.y-0.15-age*0.2,sim.position.z+Math.cos(runtime.input.yaw)*age*2);
      transform.current.scale.setScalar((0.035+age*0.12)*(1-age));transform.current.updateMatrix();mesh.current.setMatrixAt(i,transform.current.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[undefined,undefined,24]} frustumCulled={false}><icosahedronGeometry args={[1,0]}/><meshBasicMaterial color="#dcebe3" transparent opacity={0.45} depthWrite={false}/></instancedMesh>;
}
