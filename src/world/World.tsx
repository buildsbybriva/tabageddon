import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Group, Mesh, Vector3 } from 'three';
import type { EventCard, Phase } from '../game';

export type RoomObject = 'computer'|'phone'|'books'|'coffee'|'clock'|'notes';
type WorldProps = { phase:Phase; focus:number; pressure:number; chaos:number; flow:boolean; events:EventCard[]; onInteract:(object:RoomObject)=>void; onNearby:(object:RoomObject|null)=>void };
const points:{id:RoomObject;label:string;at:[number,number,number]}[]=[
 {id:'computer',label:'WORK AT COMPUTER',at:[0,1.1,-2.05]},
 {id:'phone',label:'CHECK PHONE',at:[1.08,.88,-1.8]},
 {id:'books',label:'STUDY THE BOOKS',at:[-3.15,.65,-1.9]},
 {id:'coffee',label:'TAKE A COFFEE BREAK',at:[.88,.83,-1.88]},
 {id:'clock',label:'CHECK THE CLOCK',at:[-3.05,2.05,-4.42]},
 {id:'notes',label:'READ STICKY NOTES',at:[1.55,1.65,-4.42]},
];
export const roomLabel=(id:RoomObject)=>points.find(p=>p.id===id)?.label??'';

export default function World(props:WorldProps){
 const {phase}=props;
 return <Canvas className="world-canvas" shadows dpr={[1,1.45]} camera={{position:[0,3.1,5.8],fov:52,near:.1,far:70}} gl={{antialias:true,powerPreference:'high-performance'}}>
  <color attach="background" args={['#111321']}/><fog attach="fog" args={['#111321',13,28]}/>
  <ambientLight intensity={phase==='mirror'?.38:.7} color="#b9b6d4"/><hemisphereLight intensity={.55} color="#b9dfff" groundColor="#2b1725"/>
  <directionalLight castShadow position={[-3,7,4]} intensity={1.4} color="#c6baff" shadow-mapSize={[1024,1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8}/>
  <pointLight position={[.9,1.6,-2]} intensity={props.pressure>70?5:2.5} distance={5} color={props.pressure>70?'#ff6c49':'#ffbd70'}/>
  <Bedroom {...props}/>
  <PlayerController phase={phase} onInteract={props.onInteract} onNearby={props.onNearby}/>
  {phase==='boss'&&<Overthinker chaos={props.chaos}/>}
  {phase==='start'&&<Stars radius={28} depth={12} count={110} factor={1.4} saturation={.2} fade speed={.2}/>}
 </Canvas>
}

function Bedroom({phase,focus,pressure,chaos,flow,events}:WorldProps){
 const lamp=useRef<Mesh>(null);const monitor=useRef<Mesh>(null);const clutter=Math.min(12,Math.floor(chaos*1.35));
 useFrame(({clock})=>{const t=clock.elapsedTime;if(lamp.current){const flicker=pressure>72&&Math.sin(t*17)> .94?.35:1;(lamp.current.material as any).emissiveIntensity=(flow?.8:pressure>75?.55:1.15)*flicker}if(monitor.current&&(focus<32||pressure>85)){monitor.current.position.x=Math.sin(t*29)*.012}});
 const papers=useMemo(()=>Array.from({length:clutter},(_,i)=>({x:(((i*37)%91)/10)-4.5,z:(((i*23+7)%67)/10)-2.8,r:(i*5)%7})),[clutter]);
 const cardCount=Math.min(events.length,5);
 return <group>
  {/* a compact, walkable room shell */}
  <mesh receiveShadow rotation={[-Math.PI/2,0,0]} position={[0,-.04,0]}><planeGeometry args={[10,10]}/><meshStandardMaterial color="#1d2230" roughness={.9}/></mesh>
  <gridHelper args={[10,20,'#343346','#292b3b']} position={[0,.005,0]}/>
  <mesh position={[0,1.8,-4.95]} receiveShadow><boxGeometry args={[10,3.7,.22]}/><meshStandardMaterial color="#343244" roughness={.95}/></mesh>
  <mesh position={[-4.95,1.8,0]} receiveShadow><boxGeometry args={[.22,3.7,10]}/><meshStandardMaterial color="#282e3b" roughness={.95}/></mesh>
  <mesh position={[4.95,1.8,0]} receiveShadow><boxGeometry args={[.22,3.7,10]}/><meshStandardMaterial color="#292b3b" roughness={.95}/></mesh>
  <mesh position={[0,3.68,0]}><boxGeometry args={[10,.18,10]}/><meshStandardMaterial color="#171a27"/></mesh>
  <Rug/>
  <Desk focus={focus} monitor={monitor}/>
  <Chair/>
  <Bed/>
  <Window/>
  <BookShelf/>
  <WallClock pressure={pressure}/>
  <StickyNotes/>
  <FloorLamp/>
  <RoomProps/>
  {papers.map((p,i)=><mesh key={i} position={[p.x,.02,p.z]} rotation={[-Math.PI/2,.02,p.r]} receiveShadow><boxGeometry args={[.34,.46,.012]}/><meshStandardMaterial color={i%3===0?'#e8ac6e':'#d9d9d2'} roughness={1}/></mesh>)}
  {Array.from({length:cardCount},(_,i)=><NotificationShard key={`notify-${i}`} index={i} truth={events[i]?.truth??'neutral'}/>) }
  {phase==='mirror'&&<mesh position={[0,2,0]}><sphereGeometry args={[6,12,8]}/><meshBasicMaterial color="#10111c" transparent opacity={.42} depthWrite={false}/></mesh>}
 </group>
}
function Rug(){return <mesh position={[0,.012,.7]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[3.8,3.1]}/><meshStandardMaterial color="#453042" roughness={1}/></mesh>}
function Desk({focus,monitor}:{focus:number;monitor:React.RefObject<Mesh|null>}){return <group>
 <mesh castShadow receiveShadow position={[0,.78,-2.35]}><boxGeometry args={[2.75,.16,1.18]}/><meshStandardMaterial color="#72503f" roughness={.8}/></mesh>
 {[-1.18,1.18].flatMap(x=>[-2.78,-1.9].map(z=><mesh key={`${x}${z}`} castShadow position={[x,.38,z]}><boxGeometry args={[.13,.78,.13]}/><meshStandardMaterial color="#48352f"/></mesh>))}
 <mesh castShadow position={[0,.92,-2.58]}><boxGeometry args={[.15,.27,.18]}/><meshStandardMaterial color="#292c39"/></mesh>
 <mesh ref={monitor} castShadow position={[0,1.28,-2.61]}><boxGeometry args={[1.36,.82,.12]}/><meshStandardMaterial color="#10131d" metalness={.35} roughness={.3}/></mesh>
 <mesh position={[0,1.29,-2.54]}><planeGeometry args={[1.2,.66]}/><meshStandardMaterial color={focus<30?'#ff3f51':'#201b36'} emissive={focus<30?'#d42a4e':'#482770'} emissiveIntensity={focus<30?.9:.58}/></mesh>
 {[-.24,-.12,0,.12,.24].map((y,i)=><mesh key={i} position={[-.18+(i%2)*.05,1.28+y,-2.525]}><planeGeometry args={[.56-(i%3)*.09,.015]}/><meshBasicMaterial color={i%2?'#ff9b67':'#75b9cc'} transparent opacity={.83}/></mesh>)}
 <mesh castShadow position={[0,.85,-2.53]}><boxGeometry args={[.12,.1,.1]}/><meshStandardMaterial color="#555365"/></mesh>
 <Keyboard/>
 <mesh castShadow position={[1,.91,-2.08]}><cylinderGeometry args={[.16,.13,.23,12]}/><meshStandardMaterial color="#dfb978" roughness={.45}/></mesh>
 <mesh position={[1,.96,-2.08]}><cylinderGeometry args={[.16,.16,.02,12]}/><meshStandardMaterial color="#3d2520"/></mesh>
 <mesh castShadow position={[.94,.83,-1.98]}><boxGeometry args={[.27,.018,.02]}/><meshStandardMaterial color="#f1d6ad"/></mesh>
 <DeskLamp/>
 </group>}
function Keyboard(){return <group position={[0,.89,-1.94]}>{Array.from({length:30},(_,i)=><mesh key={i} position={[(i%10)*.075-.34,.015,Math.floor(i/10)*.07-.07]} castShadow><boxGeometry args={[.055,.025,.045]}/><meshStandardMaterial color={i%8===0?'#a879ff':'#252b39'}/></mesh>)}</group>}
function DeskLamp(){const shade=useRef<Mesh>(null);useFrame(({clock})=>{if(shade.current)(shade.current.material as any).emissiveIntensity=1+Math.sin(clock.elapsedTime*2)*.06});return <group position={[-1.04,.88,-2.06]}><mesh castShadow position={[0,.05,0]}><cylinderGeometry args={[.25,.25,.035,20]}/><meshStandardMaterial color="#333445"/></mesh><mesh position={[0,.31,0]}><cylinderGeometry args={[.035,.04,.55,8]}/><meshStandardMaterial color="#56576a"/></mesh><mesh ref={shade} position={[0,.59,0]}><coneGeometry args={[.27,.29,16,1,true]}/><meshStandardMaterial color="#d38f5b" emissive="#ff9c5b" emissiveIntensity={.85} side={2}/></mesh><pointLight position={[0,.48,.08]} intensity={2.4} distance={4} color="#ffad70"/></group>}
function Chair(){return <group position={[0,0,-.93]}><mesh castShadow position={[0,.54,0]}><boxGeometry args={[.78,.13,.72]}/><meshStandardMaterial color="#323547"/></mesh><mesh castShadow position={[0,1.05,-.28]}><boxGeometry args={[.76,.92,.13]}/><meshStandardMaterial color="#343849"/></mesh><mesh position={[0,.28,0]}><cylinderGeometry args={[.06,.12,.48,8]}/><meshStandardMaterial color="#46495b"/></mesh>{[-1,1].map(x=><mesh key={x} rotation={[0,0,x*.75]} position={[x*.28,.09,0]}><boxGeometry args={[.08,.48,.08]}/><meshStandardMaterial color="#55566a"/></mesh>)}</group>}
function Bed(){return <group position={[3.35,0,-3.45]}><mesh castShadow receiveShadow position={[0,.48,0]}><boxGeometry args={[2.6,.45,2.45]}/><meshStandardMaterial color="#504255"/></mesh><mesh castShadow position={[0,.73,.04]}><boxGeometry args={[2.58,.12,2.35]}/><meshStandardMaterial color="#8c7184" roughness={1}/></mesh><mesh castShadow position={[0,.84,-.86]}><boxGeometry args={[2.28,.16,.65]}/><meshStandardMaterial color="#dad2cf" roughness={1}/></mesh><mesh castShadow position={[-.66,.91,-.93]} rotation={[0,0,-.08]}><boxGeometry args={[.7,.15,.48]}/><meshStandardMaterial color="#f1ece8"/></mesh><mesh castShadow position={[.53,.92,-.96]} rotation={[0,0,.06]}><boxGeometry args={[.7,.15,.48]}/><meshStandardMaterial color="#d6d1dc"/></mesh><mesh castShadow position={[0,.96,.17]} rotation={[0,0,-.03]}><boxGeometry args={[2.45,.1,1.25]}/><meshStandardMaterial color="#715b82" roughness={1}/></mesh></group>}
function Window(){return <group position={[-4.81,2.03,-2.75]} rotation={[0,Math.PI/2,0]}><mesh><boxGeometry args={[2.5,1.6,.12]}/><meshStandardMaterial color="#493c48"/></mesh><mesh position={[0,0,.075]}><boxGeometry args={[2.32,1.42,.025]}/><meshStandardMaterial color="#2b4158" emissive="#2f6283" emissiveIntensity={.65} metalness={.35} roughness={.3}/></mesh><mesh position={[0,0,.1]}><boxGeometry args={[.055,1.46,.03]}/><meshStandardMaterial color="#725c56"/></mesh><mesh position={[0,0,.11]}><boxGeometry args={[2.35,.05,.03]}/><meshStandardMaterial color="#725c56"/></mesh>{Array.from({length:8},(_,i)=><mesh key={i} position={[-.86+i*.25,.92-(i%3)*.22,.12]}><boxGeometry args={[.018,.3,.01]}/><meshBasicMaterial color="#76c1ee" transparent opacity={.65}/></mesh>)}</group>}
function BookShelf(){return <group position={[-4.45,1.35,-2.85]}><mesh castShadow position={[0,0,0]}><boxGeometry args={[.82,2.4,.35]}/><meshStandardMaterial color="#64463c"/></mesh>{[-.76,0,.76].map(y=><mesh key={y} castShadow position={[.1,y,0]}><boxGeometry args={[.94,.09,.5]}/><meshStandardMaterial color="#977052"/></mesh>)}{Array.from({length:11},(_,i)=><mesh key={i} castShadow position={[(i%4)*.18-.22,Math.floor(i/4)*.75-.78,.02]} rotation={[0,0,(i%3-1)*.08]}><boxGeometry args={[.13,.58,.28]}/><meshStandardMaterial color={['#697f92','#a86750','#897496','#c18c53'][i%4]}/></mesh>)}</group>}
function WallClock({pressure}:{pressure:number}){const hand=useRef<Mesh>(null);useFrame(({clock})=>{if(hand.current)hand.current.rotation.z=clock.elapsedTime*(pressure>65?2.8:.55)});return <group position={[-3.05,2.25,-4.79]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.43,.43,.09,32]}/><meshStandardMaterial color="#d8c79f"/></mesh><mesh position={[0,0,.057]}><circleGeometry args={[.35,32]}/><meshStandardMaterial color="#242534"/></mesh>{Array.from({length:12},(_,i)=><mesh key={i} position={[Math.sin(i*Math.PI/6)*.27,Math.cos(i*Math.PI/6)*.27,.068]}><boxGeometry args={[.023,.052,.01]}/><meshBasicMaterial color="#e8d8ba"/></mesh>)}<mesh ref={hand} position={[0,0,.084]}><boxGeometry args={[.018,.25,.015]}/><meshBasicMaterial color={pressure>70?'#ff735f':'#ffbd70'}/></mesh><mesh position={[0,.09,.083]}><boxGeometry args={[.012,.17,.014]}/><meshBasicMaterial color="#d9d5e2"/></mesh></group>}
function StickyNotes(){return <group position={[1.55,1.73,-4.78]}>{['#e9bd65','#cf7690','#79b8bb'].map((color,i)=><group key={color} position={[(i%2)*.54,Math.floor(i/2)*-.5,0]} rotation={[0,0,(i-1)*-.06]}><mesh><boxGeometry args={[.47,.42,.025]}/><meshStandardMaterial color={color} roughness={.85}/></mesh>{[0,1,2].map(y=><mesh key={y} position={[0,.1-y*.08,.017]}><boxGeometry args={[.29,.018,.008]}/><meshBasicMaterial color="#4f3e3f" transparent opacity={.7}/></mesh>)}</group>)}</group>}
function FloorLamp(){return <group position={[4.15,0,-.8]}><mesh position={[0,.05,0]}><cylinderGeometry args={[.36,.36,.1,18]}/><meshStandardMaterial color="#36364a"/></mesh><mesh position={[0,1.1,0]}><cylinderGeometry args={[.04,.04,2.1,8]}/><meshStandardMaterial color="#8d6e63"/></mesh><mesh position={[0,2.18,0]}><coneGeometry args={[.46,.46,18,1,true]}/><meshStandardMaterial color="#c0895e" side={2}/></mesh><pointLight position={[0,1.95,0]} intensity={1.1} distance={5} color="#de9a6d"/></group>}
function RoomProps(){return <group><mesh castShadow position={[-2.45,.13,-1.72]} rotation={[0,0,.15]}><boxGeometry args={[.32,.26,.18]}/><meshStandardMaterial color="#a77645"/></mesh><mesh castShadow position={[-2.42,.29,-1.72]}><cylinderGeometry args={[.1,.1,.06,12]}/><meshStandardMaterial color="#492c25"/></mesh><mesh position={[.1,.05,-1.18]}><boxGeometry args={[.28,.1,.2]}/><meshStandardMaterial color="#b3a4bd"/></mesh><mesh position={[-.3,.06,-1.14]}><boxGeometry args={[.25,.1,.18]}/><meshStandardMaterial color="#768d9e"/></mesh></group>}
function NotificationShard({index,truth}:{index:number;truth:string}){const group=useRef<Group>(null);useFrame(({clock})=>{if(group.current){group.current.position.y=1.8+Math.sin(clock.elapsedTime*1.5+index)*.11;group.current.rotation.y=Math.sin(clock.elapsedTime+index)*.08}});const x=(index%3-1)*1.55,z=-.2+Math.floor(index/3)*.6;return <group ref={group} position={[x,1.8,z]}><mesh><boxGeometry args={[.86,.48,.055]}/><meshStandardMaterial color={truth==='false-urgent'?'#8f3f4d':'#22283a'} emissive={truth==='false-urgent'?'#922e45':'#383050'} emissiveIntensity={.28} metalness={.3}/></mesh><mesh position={[-.22,.1,.031]}><boxGeometry args={[.3,.026,.01]}/><meshBasicMaterial color={truth==='false-urgent'?'#ff7378':'#d1b2ff'}/></mesh><mesh position={[-.12,.01,.031]}><boxGeometry args={[.48,.018,.01]}/><meshBasicMaterial color="#9b9aaf"/></mesh></group>}

