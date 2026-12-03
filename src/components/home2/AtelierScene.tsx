"use client";

import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { motion, useTransform, type MotionValue } from "motion/react";
import * as THREE from "three";
import Image from "next/image";
import { acetateMaterial, createAtelierGeometry, joint, lensX } from "./atelierGeometry";
import { currentPart, smooth } from "./journey";

export type AtelierSceneProps = {
  progress: MotionValue<number>;
  reducedMotion: boolean;
  onReady: () => void;
  onFallback: () => void;
  onAnchor: (x: number, y: number) => void;
};

function Model({progress, reducedMotion, onReady, onAnchor}: AtelierSceneProps) {
  const geo = useMemo(createAtelierGeometry, []);
  const root = useRef<THREE.Group>(null);
  const lenses = useRef<THREE.Group>(null);
  const hardware = useRef<THREE.Group>(null);
  const arms = useRef<THREE.Group>(null);
  const pads = useRef<THREE.Group>(null);
  const guides = useRef<THREE.Group>(null);
  const metrics = useThree();
  const { invalidate } = metrics;
  const mat = useMemo(() => ({
    shell: acetateMaterial(),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#426454",
      vertexColors: true,
      roughness: 0.13,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      metalness: 0.14,
      ior: 1.52,
      specularColor: "#b5e1cd",
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
      envMapIntensity: 1.5,
    }),
    titanium: new THREE.MeshStandardMaterial({color:"#c4bab0",roughness:.25,metalness:.96}),
    gold: new THREE.MeshStandardMaterial({color:"#dfbb7e",roughness:.23,metalness:.9}),
    slot: new THREE.MeshStandardMaterial({color:"#332b25",roughness:.52}),
    silicone: new THREE.MeshPhysicalMaterial({color:"#d7d5bf",transparent:true,opacity:.72,
      clearcoat:1,roughness:.24,depthWrite:false}),
    guide: new THREE.LineDashedMaterial({color:"#b8cbbf",transparent:true,opacity:.36,
      dashSize:.035,gapSize:.045,depthWrite:false}),
  }), []);
  const lines = useMemo(() => {
    const result: THREE.Line[] = [];
    for (const sign of [-1,1]) {
      const segment=(a:number[], b:number[])=>{
        const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
        result.push(new THREE.Line(geometry,mat.guide).computeLineDistances());
      };
      segment([sign*lensX,0,0],[sign*lensX,0,1.28]);
      segment([sign*joint.x,joint.y,joint.z],[sign*(joint.x+.42),joint.y,joint.z-1.05]);
    }
    return result;
  },[mat]);
  useEffect(()=>()=>{Object.values(geo).forEach(g=>g.dispose());Object.values(mat).forEach(m=>m.dispose());lines.forEach(l=>l.geometry.dispose());},[geo,mat,lines]);
  const ready = useRef(false);
  const anchor = useMemo(()=>new THREE.Vector3(),[]);
  useEffect(()=>progress.on("change",invalidate),[progress,invalidate]);
  useFrame(()=>{
    if(!root.current || !lenses.current || !hardware.current || !arms.current || !pads.current || !guides.current) return;
    const p=progress.get(), active=currentPart(p);

    const lift=smooth((p-.04)/.19);
    const exploded=reducedMotion ? Number(active>=0) : smooth((p-.19)/.11)*(1-smooth((p-.79)/.13));
    const blend=THREE.MathUtils.lerp;
    const yaw=blend(-.43,-.69,lift), pitch=blend(.25,.45,lift), roll=blend(-.09,-.14,lift);
    const {viewport,size,camera}=metrics;
    const scale=Math.min(viewport.width*blend(.62,.76,exploded)/blend(3.8,5.7,exploded),
      viewport.height*.79/blend(1.9,3.0,exploded));
    root.current.position.set(-scale*blend(.57,1.17,exploded),-scale*blend(.22,.42,exploded),0);
    root.current.scale.setScalar(scale);
    root.current.rotation.set(pitch,yaw,roll,"ZXY");
    lenses.current.position.z=1.28*exploded;
    hardware.current.children.forEach((g,i)=>g.position.set((i?1:-1)*(joint.x+.2*exploded),joint.y,joint.z-.49*exploded));
    arms.current.children.forEach((g,i)=>g.position.set((i?1:-1)*(joint.x+.42*exploded),joint.y,joint.z-.10-1.05*exploded));
    pads.current.position.set(0,-1.03*exploded,-.35*exploded);
    guides.current.visible=exploded>.015;
    guides.current.scale.z=Math.max(.001,exploded);
    mat.guide.opacity=.32*smooth((exploded-.62)/.38);
    if(active>=0){
      const target=[root.current,lenses.current,hardware.current.children[0],arms.current.children[0],pads.current][active];
      if(active===0) anchor.set(-1.17,.40,-.13);
      if(active===1) anchor.set(-lensX,0,.05);
      if(active===2) anchor.set(0,.03,0);
      if(active===3) anchor.set(0,0,-.55);
      if(active===4) anchor.set(-.19,-.14,-.21);
      target.localToWorld(anchor).project(camera);
      onAnchor((anchor.x*.5+.5)*size.width,(-anchor.y*.5+.5)*size.height);
    }
    if(!ready.current){ready.current=true;requestAnimationFrame(onReady);}
  });
  const signs=[-1,1];
  return <group ref={root}>
    <mesh geometry={geo.frame} material={mat.shell}/>
    {signs.map(s=><group key={s} position={[s*1.437,.253,-.111]} rotation={[0,s*.25,0]}>
      {[-.031,.031].map(dx=><mesh key={dx} position={[dx,0,0]} scale={[1.25,.70,.46]} material={mat.gold}>
        <sphereGeometry args={[.026,20,12]}/>
      </mesh>)}
    </group>)}
    <group ref={lenses}>{signs.map(s=><mesh key={s} geometry={geo.lens} material={mat.glass} position={[s*lensX,0,0]} scale={[s,1,1]}/>)}</group>
    <group ref={hardware}>{signs.map(s=><group key={s} scale={[s,1,1]}>
      {[-1,0,1].map(row=><mesh key={row} position={[0,row*.058,0]} material={mat.titanium}><cylinderGeometry args={[.045,.045,.054,32]}/></mesh>)}
      <mesh position={[0,.096,0]} material={mat.gold}><cylinderGeometry args={[.04,.038,.018,24]}/></mesh>
      <mesh position={[0,.106,0]} rotation-y={.45} material={mat.slot}><boxGeometry args={[.053,.002,.009]}/></mesh>
      {[-1,1].map(d=><mesh key={d} position={[0,0,d*.071]} material={mat.titanium}><boxGeometry args={[.038,.078,.091]}/></mesh>)}
    </group>)}</group>
    <group ref={arms}>{signs.map(s=><group key={s} scale={[s,1,1]}>
      <mesh geometry={geo.temple} rotation-y={Math.PI/2} material={mat.shell}/>
      <mesh position={[.060,.007,-.33]} scale={[.25,.68,3.7]} material={mat.gold}><sphereGeometry args={[.045,32,12]}/></mesh>
    </group>)}</group>
    <group ref={pads}>{signs.map(s=><group key={s} scale={[s,1,1]}>
      <mesh geometry={geo.padWire} material={mat.titanium}/>
      <mesh position={[.196,-.137,-.212]} rotation={[.32,.28,-.24]} scale={[.044,.119,.074]} material={mat.silicone}><sphereGeometry args={[1,32,24]}/></mesh>
    </group>)}</group>
    <group ref={guides}>{lines.map(l=><primitive key={l.uuid} object={l}/>)}</group>
  </group>;
}

