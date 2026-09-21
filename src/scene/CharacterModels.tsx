import {useMemo,useEffect,type RefObject} from 'react';import type {Group} from 'three';import {ModelBuilder} from './ModelGeometry';
const jacket='#946544',leather='#352e28',cloth='#d5cebb',skin='#c79a7c',steel='#7d898b';
export function scoutBody(equipped=false){const b=new ModelBuilder();
 b.profile([[.88,.21,.13],[1.02,.22,.14],[1.16,.21,.13],[1.36,.27,.155],[1.44,.23,.13]],jacket,12);
 b.box([0,1.21,.14],[.19,.39,.035],cloth);b.box([0,1.17,.165],[.012,.3,.008],'#777161');
 b.cylinder([0,1.49,0],[.071,.16,.069],skin);
 b.profile([[1.51,.063,.069],[1.56,.102,.086],[1.67,.108,.09],[1.74,.093,.081],[1.77,.055,.055]],skin,12);
 b.ellipsoid([0,1.755,-.01],[.118,.088,.1],'#292725');
 for(let i=0;i<9;i++){const x=(i-4)*.025;b.ellipsoid([x,1.724-Math.abs(x)*.1,.072],[.028,.069+(i%3)*.012,.035],'#292725',0);}
 for(const side of [-1,1]){b.ellipsoid([side*.108,1.64,0],[.02,.038,.025],skin);b.box([side*.044,1.655,.084],[.047,.013,.008],'#322e28');b.box([side*.043,1.64,.087],[.028,.012,.01],'#dbcfad');b.box([side*.043,1.64,.094],[.01,.012,.008],'#353a31');b.box([side*.064,1.36,.168],[.037,.17,.018],jacket,[0,0,side*.32]);b.box([side*.155,1.275,.15],[.09,.105,.025],'#79543c');b.box([side*.155,1.3,.17],[.095,.023,.012],jacket);
 if(equipped){b.profile([[1.13,.066,.075,side*.34,.015],[1.25,.087,.087,side*.3,0],[1.38,.105,.1,side*.265,0]],jacket,8);b.ellipsoid([side*.345,1.185,.065],[.07,.068,.11],jacket);b.ellipsoid([side*.36,1.25,.12],[.058,.075,.055],skin);}else{b.profile([[.99,.062,.071,side*.34,0],[1.12,.073,.077,side*.33,0],[1.25,.09,.089,side*.3,0],[1.38,.105,.1,side*.265,0]],jacket,8);b.cylinder([side*.345,.975,0],[.067,.04,.074],leather);b.ellipsoid([side*.35,.915,.015],[.065,.09,.055],skin);}
 b.box([side*.14,1.17,-.14],[.047,.42,.024],leather,[0,0,side*.18]);b.box([side*.1,.91,.15],[.27,.055,.027],leather,[0,0,side*.4]);
 b.box([side*.32,.81,-.015],[.17,.23,.54],'#596362');b.box([side*.32,.8,.275],[.145,.2,.035],steel);b.cylinder([side*.31,.96,-.05],[.074,.5,.074],steel,[Math.PI/2,0,0]);
 for(const z of [-.23,.13])b.box([side*.32,.86,z],[.19,.3,.035],leather);
 b.cylinder([side*.225,1.035,-.16],[.105,.048,.105],steel,[Math.PI/2,0,0]);b.cylinder([side*.225,1.035,-.192],[.076,.052,.076],'#313b3b',[Math.PI/2,0,0]);
 for(let i=0;i<3;i++)b.box([side*.405,.8,-.17+i*.14],[.018,.13,.075],'#929b97');}
 b.box([0,1,.012],[.47,.07,.3],leather);b.box([0,1,.17],[.085,.064,.021],steel);b.box([0,1,.184],[.051,.035,.008],leather);
 b.ellipsoid([0,1.619,.098],[.021,.027,.023],skin,0);b.box([0,1.581,.084],[.04,.006,.005],'#775448');
 // Original small chevron patch, not the reference franchise emblem.
 b.box([0,1.29,-.15],[.15,.17,.014],'#424f45');for(const side of [-1,1])b.box([side*.026,1.3,-.163],[.023,.09,.008],'#c4c3ab',[0,0,side*.45]);return b.finish();}
export function scoutLeg(){const b=new ModelBuilder();b.profile([[-.45,.078,.082],[-.35,.093,.1],[-.17,.105,.107],[0,.112,.12]],cloth,10);b.profile([[-.85,.082,.097],[-.72,.075,.081],[-.51,.094,.094],[-.39,.105,.11]],leather,10);b.box([0,-.84,.07],[.17,.105,.31],leather);for(const y of [-.12,-.25]){b.cylinder([0,y,0],[.109,.045,.119],leather);b.box([0,y,.12],[.058,.043,.017],steel);}b.box([0,-.28,.1],[.03,.29,.018],leather,[0,0,.25]);return b.finish();}
export function ScoutModel({left,right,equipped=false}:{left:RefObject<Group|null>;right:RefObject<Group|null>;equipped?:boolean}){const body=useMemo(()=>scoutBody(equipped),[equipped]),leg=useMemo(scoutLeg,[]);useEffect(()=>()=>{body.dispose();leg.dispose();},[body,leg]);return <group name="SK_Player_Character"><mesh geometry={body}><meshStandardMaterial vertexColors roughness={.85}/></mesh>{[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[side*.125,.9,0]}><mesh geometry={leg}><meshStandardMaterial vertexColors roughness={.9}/></mesh></group>)}{[-1,1].map(side=><group key={side}><group name={'Socket_Launcher_'+(side<0?'L':'R')} position={[side*.305,.95,0]}/><group name={'Socket_Blade_'+(side<0?'L':'R')} position={[side*.36,1.25,.12]}/><group name={'Socket_Exhaust_'+(side<0?'L':'R')} position={[side*.25,.95,-.2]}/></group>)}<group name="Socket_Camera" position={[0,1.5,0]}/></group>;}