function PlayerController({phase,onInteract,onNearby}:{phase:Phase;onInteract:(id:RoomObject)=>void;onNearby:(id:RoomObject|null)=>void}){
 const player=useRef<Group>(null),legL=useRef<Mesh>(null),legR=useRef<Mesh>(null),armL=useRef<Mesh>(null),armR=useRef<Mesh>(null);const pos=useRef(new Vector3(0,0,-.93));const yaw=useRef(0);const pitch=useRef(.38);const nearby=useRef<RoomObject|null>(null);const keys=useRef(new Set<string>());const frame=useRef(0);const {camera,gl}=useThree();
 const obstacles=useMemo(()=>[{x:0,z:-2.35,rx:1.38,rz:.61},{x:3.35,z:-3.45,rx:1.35,rz:1.25},{x:-4.45,z:-2.85,rx:.5,rz:.4},{x:4.15,z:-.8,rx:.5,rz:.5}],[]);
 useEffect(()=>{const down=(e:KeyboardEvent)=>{keys.current.add(e.code);if(e.code==='Space'&&phase==='playing')e.preventDefault();if(e.code==='KeyE'&&phase==='playing'&&nearby.current)onInteract(nearby.current)};const up=(e:KeyboardEvent)=>keys.current.delete(e.code);const blur=()=>keys.current.clear();const canvas=gl.domElement;let dragging=false,lastX=0,lastY=0;const md=(e:MouseEvent)=>{if(e.button===0){dragging=true;lastX=e.clientX;lastY=e.clientY}};const mu=()=>dragging=false;const mm=(e:MouseEvent)=>{if(dragging){yaw.current-=(e.clientX-lastX)*.006;pitch.current=Math.max(.15,Math.min(.75,pitch.current+(e.clientY-lastY)*.002));lastX=e.clientX;lastY=e.clientY}};window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);canvas.addEventListener('mousedown',md);window.addEventListener('mouseup',mu);window.addEventListener('mousemove',mm);return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);canvas.removeEventListener('mousedown',md);window.removeEventListener('mouseup',mu);window.removeEventListener('mousemove',mm)}},[gl,onInteract,phase]);
 useFrame((_,dt)=>{if(!player.current)return;const active=phase==='playing';const k=keys.current;let dx=0,dz=0;if(active){if(k.has('KeyW')||k.has('ArrowUp')){dx-=Math.sin(yaw.current);dz-=Math.cos(yaw.current)}if(k.has('KeyS')||k.has('ArrowDown')){dx+=Math.sin(yaw.current);dz+=Math.cos(yaw.current)}if(k.has('KeyA')||k.has('ArrowLeft')){dx-=Math.cos(yaw.current);dz+=Math.sin(yaw.current)}if(k.has('KeyD')||k.has('ArrowRight')){dx+=Math.cos(yaw.current);dz-=Math.sin(yaw.current)}}const moving=Math.abs(dx)+Math.abs(dz)>.01;const speed=(k.has('ShiftLeft')?4.5:2.55)*Math.min(dt,.04);if(moving){const len=Math.hypot(dx,dz);dx=dx/len*speed;dz=dz/len*speed;const nx=pos.current.x+dx,nz=pos.current.z+dz;let blocked=false;for(const o of obstacles)if(Math.abs(nx-o.x)<o.rx&&Math.abs(pos.current.z-o.z)<o.rz)blocked=true;if(!blocked)pos.current.x=nx;blocked=false;for(const o of obstacles)if(Math.abs(pos.current.x-o.x)<o.rx&&Math.abs(nz-o.z)<o.rz)blocked=true;if(!blocked)pos.current.z=nz;pos.current.x=Math.max(-4.25,Math.min(4.25,pos.current.x));pos.current.z=Math.max(-4.25,Math.min(4.25,pos.current.z));player.current.rotation.y=Math.atan2(-dx,-dz)}
  frame.current++;const isNear=points.map(p=>({p,d:Math.hypot(pos.current.x-p.at[0],pos.current.z-p.at[2])})).filter(q=>q.d<1.65).sort((a,b)=>a.d-b.d)[0]?.p.id??null;if(isNear!==nearby.current){nearby.current=isNear;onNearby(isNear)}
  const isSitting=pos.current.distanceTo(new Vector3(0,0,-.93))<.65;player.current.position.set(pos.current.x,0,pos.current.z);const walk=moving?Math.sin(performance.now()*.012)*.48:0;const sit=isSitting?1:0;if(legL.current)legL.current.rotation.x=walk*(1-sit)+sit*-.9;if(legR.current)legR.current.rotation.x=-walk*(1-sit)+sit*-.9;if(armL.current)armL.current.rotation.x=active&&isNear==='computer'?-.9+Math.sin(performance.now()*.012)*.1:walk*.25;if(armR.current)armR.current.rotation.x=active&&isNear==='computer'?-.85-Math.sin(performance.now()*.012)*.1:-walk*.25;
  if(phase==='start'){const t=performance.now()*.0001;const target=new Vector3(Math.sin(t)*5.1,3.15,5.8+Math.cos(t)*.7);camera.position.lerp(target,1-Math.exp(-dt*1.15));camera.lookAt(0,1.05,-2.2)}else{const target=new Vector3(pos.current.x+Math.sin(yaw.current)*5.7,2.25+pitch.current*1.3,pos.current.z+Math.cos(yaw.current)*5.7);camera.position.lerp(target,1-Math.exp(-dt*4.2));camera.lookAt(pos.current.x,1.2,pos.current.z-.15)}
 });
 return <group ref={player} position={[0,0,-.93]}><Character legL={legL} legR={legR} armL={armL} armR={armR}/></group>
}
function Character({legL,legR,armL,armR}:{legL:React.RefObject<Mesh|null>;legR:React.RefObject<Mesh|null>;armL:React.RefObject<Mesh|null>;armR:React.RefObject<Mesh|null>}){return <group>
 <mesh castShadow position={[0,1.48,0]}><capsuleGeometry args={[.31,.52,4,8]}/><meshStandardMaterial color="#8473a0" roughness={.85}/></mesh>
 <mesh castShadow position={[0,2.08,0]}><sphereGeometry args={[.29,16,12]}/><meshStandardMaterial color="#d8a785" roughness={.9}/></mesh>
 <mesh castShadow position={[0,2.32,-.025]}><sphereGeometry args={[.295,12,8,0,Math.PI*2,0,Math.PI*.56]}/><meshStandardMaterial color="#252232" roughness={.9}/></mesh>
 <mesh castShadow position={[0,1.84,.05]}><boxGeometry args={[.35,.13,.28]}/><meshStandardMaterial color="#3d354d"/></mesh>
 <mesh ref={armL} castShadow position={[-.38,1.54,0]}><capsuleGeometry args={[.105,.48,4,8]}/><meshStandardMaterial color="#d8a785"/></mesh><mesh ref={armR} castShadow position={[.38,1.54,0]}><capsuleGeometry args={[.105,.48,4,8]}/><meshStandardMaterial color="#d8a785"/></mesh>
 <mesh ref={legL} castShadow position={[-.17,.75,0]}><capsuleGeometry args={[.13,.52,4,8]}/><meshStandardMaterial color="#33364a"/></mesh><mesh ref={legR} castShadow position={[.17,.75,0]}><capsuleGeometry args={[.13,.52,4,8]}/><meshStandardMaterial color="#33364a"/></mesh>
 <mesh castShadow position={[-.17,.22,.08]}><boxGeometry args={[.25,.12,.42]}/><meshStandardMaterial color="#1b1e2c"/></mesh><mesh castShadow position={[.17,.22,.08]}><boxGeometry args={[.25,.12,.42]}/><meshStandardMaterial color="#1b1e2c"/></mesh>
 </group>}
