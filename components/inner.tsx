import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';

export function InnerHead({title,description,trail=[]}:{title:string;description?:string;trail?:[string,string][]}) {
 return <section className="inner-head"><div className="wrap"><nav className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link>{trail.map(([url,text])=><span key={url}><ChevronRight size={14}/><Link href={url}>{text}</Link></span>)}<span aria-current="page"><ChevronRight size={14}/>{title}</span></nav><h1>{title}</h1>{description&&<p>{description}</p>}</div></section>;
}
export function ContactPanel(){return <aside className="panel"><h3>Обсудите ваш вопрос с клиникой</h3><p>Администратор подскажет, к какому специалисту обратиться и как выбрать время визита.</p><Link href="/contacts" className="text-link">Контакты клиники <ArrowUpRight size={18}/></Link></aside>;}
export function Empty({children}:{children:React.ReactNode}) {return <div className="prose"><p>{children}</p><Link href="/contacts" className="button">Связаться с клиникой <ArrowUpRight size={16}/></Link></div>;}
export function PageSchema({title,path,trail=[]}:{title:string;path:string;trail?:[string,string][]}) {
 const origin=process.env.SITE_ORIGIN||'http://localhost:3000';
 const data={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['/','Главная'],...trail,[path,title]].map(([url,name],i)=>({'@type':'ListItem',position:i+1,name,item:new URL(url,origin).href}))};
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}