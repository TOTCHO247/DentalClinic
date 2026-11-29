import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, MapPin, Phone, Plus } from 'lucide-react';
import { clinic, faq, journey, services } from '@/lib/content';
import { Equipment } from '@/components/equipment';
import { Implant } from '@/components/implant';
import { HeroPoster } from '@/components/hero-poster';
import SiteMotion from '@/components/motion';
import { BrandSchema } from '@/components/brand-schema';
import { published } from '@/lib/cms';
import { DoctorGallery } from '@/components/doctor-gallery';

export const metadata={alternates:{canonical:'/'}};
export const dynamic='force-dynamic';
export default async function Home() {
 const [cmsFaq,doctors,cases,reviews,serviceEdits]=await Promise.all([published('faq'),published('doctor'),published('case'),published('review'),published('service')]);
 const directions=services.slice(0,3).map(service=>{
  const edit=serviceEdits.find(row=>row.slug===service.slug);
  return edit?{...service,title:edit.title,desc:edit.summary}:service;
 });
 const media=doctors.length?await published('media'):[];
 const questions=[...cmsFaq.map(item=>[item.title,item.body||item.summary]),...faq].slice(0,8);
 return <>
  <BrandSchema/><SiteMotion/>
  <section className="hero"><div className="wrap hero-grid">
   <div className="hero-copy">
    <p className="eyebrow decor">СТОМАТОЛОГИЯ В ДЕРБЕНТЕ</p>
    <h1><span className="hero-line"><span>Эстетика.</span></span><span className="hero-line"><span>Имплантация.</span></span><span className="hero-line italic"><span>Забота.</span></span></h1>
    <p className="hero-description">Восстанавливаем зубы, работаем с прикусом и помогаем сохранить здоровье улыбки.</p>
    <div className="hero-buttons"><Link href="/contacts" className="button light">Связаться с клиникой <ArrowUpRight size={18}/></Link><Link href="/services" className="text-link">Посмотреть услуги <ArrowDown size={17}/></Link></div>
   </div>
   <Implant><HeroPoster/></Implant>
  </div></section>
  <section className="trust" aria-label="Клиника в цифрах"><div className="wrap trust-grid"><div><strong>8</strong><span>врачей</span></div><div><strong>6</strong><span>лечебных кабинетов</span></div><div><strong>1</strong><span>КТ-кабинет</span></div><div><strong>09:00–18:00</strong><span>ежедневно</span></div></div></section>
  <section className="wrap section" id="directions">
   <div className="section-head" data-reveal><div><p className="eyebrow decor">УСЛУГИ КЛИНИКИ</p><h2>Ключевые направления</h2></div><Link className="text-link" href="/services">Все услуги <ArrowUpRight size={18}/></Link></div>
   <div className="direction-grid">{directions.map(service=><article key={service.slug} className={service.slug} data-reveal>
    <Link href={'/services/'+service.slug} className="direction-link"><figure><Image src={'/visual/'+service.photo+'.webp'} alt="" fill sizes="(max-width: 720px) 100vw, 48vw"/><figcaption>Визуальная концепция</figcaption></figure><div className="direction-text"><div><h3>{service.title}</h3><p>{service.desc}</p></div><span className="circle-arrow" aria-hidden><ArrowUpRight size={21}/></span></div></Link>
   </article>)}</div>
  </section>
  <section className="dark section" data-story><div className="wrap"><div className="section-head" data-reveal><div><p className="eyebrow decor">ОБОРУДОВАНИЕ КЛИНИКИ</p><h2>Технологии в деталях</h2></div></div><Equipment/></div></section>
  <section className="wrap section team-block" data-reveal><div><p className="eyebrow decor">КОМАНДА</p><h2>Врачи клиники</h2></div><div><p>{doctors.length?'В клинике работают восемь врачей. Познакомьтесь со специалистами и направлениями их работы.':'В клинике работают восемь врачей. Подробные профили и фотографии команды готовятся к публикации.'}</p><Link className="text-link" href="/doctors">О команде <ArrowUpRight size={18}/></Link></div>{doctors.length>0&&<DoctorGallery doctors={doctors.slice(0,8)} media={media}/>}</section>
  <section className="section patient"><div className="wrap"><div data-reveal><p className="eyebrow decor">КАК ПРОХОДИТ ЛЕЧЕНИЕ</p><h2>Путь пациента</h2></div><ol className="journey">{journey.map(([title,copy],i)=><li key={title}><span className="journey-no">{i+1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol></div></section>
  {(cases.length>0||reviews.length>0)&&<section className="wrap section content-grid" aria-label="Материалы о клинике">
   {cases[0]&&<article className="panel"><h2>Клинические случаи</h2><h3>{cases[0].title}</h3><p>{cases[0].summary}</p><Link className="text-link" href="/cases">Смотреть клинические случаи <ArrowUpRight size={18}/></Link></article>}
   {reviews[0]&&<article className="panel"><h2>Отзывы</h2><h3>{reviews[0].title}</h3><p>{reviews[0].summary}</p><Link className="text-link" href="/reviews">Читать отзывы <ArrowUpRight size={18}/></Link></article>}
  </section>}
  <section className="wrap section faq-grid" data-reveal><div><p className="eyebrow decor">ПЕРЕД ВИЗИТОМ</p><h2>Частые вопросы</h2><Link className="text-link" href="/prices">Цены и условия оплаты <ArrowUpRight size={18}/></Link></div><div>{questions.map(([question,answer])=><details key={question}><summary>{question}<Plus size={20}/></summary><p>{answer}</p></details>)}</div></section>
  <section className="dark section contact-band"><div className="wrap contact-grid" data-reveal><div><p className="eyebrow decor">КОНТАКТЫ</p><h2>Ждём вас<br/>в Дербенте</h2></div><div><p><MapPin size={19}/>{clinic.address}</p><p><Clock3 size={19}/>{clinic.hours}</p>{clinic.phones.map(phone=><p key={phone.value}><Phone size={18}/><a href={'tel:'+phone.value}>{phone.label}</a></p>)}<Link href="/contacts" className="button light">Как добраться <ArrowRight size={18}/></Link></div></div></section>
 </>;
}