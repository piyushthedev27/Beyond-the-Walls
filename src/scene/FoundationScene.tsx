import { TargetMarker } from './TargetMarker';
import { GiantScene } from './GiantScene';
import { CombatScene } from './CombatScene';
import { combatFixtures } from '../game/DummyCombat';
import { CityScene } from './CityScene';
import { FollowCamera } from '../game/FollowCamera';
import { BoostVapor } from './BoostVapor';
import { GrappleCable } from './GrappleCable';
import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Group, Mesh, Vector3, PerspectiveCamera } from 'three';
import { runtime } from '../game/runtime';
import { createPlayerSimulation, fixtures } from '../game/PlayerSimulation';
import { DEBUG, recordFrame, recordRenderer, setGpu } from '../debug/metrics';

function Box({ p, s, color }: { p: [number, number, number]; s: [number, number, number]; color: string }) {
  return <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>;
}
function Coordinator({ generation }: { generation: number }) {
  const player = useRef<Group>(null), left = useRef<Group>(null), right = useRef<Group>(null);
  const { gl, size, camera } = useThree();
  const capsule = useRef<Mesh>(null);
  const follow = useRef(new FollowCamera());

  const forward = useRef(new Vector3());
  useEffect(() => {
    let active = true;
    let owned: Awaited<ReturnType<typeof createPlayerSimulation>> | undefined;
    runtime.coordinators++;
    const lost = (event: Event) => { event.preventDefault(); runtime.fail('The graphics connection was lost. Retry to reload the test scene.'); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    const context = gl.getContext(), extension = context.getExtension('WEBGL_debug_renderer_info');
    if (DEBUG) setGpu(extension ? String(context.getParameter(extension.UNMASKED_RENDERER_WEBGL)) : 'Unavailable');
    void createPlayerSimulation(runtime.level).then(sim => {
      if (!active) { sim.dispose(); return; }
      owned = sim; runtime.simulation = sim; runtime.ready(generation);
    }).catch(() => { if (active) runtime.fail('Collision initialization failed. Retry to reload the scene.', generation); });
    return () => {
      active = false; gl.domElement.removeEventListener('webglcontextlost', lost); runtime.coordinators--;
      if (runtime.simulation === owned) runtime.simulation = null;
      owned?.dispose();
    };
  }, [gl, generation]);
  useFrame((_, delta) => {
    const start = performance.now();
    if (runtime.simulation) {
      camera.getWorldDirection(forward.current);
      Object.assign(runtime.simulation.aimOrigin, camera.position); Object.assign(runtime.simulation.aimDirection,{x:-Math.sin(runtime.input.yaw)*Math.cos(runtime.input.pitch),y:-Math.sin(runtime.input.pitch),z:-Math.cos(runtime.input.yaw)*Math.cos(runtime.input.pitch)});
      if (runtime.phase !== 'PLAYING') runtime.simulation.hook.aim(runtime.simulation, camera.position, forward.current);
    }
    runtime.advance(delta);
    const sim = runtime.simulation;
    if (capsule.current) capsule.current.visible = runtime.debugCapsule;
    if (sim && player.current) {
      const a = runtime.phase === 'PLAYING' ? runtime.clock.alpha : 1;
      player.current.position.set(sim.previous.x + (sim.position.x - sim.previous.x) * a, sim.previous.y + (sim.position.y - sim.previous.y) * a - 0.9, sim.previous.z + (sim.position.z - sim.previous.z) * a);
      const yawDelta=Math.atan2(Math.sin(sim.yaw-sim.previousYaw),Math.cos(sim.yaw-sim.previousYaw));
      player.current.rotation.y = sim.previousYaw+yawDelta*a;
      player.current.scale.y=1-sim.landingCompression;
      if(capsule.current){capsule.current.scale.y=1/player.current.scale.y;capsule.current.position.y=0.9/player.current.scale.y;}
      const stride = sim.grounded ? Math.sin(runtime.clock.seconds * 12) * Math.min(0.55, Math.hypot(sim.velocity.x, sim.velocity.z) * 0.08) : -0.25;
      if (left.current) left.current.rotation.x = stride;
      if (right.current) right.current.rotation.x = -stride;
      const root={x:player.current.position.x,y:player.current.position.y+0.9,z:player.current.position.z};
      const framed=sim.assist.framing(runtime.input.yaw,runtime.input.pitch,root,delta);
      follow.current.update(root,sim.velocity,runtime.input.yaw,runtime.input.pitch,delta,runtime.generation*100000+sim.recoveries+runtime.cameraRevision*100000000,runtime.cameraSettings,(origin,offset)=>sim.cameraDistance(origin,offset));
      const rig=follow.current;
      camera.position.set(rig.position.x,rig.position.y,rig.position.z);camera.up.set(0,1,0);camera.lookAt(camera.position.x-Math.sin(framed.yaw)*Math.cos(framed.pitch),camera.position.y-Math.sin(framed.pitch),camera.position.z-Math.cos(framed.yaw)*Math.cos(framed.pitch));
      if(camera instanceof PerspectiveCamera && camera.fov!==rig.fov){camera.fov=rig.fov;camera.updateProjectionMatrix();}
      player.current.visible=!rig.fadePlayer;
      runtime.cameraMetrics={fov:rig.fov,boom:rig.boom,queries:rig.queries,faded:rig.fadePlayer};
    }
    if (DEBUG) {
      recordFrame(delta * 1000);
      recordRenderer({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures, cpuMs: performance.now() - start, width: size.width, height: size.height, dpr: gl.getPixelRatio() });
    }
  });
  return <group ref={player}>{DEBUG && <mesh ref={capsule} position={[0, 0.9, 0]} visible={false}><capsuleGeometry args={[0.35, 1.1, 4, 8]} /><meshBasicMaterial color="#28ff9b" wireframe depthTest={false} /></mesh>}
    <Box p={[0, 1.22, 0]} s={[0.54, 0.5, 0.29]} color="#855438" />
    <Box p={[0, 1.25, 0.155]} s={[0.2, 0.38, 0.025]} color="#ded6b8" />
    <Box p={[0, 0.96, 0]} s={[0.55, 0.1, 0.32]} color="#342f29" />
    <Box p={[0, 1.62, 0]} s={[0.29, 0.3, 0.28]} color="#c79571" />
    <Box p={[0, 1.77, -0.015]} s={[0.32, 0.12, 0.3]} color="#302a27" />
    {([-1, 1] as const).map(side => <group key={side}>
      <group ref={side === -1 ? left : right} position={[side * 0.16, 0.9, 0]}>
        <Box p={[0, -0.26, 0]} s={[0.21, 0.5, 0.23]} color="#d8d4bd" />
        <Box p={[0, -0.65, 0.04]} s={[0.23, 0.34, 0.32]} color="#3e352d" />
      </group>
      <Box p={[side * 0.14, 1.25, -0.153]} s={[0.06, 0.44, 0.025]} color="#443a30" /><Box p={[side * 0.36, (runtime.level==='combat'||(runtime.level==='encounter'||runtime.level==='mission'))?1.4:1.18, 0]} s={[0.17, 0.48, 0.2]} color="#855438" />
      <Box p={[side * 0.36, (runtime.level==='combat'||(runtime.level==='encounter'||runtime.level==='mission'))?1.25:0.9, 0]} s={[0.15, 0.13, 0.17]} color="#c79571" />
      <group name={'Socket_Launcher_' + (side < 0 ? 'L' : 'R')} position={[side * 0.3, 0.95, 0]} />
      <group name={'Socket_Blade_' + (side < 0 ? 'L' : 'R')} position={[side * 0.36, 0.9, 0.1]} />
      <group name={'Socket_Exhaust_' + (side < 0 ? 'L' : 'R')} position={[side * 0.25, 0.95, -0.2]} />
    </group>)}
    <group name="Socket_Camera" position={[0, 1.5, 0]} />
  </group>;
}
export default function FoundationScene({ generation }: { generation: number }) {
  return <Canvas camera={{ position: [0, 3, 8], fov: 60, near: 0.05, far: 350 }} dpr={[1, 1.5]} gl={{ antialias: true }}>
    <color attach="background" args={['#c9d0cd']} /><fog attach="fog" args={['#c9d0cd', (runtime.level==='city'||(runtime.level==='encounter'||runtime.level==='mission'))?70:25, (runtime.level==='city'||(runtime.level==='encounter'||runtime.level==='mission'))?220:65]} />
    <hemisphereLight args={['#fff2d9', '#686653', 2.1]} /><directionalLight position={[-5, 10, 6]} intensity={2.4} />
    {(runtime.level==='city'||(runtime.level==='encounter'||runtime.level==='mission')) ? <CityScene/> : (runtime.level==='combat'?combatFixtures:fixtures).map(f => <mesh key={f.name} position={[...f.p]} rotation={[f.angle, 0, 0]}><boxGeometry args={[...f.s]} /><meshStandardMaterial color={f.name.includes('ramp') ? '#ac7051' : '#b3ad98'} roughness={1} /></mesh>)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.012,6]}><ringGeometry args={[1.25,1.5,32]}/><meshBasicMaterial color="#4b996c"/></mesh><Box p={[0,0.03,6]} s={[1.4,0.025,0.2]} color="#e2eee2"/><Box p={[0,0.03,6]} s={[0.2,0.025,1.4]} color="#e2eee2"/>{runtime.level==='training' && <gridHelper args={[40, 40, '#676f65', '#979b8b']} position={[0, 0.006, 0]} />}
    <Coordinator generation={generation} />{runtime.level==='combat'&&<CombatScene/>}{(runtime.level==='encounter'||runtime.level==='mission')&&<GiantScene/>}{runtime.level==='mission'&&<TargetMarker/>}<GrappleCable /><GrappleCable side="right" /><BoostVapor />
  </Canvas>;
}
