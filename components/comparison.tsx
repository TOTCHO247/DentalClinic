'use client';
import {useState} from 'react';
import Image from 'next/image';
export function Comparison({before,after}:{before:string;after:string}){
 const [position,setPosition]=useState(50);
 return <figure className="comparison"><div><Image alt="После лечения" src={after} fill unoptimized sizes="(max-width: 670px) 90vw, 600px"/><Image alt="До лечения" src={before} fill unoptimized sizes="(max-width: 670px) 90vw, 600px" style={{clipPath:'inset(0 '+(100-position)+'% 0 0)'}}/><span style={{left:position+'%'}} aria-hidden/></div><label>Соотношение фотографий «до» и «после»<input type="range" value={position} onChange={e=>setPosition(Number(e.target.value))}/></label></figure>;
}