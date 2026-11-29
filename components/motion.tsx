'use client';
import { useEffect } from 'react';

export default function SiteMotion() {
 useEffect(() => {
  const preference=matchMedia('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let dispose: (()=>void)|undefined;
  let canceled=false;
  async function load() {
   if(!preference.matches)return;
   try{
    const [{gsap},{ScrollTrigger}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger')]);
    if(canceled||!preference.matches)return;
    gsap.registerPlugin(ScrollTrigger);
    const scope=gsap.matchMedia();
    scope.add(preference.media,()=>{
     for(const element of document.querySelectorAll('[data-reveal]')){
      if(element.getBoundingClientRect().top<innerHeight)continue;
      ScrollTrigger.create({trigger:element,start:'top 94%',once:true,onEnter(){
       gsap.fromTo(element,{y:20},{y:0,duration:.64,ease:'power2.out',clearProps:'transform'});
      }});
     }
     const visual=document.querySelector('.tech-photo img');
     if(visual&&innerWidth>=900)gsap.fromTo(visual,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:visual.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
    });
    dispose=()=>scope.revert();
   }catch{}
  }
  if(window.scrollY>30) void load();
  else window.addEventListener('scroll',load,{once:true,passive:true});
  return ()=>{canceled=true;window.removeEventListener('scroll',load);dispose?.();};
 },[]);
 return null;
}