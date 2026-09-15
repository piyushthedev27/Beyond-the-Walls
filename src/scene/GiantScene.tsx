import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { runtime } from '../game/runtime';
import { DEBUG } from '../debug/metrics';
import { toWorld, giantZones } from '../game/GiantEncounter';
import { Blade } from './CombatScene';

const parts: {p:[number,number,number];s:[number,number,number];color:string;box?:boolean}[]=[
 {p:[0,9.7,0],s:[3.5,4.1,2.4],color:'#ad7f68'},
 {p:[0,7.4,0],s:[2.45,2.2,1.85],color:'#956a56'},
 {p:[0,6.3,0],s:[2.85,1.7,2],color:'#805f50'},
 {p:[0,12.05,0],s:[1.5,1.5,1.4],color:'#b0846c'},
 {p:[0,13.75,0],s:[2.1,2.8,2.3],color:'#b98a70'},
 {p:[0,13.05,-0.5],s:[1.55,1.1,1.7],color:'#a37660'},
 {p:[0,13.65,-1.15],s:[0.35,0.65,0.5],color:'#b78a70'},
 {p:[0,12.97,-1.28],s:[1.1,0.18,0.12],color:'#49362c',box:true},
 {p:[0,13.2,1.45],s:[1.4,1.3,0.5],color:'#d14d39',box:true},
 ...[-1,1].flatMap(side=>[
 {p:[side*0.47,14.02,-0.96] as [number,number,number],s:[0.62,0.22,0.35] as [number,number,number],color:'#4e3c33'},
 {p:[side*0.45,13.97,-1.12] as [number,number,number],s:[0.27,0.09,0.1] as [number,number,number],color:'#dfd3b4',box:true},
 {p:[side*0.82,10.45,-0.65] as [number,number,number],s:[1.8,1.8,1.35] as [number,number,number],color:'#ba8c72'},
 {p:[side*0.48,8.8,-0.83] as [number,number,number],s:[0.9,0.9,0.45] as [number,number,number],color:'#af7d64'},
 {p:[side*0.45,8,-0.77] as [number,number,number],s:[0.85,0.8,0.4] as [number,number,number],color:'#a77760'},
 {p:[side*0.88,4.95,0] as [number,number,number],s:[1.65,3.2,1.85] as [number,number,number],color:'#aa7b63'},
 {p:[side*0.9,3.1,-0.14] as [number,number,number],s:[1.2,1.2,1.35] as [number,number,number],color:'#99705b'},
 {p:[side*0.9,1.75,0] as [number,number,number],s:[1.1,2.8,1.25] as [number,number,number],color:'#a77961'},
 {p:[side*0.9,0.45,-0.4] as [number,number,number],s:[1.4,0.9,2.5] as [number,number,number],color:'#936b55'},
 {p:[side*2,10.8,0] as [number,number,number],s:[1.55,2,1.8] as [number,number,number],color:'#b08167'},
 ]),
 {p:[2.35,9,0],s:[1.2,3.1,1.35],color:'#a87961'},
 {p:[2.5,6.8,-0.1],s:[0.85,2.7,1.05],color:'#ac7d64'},
 {p:[2.5,5.3,-0.15],s:[0.95,1.2,0.7],color:'#b0856a'},
];
export function GiantScene(){
 const zones=useRef<Group>(null);
 const root=useRef<Group>(null),hand=useRef<Mesh>(null),arm=useRef<Mesh>(null),ring=useRef<Mesh>(null);
 const direction=useRef(new Vector3()),up=useRef(new Vector3(0,1,0));
 useFrame(()=>{
  const s=runtime.simulation,g=s?.giant;if(!g||!root.current||!hand.current||!arm.current||!ring.current)return;
  const a=runtime.phase==='PLAYING'?runtime.clock.alpha:1;
  const p={x:g.previous.x+(g.position.x-g.previous.x)*a,y:0,z:g.previous.z+(g.position.z-g.previous.z)*a};
  const yaw=g.previousYaw+Math.atan2(Math.sin(g.yaw-g.previousYaw),Math.cos(g.yaw-g.previousYaw))*a;
  root.current.position.set(p.x,0,p.z);root.current.rotation.y=yaw;
  root.current.visible=g.state!=='DEFEATED'||g.age<120;
  root.current.scale.y=g.state==='DEFEATED'?Math.max(0.05,1-g.age/60):1;
  if(zones.current)zones.current.visible=runtime.debugCombat;
  const h={x:g.previousHand.x+(g.hand.x-g.previousHand.x)*a,y:g.previousHand.y+(g.hand.y-g.previousHand.y)*a,z:g.previousHand.z+(g.hand.z-g.previousHand.z)*a};
  const shoulder=toWorld({x:-2.2,y:10.9,z:0},p,yaw);
  hand.current.position.set(h.x,h.y,h.z);
  direction.current.set(h.x-shoulder.x,h.y-shoulder.y,h.z-shoulder.z);
  arm.current.position.set((h.x+shoulder.x)/2,(h.y+shoulder.y)/2,(h.z+shoulder.z)/2);
  arm.current.scale.set(1,direction.current.length(),1);arm.current.quaternion.setFromUnitVectors(up.current,direction.current.normalize());
  hand.current.visible=arm.current.visible=g.state!=='DEFEATED';
  const color=g.state==='ATTACKING'?(g.age<36?'#ffbf45':g.age<48?'#ff493b':'#958768'):'#6a8470';
  (hand.current.material as MeshStandardMaterial).color.set(color);
  (ring.current.material as MeshStandardMaterial).color.set(color);
 });
 return <>
  <group ref={root} name="SM_Plaza_Giant">
   {DEBUG&&<group ref={zones} visible={false}>{Object.entries(giantZones).map(([name,v])=><mesh key={name} position={[v.center.x,v.center.y,v.center.z]}><boxGeometry args={[v.half.x*2,v.half.y*2,v.half.z*2]}/><meshBasicMaterial color={name==='nape'?'#ff5060':'#50d5ff'} wireframe depthTest={false}/></mesh>)}</group>}
   {parts.map((part,i)=><mesh key={i} position={part.p} scale={part.box?part.s:[part.s[0]/2,part.s[1]/2,part.s[2]/2]}>{part.box?<boxGeometry/>:<icosahedronGeometry args={[1,1]}/>}<meshStandardMaterial color={part.color} roughness={0.95} flatShading/></mesh>)}
   <mesh ref={ring} position={[0,0.04,-3.8]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[3.8,4,32,1,0,Math.PI]}/><meshStandardMaterial color="#6a8470"/></mesh>
  </group>
  <mesh ref={arm}><cylinderGeometry args={[0.65,0.42,1,7]}/><meshStandardMaterial color="#976c58"/></mesh>
  <mesh ref={hand}><icosahedronGeometry args={[0.95,1]}/><meshStandardMaterial color="#976c58"/></mesh>
  <Blade side={-1}/><Blade side={1}/>
 </>;
}
