'use client';
import dynamic from 'next/dynamic';
import { Box, Image as ImageIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const Scene = dynamic(()=>import('./implant-scene'),{ssr:false});
export function Implant({children}:{children:React.ReactNode}) {
 const target=useRef<HTMLElement>(null);
 const [visible,setVisible]=useState(false);
 const [allowed,setAllowed]=useState(false);
 const [enabled,setEnabled]=useState(false);
 const [ready,setReady]=useState(false);
 const [separate,setSeparate]=useState(true);
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection;
  function sync() {
   const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory;
   setAllowed(!motion.matches&&!connection?.saveData&&(!memory||memory>=4));
  }
  sync();
  motion.addEventListener('change',sync);
  connection?.addEventListener('change',sync);
  let intersect=false;
  const update=()=>setVisible(intersect&&!document.hidden);
  const observer=new IntersectionObserver(([entry])=>{intersect=entry.isIntersecting;update();},{threshold:.05});
  if(target.current)observer.observe(target.current);
  document.addEventListener('visibilitychange',update);
  return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);motion.removeEventListener('change',sync);connection?.removeEventListener('change',sync);};
 },[]);
 function toggle(){
  if(enabled){setEnabled(false);setReady(false);return;}
  const gl=document.createElement('canvas').getContext('webgl2');
  if(!gl){setAllowed(false);return;}
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  setEnabled(true);
 }
 return <figure className="hero-visual" ref={target}>
  <div className="hero-art">
   <div className="hero-image" style={allowed&&enabled&&ready?{visibility:'hidden'}:undefined}>
    {children}
   </div>
   {allowed&&enabled&&<div className="three-stage" aria-hidden><Scene active={visible} separate={separate} onReady={setReady} onFail={()=>{setReady(false);setEnabled(false);setAllowed(false);}}/></div>}
  </div>
  <figcaption className="hero-caption">
   {allowed&&enabled&&ready&&<button type="button" className="three-toggle" onClick={()=>setSeparate(v=>!v)} aria-pressed={separate}>{separate?'Собрать модель':'Разнести детали'}</button>}
   {allowed&&<button type="button" className="three-toggle" aria-pressed={enabled} onClick={toggle}>{enabled?<ImageIcon size={15}/>:<Box size={15}/>} {enabled?'Показать постер':'Смотреть в 3D'}</button>}
   <span>{allowed&&enabled&&ready?'Коронка · Абатмент · Имплантат':'Визуальная концепция'}</span>
  </figcaption>
 </figure>;
}