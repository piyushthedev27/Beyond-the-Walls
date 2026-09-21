import { giantBody, giantArm, giantHand } from './GiantModelGeometry';
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { runtime } from '../game/runtime';
import { DEBUG } from '../debug/metrics';
import { toWorld, giantZones } from '../game/GiantEncounter';
import { Blade } from './CombatScene';
export function GiantScene() {
    const bodyGeometry = useMemo(giantBody, []), armGeometry = useMemo(giantArm, []), handGeometry = useMemo(giantHand, []);
    useEffect(() => () => { bodyGeometry.dispose(); armGeometry.dispose(); handGeometry.dispose(); }, [bodyGeometry, armGeometry, handGeometry]);
    const zones = useRef<Group>(null);
    const root = useRef<Group>(null), hand = useRef<Mesh>(null), arm = useRef<Mesh>(null), forearm = useRef<Mesh>(null), ring = useRef<Mesh>(null);
    const direction = useRef(new Vector3()), up = useRef(new Vector3(0, 1, 0));
    useFrame(() => {
        const s = runtime.simulation, g = s?.giant;
        if (!g || !root.current || !hand.current || !arm.current || !forearm.current || !ring.current)
            return;
        const a = runtime.phase === 'PLAYING' ? runtime.clock.alpha : 1;
        const p = { x: g.previous.x + (g.position.x - g.previous.x) * a, y: 0, z: g.previous.z + (g.position.z - g.previous.z) * a };
        const yaw = g.previousYaw + Math.atan2(Math.sin(g.yaw - g.previousYaw), Math.cos(g.yaw - g.previousYaw)) * a;
        root.current.position.set(p.x, 0, p.z);
        root.current.rotation.y = yaw;
        root.current.visible = g.state !== 'DEFEATED' || g.age < 120;
        root.current.scale.y = g.state === 'DEFEATED' ? Math.max(0.05, 1 - g.age / 60) : 1;
        if (zones.current)
            zones.current.visible = runtime.debugCombat;
        const h = { x: g.previousHand.x + (g.hand.x - g.previousHand.x) * a, y: g.previousHand.y + (g.hand.y - g.previousHand.y) * a, z: g.previousHand.z + (g.hand.z - g.previousHand.z) * a };
        const shoulder = toWorld({ x: -2.2, y: 10.9, z: 0 }, p, yaw);
        hand.current.position.set(h.x, h.y, h.z);
        const elbow = { x: (shoulder.x + h.x) / 2 - Math.cos(yaw) * .35, y: (shoulder.y + h.y) / 2, z: (shoulder.z + h.z) / 2 + Math.sin(yaw) * .35 };
        for (const [mesh, from, to] of [[arm.current, shoulder, elbow], [forearm.current, elbow, h]] as const) {
            direction.current.set(to.x - from.x, to.y - from.y, to.z - from.z);
            mesh.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
            mesh.scale.set(1, direction.current.length(), 1);
            mesh.quaternion.setFromUnitVectors(up.current, direction.current.normalize());
            mesh.visible = g.state !== 'DEFEATED';
        }
        hand.current.visible = g.state !== 'DEFEATED';
        hand.current.rotation.y = yaw;
        const color = g.state === 'ATTACKING' ? (g.age < 36 ? '#ffbf45' : g.age < 48 ? '#ff493b' : '#958768') : '#6a8470';
        (hand.current.material as MeshStandardMaterial).emissive.set(g.state === 'ATTACKING' ? color : '#000000');
        (hand.current.material as MeshStandardMaterial).emissiveIntensity = g.state === 'ATTACKING' ? .28 : 0;
        (ring.current.material as MeshStandardMaterial).color.set(color);
    });
    return <>
  <group ref={root} name="SK_Giant_Base">
   {DEBUG && <group ref={zones} visible={false}>{Object.entries(giantZones).map(([name, v]) => <mesh key={name} position={[v.center.x, v.center.y, v.center.z]}><boxGeometry args={[v.half.x * 2, v.half.y * 2, v.half.z * 2]}/><meshBasicMaterial color={name === 'nape' ? '#ff5060' : '#50d5ff'} wireframe depthTest={false}/></mesh>)}</group>}
   <mesh geometry={bodyGeometry}><meshStandardMaterial vertexColors roughness={.92}/></mesh>
   <mesh ref={ring} position={[0, 0.04, -3.8]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[3.8, 4, 32, 1, 0, Math.PI]}/><meshStandardMaterial color="#6a8470"/></mesh>
  </group>
  <mesh ref={arm} geometry={armGeometry}><meshStandardMaterial vertexColors roughness={.92}/></mesh><mesh ref={forearm} geometry={armGeometry}><meshStandardMaterial vertexColors roughness={.92}/></mesh>
  <mesh ref={hand} geometry={handGeometry}><meshStandardMaterial vertexColors roughness={.92}/></mesh>
  <Blade side={-1}/><Blade side={1}/>
 </>;
}
