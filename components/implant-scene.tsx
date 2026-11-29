'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Component, useEffect, useRef, useState } from 'react';
import { MathUtils, Vector2, Vector3, Curve, SphereGeometry, TubeGeometry, Group } from 'three';

class Helix extends Curve<Vector3> {
 constructor(){super();}
 getPoint(t:number,target=new Vector3()) {
  const angle=t*Math.PI*2*11;
  const radius=.29+.15*Math.pow(t,.7);
  return target.set(radius*Math.cos(angle),-1.04+1.72*t,radius*Math.sin(angle));
 }
}
const screwProfile=[[0,-1.1],[.20,-1.1],[.29,-.98],[.35,-.25],[.42,.62],[.46,.71],[.46,.81],[.44,.87],[.31,.87],[.29,.79],[.29,.53],[0,.53]].map(([r,y])=>new Vector2(r,y));
const abutProfile=[[0,-.49],[.24,-.49],[.27,-.29],[.36,-.27],[.37,-.15],[.34,-.02],[.26,.13],[.23,.46],[.18,.48],[.13,.43],[.13,.22],[0,.22]].map(([r,y])=>new Vector2(r,y));

function modelGeometry(){
 const geometry=new SphereGeometry(1,56,36);
 const positions=geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  const theta=Math.atan2(z,x);
  const cusp=Math.pow(Math.cos(2*theta-.5),2);
  const width=.88+.13*y+.08*Math.cos(4*theta+.25);
  const top=Math.max(0,y);
  const vertical=y<0?-.65*Math.pow(-y,.72):.67*top+.19*cusp*Math.sin(Math.PI*top)-.19*Math.pow(top,8);
  positions.setXYZ(i,x*width,vertical,z*width*.85);
 }
 geometry.computeVertexNormals();
 return geometry;
}
function ImplantModel({separate,onReady,onFail}:{separate:boolean,onReady:(ready:boolean)=>void,onFail:()=>void}) {
 const assembly=useRef<Group>(null);
 const crown=useRef<Group>(null);
 const abutment=useRef<Group>(null);
 const {gl}=useThree();
 const callback=useRef(false);
 const [shell]=useState(modelGeometry);
 const [thread]=useState(()=>new TubeGeometry(new Helix(),300,.068,9,false));
 const elapsed=useRef({time:0,slow:0,frames:0});
 useEffect(()=>{
  const canvas=gl.domElement;
  const lost=(event:Event)=>{event.preventDefault();onFail();};
  canvas.addEventListener('webglcontextlost',lost);
  return ()=>canvas.removeEventListener('webglcontextlost',lost);
 },[gl,onFail]);
 useFrame(({pointer},delta)=>{
  if(!assembly.current||!crown.current||!abutment.current) return;
  if(!callback.current){callback.current=true;onReady(true);}
  const frame=elapsed.current;
  frame.time+=Math.min(delta,.05);
  if(delta>.085&&frame.time>2)frame.slow++;
  frame.frames++;
  if(frame.frames===100&&frame.slow>38)onFail();
  assembly.current.rotation.x=MathUtils.damp(assembly.current.rotation.x,.30+pointer.y*.10,4,delta);
  assembly.current.rotation.y=MathUtils.damp(assembly.current.rotation.y,Math.sin(frame.time*.6)*.29+pointer.x*.16,4,delta);
  assembly.current.rotation.z=-.39;
  assembly.current.position.y=Math.sin(frame.time*1.2)*.065;
  crown.current.position.y=MathUtils.damp(crown.current.position.y,separate?2.13:.89,4,delta);
  abutment.current.position.y=MathUtils.damp(abutment.current.position.y,separate?.72:.01,4,delta);
 });
 return <group ref={assembly} rotation={[.30,.1,-.39]} scale={.86}>
  <group position-y={-.7}>
   <mesh><latheGeometry args={[screwProfile,60]}/><meshStandardMaterial color="#bbc7d4" roughness={.32} metalness={.91}/></mesh>
   <mesh geometry={thread}><meshStandardMaterial color="#c0cad6" roughness={.29} metalness={.93}/></mesh>
  </group>
  <group ref={abutment} position-y={.72}><mesh><latheGeometry args={[abutProfile,60]}/><meshStandardMaterial color="#aebac9" roughness={.23} metalness={.94}/></mesh></group>
  <group ref={crown} position-y={2.13}><mesh geometry={shell}><meshPhysicalMaterial color="#fff1d9" roughness={.24} metalness={.02} clearcoat={.65} clearcoatRoughness={.24}/></mesh></group>
 </group>;
}
class SceneBoundary extends Component<{onFail:()=>void;children:React.ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onFail();}
 render(){return this.state.failed?null:this.props.children;}
}
export default function Scene({active,separate,onReady,onFail}:{active:boolean,separate:boolean,onReady:(ready:boolean)=>void,onFail:()=>void}) {
 return <SceneBoundary onFail={onFail}><Canvas dpr={[1,1.5]} frameloop={active?'always':'never'} camera={{position:[0,.24,8.2],fov:38}} gl={{antialias:true,alpha:true}}>
  <ambientLight intensity={.64}/>
  <directionalLight position={[4,8,5]} intensity={2.5} color="#e7f2ff"/>
  <Environment resolution={64}>
   <Lightformer intensity={3.1} position={[3,4,3]} scale={[4,5,1]} target={[0,0,0]}/>
   <Lightformer intensity={2} color="#d4e6fe" position={[-3,1,1]} scale={[1.7,5,1]} target={[0,0,0]}/>
   <Lightformer intensity={1.55} color="#c4d8ee" position={[0,2,-3]} scale={[5,4,1]} target={[0,0,0]}/>
  </Environment>
  <ImplantModel separate={separate} onReady={onReady} onFail={onFail}/>
 </Canvas></SceneBoundary>;
}