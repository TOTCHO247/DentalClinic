import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { InnerHead, PageSchema } from '@/components/inner';
import { services } from '@/lib/content';
import { published } from '@/lib/cms';
export const metadata={title:'Стоматологические услуги в Дербенте',description:'Направления стоматологической клиники на Шоссейной, 23. Имплантация, ортопедия, ортодонтия, лечение и КТ.',alternates:{canonical:'/services'}};
export const dynamic='force-dynamic';
export default async function ServicesPage(){
 const content=await published('service');
 const rows=[...services.map(s=>{const custom=content.find(item=>item.slug===s.slug);return {...s,title:custom?.title||s.title,desc:custom?.summary||s.desc};}),...content.filter(row=>!services.some(s=>s.slug===row.slug)).map(row=>({slug:row.slug,title:row.title,desc:row.summary}))];
 return <><PageSchema title="Услуги" path="/services"/><InnerHead title="Услуги" description="Направления стоматологической помощи в клинике «Три Дантиста Плюс»."/><section className="wrap section service-list">{rows.map(row=><Link key={row.slug} href={'/services/'+row.slug}><div><h2 style={{fontSize:'clamp(1.55rem,2.6vw,2.4rem)'}}>{row.title}</h2><p>{row.desc}</p></div><ArrowUpRight size={22}/></Link>)}</section></>;
}