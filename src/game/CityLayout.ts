/** Original procedural kit, metres, +Y up. One layout owns visuals and collision. */
export type LevelId = 'training' | 'city' | 'combat' | 'encounter' | 'mission';
export type CityPart = { name:string; p:[number,number,number]; s:[number,number,number]; angle:number; color:string; solid:boolean; grapple:boolean };
export const cityParts: CityPart[]=[];
function part(name:string,p:CityPart['p'],s:CityPart['s'],color:string,solid=true,grapple=true,angle=0){cityParts.push({name,p,s,color,solid,grapple,angle});}
const stone='#c4b697', roof='#a95030', wood='#594334', dark='#39413e';
function house(id:string,x:number,z:number,h:number,w=6,d=10){
 part(id+' wall',[x,h/2,z],[w,h,d],stone);
 // Two explicit pitched slabs: rendered and collision transforms are identical.
 for(const side of [-1,1])part(id+' roof '+side,[x,h+1.55,z+side*2.65],[w+1,0.35,6.12],roof,true,true,side*Math.PI/6);
 part(id+' belt',[x,h-0.3,z+d/2+0.08],[w,0.24,0.16],wood,false,false);
 for(let y=2;y<h;y+=3)for(const dx of [-1.7,1.7]){
  part(id+' window',[x+dx,y,z+d/2+0.09],[0.85,1.3,0.12],dark,false,false);
  part(id+' sill',[x+dx,y-0.7,z+d/2+0.2],[1.1,0.15,0.4],wood,false,false);
 }
 part(id+' door',[x,1.2,z+d/2+0.09],[1.3,2.4,0.15],wood,false,false);
 part(id+' chimney',[x+w/3,h+3,z-1],[0.7,2,0.7],stone,true,true);
}
export const cityRoutes = [
 {id:'low',name:'Market roofs',x:-24,height:8,color:'#d4ad55'},
 {id:'mid',name:'Bridge quarter',x:0,height:18,color:'#5996a5'},
 {id:'high',name:'Watchtower run',x:24,height:28,color:'#a37896'},
] as const;
export const routeStations=[0,-12,-24,-36] as const;
export const cityAnchors=cityRoutes.flatMap(r=>routeStations.flatMap((z,index)=>[-1,1].map(side=>({
 id:r.id+'-'+index+'-'+side,owner:r.id+' beam '+index,route:r.id,index,
 point:{x:r.x+side*2,y:r.height-0.3,z},normal:{x:0,y:-1,z:0},enabled:true,
}))));
part('District ground',[0,-0.5,0],[160,1,160],'#a8a48e',true,false);
for(const r of cityRoutes){
 for(const [i,z] of routeStations.entries()){
  for(const side of [-1,1])house(r.id+' house '+i+' '+side,r.x+side*7,z,r.height-4);
  part(r.id+' beam '+i,[r.x,r.height,z],[9,0.6,1.2],wood);
  // Broad flat landing balconies next to each handoff, with open street below.
  part(r.id+' landing '+i,[r.x+3.2,r.height-3,z+2],[2.2,0.4,3],stone);
 }
 part(r.id+' street',[r.x,0.012,-24],[7,0.02,64],'#bdb7a3',false,false);
 for(let z=8;z>=-54;z-=4)part(r.id+' waymark',[r.x,0.03,z],[0.5,0.035,1.4],r.color,false,false);
}
// Walkable transverse bridge; 9.7 m clearance beneath. City routes pass under it.
part('Quarter bridge',[-12,10,-18],[16,0.6,4],stone);
for(const z of [-20,-16])part('Bridge parapet',[-12,10.8,z],[16,1,0.25],stone);
// A deliberately generous 3 m alley, away from the primary recovery streets.
house('Alley west',-53,-20,6);house('Alley east',-44,-20,6);
// Plaza is 64 x 18 m with unobstructed north/south access and side anchor towers.
part('Plaza paving',[0,0.018,-62],[64,0.025,18],'#c9bea5',false,false);
for(const z of [-54,-68]){
 for(const x of [-18,18])part('Plaza arcade pier',[x,8,z],[2,16,2],stone);
 part('Plaza arcade beam',[0,16,z],[38,0.8,1.5],stone);
}
for(const x of [-38,38])house('Plaza tower '+x,x,-61,24,8);
house('Chapel',50,-43,17,12);house('Chapel bell tower',50,-57,31,6);
for(const x of [-58,58])for(const z of [4,24,44])house('Outer house '+x+' '+z,x,z,7+(z%3),8);
for(const side of [-1,1]){
 part('Boundary east west '+side,[side*79,20,0],[2,40,160],stone);
 part('Boundary north south '+side,[0,20,side*79],[160,40,2],stone);
 for(let n=-72;n<=72;n+=8){
  part('Wall merlon',[side*79,41,n],[3,2,3],stone);
  part('Wall merlon',[n,41,side*79],[3,2,3],stone);
 }
}
// Gate remains physically closed and never signals mission success in this phase.
part('Extraction gate',[0,4,-77.8],[8,8,0.3],wood,true,false);
for(const x of [-6,6])house('Gate tower '+x,x,-74,28,4,6);
// Courtyard supply dressing stays outside the 1.5 m refill radius.
for(const x of [-4,4]){
 part('Supply crate',[x,0.6,6],[1.2,1.2,1.2],wood,true,false);
 part('Supply banner',[x,3.5,7],[1.2,2,0.12],'#4b996c',false,false);
}
// Distant, non-colliding skyline. No external assets or image textures.
for(let i=0;i<14;i++)part('Mountain '+i,[-130+i*20,8,-125],[23,30+(i%4)*10,25],'#89998f',false,false,(i%2?1:-1)*0.6);
export const cityVolumes={
 supply:{x:0,z:6,radius:1.5},
 plaza:{minX:-32,maxX:32,minZ:-71,maxZ:-53},
 extraction:{minX:-4,maxX:4,minZ:-78,maxZ:-72},
};
export function cityLocation(p:{x:number;y:number;z:number}){
 const v=cityVolumes.extraction;
 if(p.x>=v.minX&&p.x<=v.maxX&&p.z>=v.minZ&&p.z<=v.maxZ&&p.y<8)return 'Extraction gate · inactive until a future objective';
 if(p.z<-53&&Math.abs(p.x)<32)return 'Bell plaza · ground escape open';
 if(p.z>8)return 'Safe courtyard · green pad refills gas';
 const r=cityRoutes.find(r=>Math.abs(p.x-r.x)<5);
 return r ? r.name+' · '+r.height+' m anchors · north to plaza' : 'City district · return south to supply';
}
