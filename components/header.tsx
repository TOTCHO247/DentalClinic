'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Clock3, MapPin, Menu, Phone, X } from 'lucide-react';
import { clinic } from '@/lib/content';

const nav = [['/services','Услуги'],['/doctors','Врачи'],['/technology','Технологии'],['/prices','Цены'],['/contacts','Контакты']];
export function Brand({onNavigate}:{onNavigate?:()=>void}={}) {
 return <Link href="/" className="brand" onClick={onNavigate} aria-label="Три Дантиста Плюс — главная"><Image className="brand-mark" src="/visual/clinic-mark.webp" width={44} height={44} alt="" unoptimized/><span>{clinic.name}<small>СТОМАТОЛОГИЯ</small></span></Link>;
}
export function Header() {
 const dialog = useRef<HTMLDialogElement>(null);
 const trigger = useRef<HTMLButtonElement>(null);
 const [scrolled,setScrolled] = useState(false);
 const [open,setOpen] = useState(false);
 const pathname = usePathname();
 useEffect(() => {
   const sync = () => setScrolled(window.scrollY > 30);
   sync();
   window.addEventListener('scroll',sync,{passive:true});
   return () => window.removeEventListener('scroll',sync);
 },[]);
 function close() { dialog.current?.close(); }
 return <header className={scrolled?'site-header scrolled':'site-header'}>
  <a className="skip" href="#main">К содержанию</a>
  <div className="topbar"><div className="wrap topbar-row">
   <Link href="/contacts"><MapPin size={14}/>{clinic.address}</Link><span><Clock3 size={14}/>{clinic.hours}</span>
   <a className="top-phone" href={'tel:'+clinic.phones[0].value}><Phone size={14}/>{clinic.phones[0].label}</a>
  </div></div>
  <div className="wrap nav-row">
   <Brand/>
   <nav aria-label="Основная навигация">{nav.map(([url,name])=><Link key={url} href={url} aria-current={pathname===url||pathname.startsWith(url+'/')?'page':undefined}>{name}</Link>)}</nav>
   <Link className="button outline header-cta" href="/contacts">Связаться с клиникой <ArrowUpRight size={16}/></Link>
   <a className="mobile-phone" href={'tel:'+clinic.phones[0].value} aria-label={clinic.phones[0].label}><Phone size={20}/></a>
   <button ref={trigger} type="button" className="menu-button" aria-label="Открыть меню" aria-expanded={open} aria-controls="mobile-menu" onClick={()=>{dialog.current?.showModal();setOpen(true);}}><Menu size={25}/></button>
  </div>
  <dialog id="mobile-menu" ref={dialog} onClose={()=>{setOpen(false);trigger.current?.focus();}} aria-label="Навигация">
   <div className="dialog-header"><Brand onNavigate={close}/><button type="button" className="menu-button" onClick={close} aria-label="Закрыть меню"><X/></button></div>
   <nav>{[['/','Главная'],...nav].map(([url,name])=><Link key={url} href={url} onClick={close}>{name}<ArrowUpRight size={18}/></Link>)}</nav>
   <a href={'tel:'+clinic.phones[0].value}>{clinic.phones[0].label}</a>
  </dialog>
 </header>;
}