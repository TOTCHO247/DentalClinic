'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { clinic } from '@/lib/content';

const nav = [['/services','Услуги'],['/doctors','Врачи'],['/technology','Технологии'],['/prices','Цены'],['/contacts','Контакты']];
export function Brand({onNavigate,subtitle='СТОМАТОЛОГИЯ'}:{onNavigate?:()=>void;subtitle?:string}={}) {
 return <Link href="/" className="brand" onClick={onNavigate} aria-label="Три Дантиста Плюс — главная"><Image className="brand-mark" src="/visual/clinic-mark.webp" width={44} height={44} alt="" unoptimized/><span>{clinic.name}<small>{subtitle}</small></span></Link>;
}
export function Header({showWhatsApp}:{showWhatsApp:boolean}) {
 const dialog = useRef<HTMLDialogElement>(null);
 const trigger = useRef<HTMLButtonElement>(null);
 const [open,setOpen] = useState(false);
 const pathname = usePathname();
 const mainPhone = clinic.phones[0];
 function close() { dialog.current?.close(); }
 return <header className="site-header">
  <a className="skip" href="#main">К содержанию</a>
  <div className="header-panel">
   <div className="header-main">
    <Link href="/" className="header-brand" aria-label="Три Дантиста Плюс — главная">
     <Image className="header-emblem" src="/visual/clinic-mark.webp" width={120} height={120} alt="" unoptimized/>
     <span className="header-wordmark">
      <strong>ТРИ ДАНТИСТА</strong>
      <span className="header-plus">ПЛЮС</span>
      <small>СТОМАТОЛОГИЧЕСКАЯ КЛИНИКА</small>
     </span>
    </Link>
    <div className="header-phones">
     <Phone size={26} aria-hidden="true"/>
     <ul aria-label="Телефоны клиники">{clinic.phones.map(phone=><li key={phone.value}><a href={'tel:'+phone.value}>{phone.label}</a></li>)}</ul>
    </div>
    <div className="header-actions">
     {showWhatsApp&&<a className="header-icon header-whatsapp" href={'https://wa.me/'+mainPhone.value.slice(1)} rel="noreferrer" aria-label="Написать в WhatsApp">
      <MessageCircle aria-hidden="true"/><Phone className="whatsapp-handset" aria-hidden="true"/>
     </a>}
     <a className="header-icon header-phone" href={'tel:'+mainPhone.value} aria-label="Позвонить в клинику"><Phone aria-hidden="true"/></a>
     <button ref={trigger} type="button" className="header-icon header-menu" aria-label="Открыть меню" aria-expanded={open} aria-controls="site-menu" onClick={()=>{dialog.current?.showModal();setOpen(true);}}><Menu aria-hidden="true"/></button>
    </div>
   </div>
   <div className="header-details">
    <div className="header-info">
     <Link href="/contacts"><MapPin aria-hidden="true"/>{clinic.address}</Link>
     <span><Clock3 aria-hidden="true"/>{clinic.hours}</span>
    </div>
    <Link className="button light header-cta" href="/contacts"><CalendarDays size={23} aria-hidden="true"/>Записаться на приём<ArrowRight size={21} aria-hidden="true"/></Link>
   </div>
  </div>
  <dialog id="site-menu" ref={dialog} onClose={()=>{setOpen(false);trigger.current?.focus();}} aria-label="Навигация">
   <div className="dialog-header"><Brand onNavigate={close}/><button type="button" className="menu-close" onClick={close} aria-label="Закрыть меню"><X aria-hidden="true"/></button></div>
   <nav aria-label="Основная навигация">{[['/','Главная'],...nav].map(([url,name])=><Link key={url} href={url} aria-current={pathname===url||(url!=='/'&&pathname.startsWith(url+'/'))?'page':undefined} onClick={close}>{name}<ArrowUpRight size={18} aria-hidden="true"/></Link>)}</nav>
   <div className="menu-phones">{clinic.phones.map(phone=><a key={phone.value} href={'tel:'+phone.value}>{phone.label}</a>)}</div>
  </dialog>
 </header>;
}