function Lighting(){return <>
  <hemisphereLight args={["#fdf4e3","#667d72",0.94]}/>
  <directionalLight position={[-3,5,5]} intensity={3.1} color="#ffedda"/>
  <directionalLight position={[3,3,-4]} intensity={3.5} color="#a0ebd3"/>
  <Environment frames={1} resolution={256}>
    <color attach="background" args={["#293531"]}/>
    <Lightformer intensity={4.8} color="#fff2d9" position={[-3,4,4]} target={[0,0,0]} scale={[7,1.4,1]}/>
    <Lightformer intensity={2.8} color="#d8ede3" position={[4,2,3]} target={[0,0,0]} scale={[1.1,5,1]}/>
    <Lightformer intensity={4.1} color="#a7e8cc" position={[1,4,-4]} target={[0,0,0]} scale={[7,1.2,1]}/>
    <Lightformer intensity={1.4} color="#ffe2bd" position={[0,-3,3]} target={[0,0,0]} scale={[4,.7,1]}/>
  </Environment>
</>;}
function Fallback({progress,onReady,onFallback}:AtelierSceneProps){
  const exploded=useTransform(progress,[.19,.30,.78,.92],[0,1,1,0]);
  const assembled=useTransform(exploded,value=>1-value);
  useEffect(()=>{onReady();onFallback();},[onReady,onFallback]);
  return <div data-atelier-fallback style={{position:"absolute",inset:0}}>
    {["assembled","exploded"].map((pose,i)=><motion.div key={pose} style={{
      position:"absolute",inset:i?"8% 7%":"16% 17%",opacity:i?exploded:assembled,
    }}><Image fill sizes="45vw" src={`/images/home-2/atelier-${pose}.webp`} alt="" style={{objectFit:"contain"}}/></motion.div>)}
  </div>;
}

class Boundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false}; static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export default function AtelierScene(props:AtelierSceneProps){
  const fallback=<Fallback {...props}/>;
  return <Boundary fallback={fallback}><Canvas frameloop="demand" orthographic dpr={[1,2]} camera={{position:[0,0,14],zoom:100,near:.01,far:150}} gl={{alpha:true,antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} style={{pointerEvents:"none"}} onCreated={({gl})=>{gl.setClearColor(0x182420,0);}}>
    <Lighting/><Model {...props}/>
  </Canvas></Boundary>;
}