function Overthinker({chaos}:{chaos:number}){const boss=useRef<Group>(null);useFrame(({clock})=>{if(boss.current){boss.current.position.y=1.1+Math.sin(clock.elapsedTime*1.8)*.12;boss.current.rotation.y=Math.sin(clock.elapsedTime*.65)*.16;boss.current.scale.setScalar(1+Math.sin(clock.elapsedTime*2.2)*.025)}});return <group ref={boss} position={[0,1.1,-.35]}><pointLight position={[0,1,0]} color="#c055ff" intensity={4+chaos*.3} distance={8}/><mesh castShadow><sphereGeometry args={[.76,16,12]}/><meshStandardMaterial color="#6a378f" emissive="#7329a9" emissiveIntensity={.7} roughness={.55}/></mesh>{Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2;return <mesh key={i} castShadow position={[Math.cos(a)*.62,Math.sin(a)*.55,0]} scale={[.48,.52,.47]}><sphereGeometry args={[.48,12,9]}/><meshStandardMaterial color={i%2?'#8e4aa8':'#562c7b'} emissive="#7e258e" emissiveIntensity={.35}/></mesh>})}{Array.from({length:chaos+3},(_,i)=><mesh key={`fragment-${i}`} position={[Math.sin(i*2.4)*1.2,Math.cos(i*1.7)*.7,Math.cos(i*2.1)*.7]} rotation={[i,.4,i*.8]}><boxGeometry args={[.13,.13,.13]}/><meshStandardMaterial color={i%2?'#ff7960':'#74d8dc'} emissive={i%2?'#9c2844':'#1f6071'} emissiveIntensity={1.3}/></mesh>)}</group>}
