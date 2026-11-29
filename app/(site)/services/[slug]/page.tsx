import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { ContactPanel, InnerHead, PageSchema } from '@/components/inner';
import { services } from '@/lib/content';
import { serviceCopy } from '@/lib/service-copy';
import { paragraphs, published, publishedEntry } from '@/lib/cms';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
const trail:[string,string][]=[['/services','Услуги']];
async function details(slug:string){
 const [base,entry]=[services.find(s=>s.slug===slug),await publishedEntry('service',slug)];
 if(!base&&!entry)notFound();
 return {title:entry?.title||base!.title,summary:entry?.summary||base!.desc,photo:base?.photo,entry};
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const item=await details(slug);
 return {title:item.title+' в Дербенте',description:item.summary,alternates:{canonical:'/services/'+slug}};
}
export default async function ServicePage({params}:Props){
 const {slug}=await params;const item=await details(slug);const copy=serviceCopy[slug];
 const doctors=item.entry?.doctorSlugs?.length?(await published('doctor')).filter(doctor=>item.entry?.doctorSlugs?.includes(doctor.slug)):[];
 return <><PageSchema title={item.title} trail={trail} path={'/services/'+slug}/><InnerHead title={item.title} description={item.summary} trail={trail}/>
 <section className="wrap section content-grid"><article className="prose">
 {paragraphs(item.entry?.body).map((text,i)=><p key={i}>{text}</p>)}
 {copy&&<><h2>Кому подходит</h2><p>{copy.audience}</p><h2>Как проходит визит</h2><ol>{copy.stages.map(stage=><li key={stage}>{stage}</li>)}</ol><h2>От чего зависит стоимость</h2><p>{copy.cost}</p><p><Link href="/prices">Цены и условия оплаты</Link></p><h2>Частый вопрос</h2><details><summary>{copy.question}<Plus size={19}/></summary><p>{copy.answer}</p></details></>}
 <h2>Врачи направления</h2>{doctors.length?<ul>{doctors.map(d=><li key={d.id}><Link href={'/doctors/'+d.slug}>{d.title}</Link></li>)}</ul>:<p>Профили готовятся к публикации. Подобрать специалиста поможет администратор клиники.</p>}
 <p><Link href="/services">Все стоматологические услуги</Link></p>
 </article><div className="stack">{item.photo&&<figure><Image src={'/visual/'+item.photo+'.webp'} alt="" width={740} height={740} sizes="(max-width: 670px) 100vw, 40vw"/><figcaption>Визуальная концепция</figcaption></figure>}<ContactPanel/></div></section></>;
}