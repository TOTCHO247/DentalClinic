'use client';
import {useEffect} from 'react';
import {attribution,safeLanding} from '@/lib/attribution';

type AnalyticsWindow=Window & {ym?:(...args:unknown[])=>void};
export function sendGoal(name:'phone_click'|'messenger_click'|'callback_success'){
 const id=Number(document.querySelector('[data-metrika]')?.getAttribute('data-metrika'));
 if(id)(window as AnalyticsWindow).ym?.(id,'reachGoal',name);
}
export function Attribution({campaigns,id}:{campaigns:string[];id?:string}){
 useEffect(()=>{
  function click(e:MouseEvent){
   const target=e.target instanceof Element?e.target.closest('a'):null;
   const href=target?.getAttribute('href');
   if(href?.startsWith('tel:'))sendGoal('phone_click');
   if(href?.startsWith('https://wa.me/'))sendGoal('messenger_click');
  }
  window.addEventListener('click',click);
  try{
   if(!sessionStorage.getItem('clinic-attribution')){
    const params=new URLSearchParams(window.location.search);
    const {source,campaign}=attribution(params,campaigns);
    sessionStorage.setItem('clinic-attribution',JSON.stringify({source,campaign,landing:safeLanding(window.location.pathname)}));
   }
  }catch{}
  return ()=>window.removeEventListener('click',click);
 },[campaigns]);
 if(!id||!/^[0-9]{4,12}$/.test(id))return null;
 return <div className="wrap analytics-control" data-metrika={id}><button type="button" className="button outline" onClick={e=>{
  const button=e.currentTarget;button.disabled=true;
  const script=document.createElement('script');script.src='https://mc.yandex.ru/metrika/tag.js';script.async=true;script.referrerPolicy='no-referrer';
  script.onload=()=>{(window as AnalyticsWindow).ym?.(Number(id),'init',{defer:true,webvisor:false,clickmap:false,trackLinks:false,accurateTrackBounce:false});button.textContent='Аналитика включена до закрытия страницы';};
  script.onerror=()=>{button.disabled=false;button.textContent='Повторить подключение аналитики';};
  document.head.append(script);
 }}>Разрешить аналитику для этой страницы</button></div>;
}