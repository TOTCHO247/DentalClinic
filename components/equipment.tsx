'use client';
import { useRef,useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Aperture, ScanLine, Microscope } from 'lucide-react';
import Link from 'next/link';
import { equipment } from '@/lib/content';
import type { ClinicPhoto } from '@/lib/cms';
const icons=[ScanLine,Microscope,Aperture];
const visuals=[
 {file:'ct',alt:'Предметная иллюстрация трёхмерного сканирования учебной модели челюсти'},
 {file:'technology',alt:'Предметная композиция с оптической линзой'},
 {file:'scanner',alt:'Визуальная концепция внутриротового сканера'}
];
export function Equipment({link=true,photos=[]}:{link?:boolean;photos?:(ClinicPhoto|undefined)[]}) {
 const [active,setActive]=useState(0);
 const buttons=useRef<(HTMLButtonElement|null)[]>([]);
 const item=equipment[active];
 const photo=photos[active];
 return <div className="tech-grid">
  <figure className="tech-photo"><Image src={photo?.src||'/visual/'+visuals[active].file+'.webp'} alt={photo?.alt||visuals[active].alt} fill unoptimized={Boolean(photo)} sizes="(max-width: 760px) 100vw, 52vw"/>{!photo&&<figcaption>Визуальная концепция</figcaption>}</figure>
  <div className="tech-content">
   <div className="tech-tabs" role="tablist" aria-label="Оборудование">{equipment.map((row,i)=>{const Icon=icons[i];return <button ref={el=>{buttons.current[i]=el;}} role="tab" type="button" key={row.name} id={'tech-tab-'+i} aria-controls="equipment-description" aria-selected={i===active} tabIndex={i===active?0:-1} onClick={()=>setActive(i)} onKeyDown={e=>{
    const next=e.key==='ArrowRight'?(i+1)%equipment.length:e.key==='ArrowLeft'?(i+equipment.length-1)%equipment.length:e.key==='Home'?0:e.key==='End'?equipment.length-1:-1;
    if(next<0)return;e.preventDefault();setActive(next);buttons.current[next]?.focus();
   }}><Icon size={17}/>{row.name}</button>;})}</div>
   <div id="equipment-description" role="tabpanel" tabIndex={0} aria-labelledby={'tech-tab-'+active}><p className="eyebrow">{item.detail}</p><h3>{item.title}</h3><p>{item.description}</p></div>
   {link&&<Link className="text-link" href="/technology">О технологиях клиники <ArrowUpRight size={18}/></Link>}
  </div>
 </div>;
}