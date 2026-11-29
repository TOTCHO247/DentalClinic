import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { InnerHead, PageSchema, ContactPanel } from '@/components/inner';
import { mediaUrl, paragraphs, published, publishedEntry } from '@/lib/cms';
export const dynamic='force-dynamic';
type Props={params:Promise<{page:string;slug:string}>};
async function resolve({params}:Props){
 const {page:section,slug}=await params;
 if(section!=='doctors'&&section!=='articles')notFound();
 const kind=section==='doctors'?'doctor':'article';
 const entry=await publishedEntry(kind,slug);if(!entry)notFound();
 return {kind,entry,path:'/'+section+'/'+slug,trail:(kind==='doctor'?[['/doctors','Врачи']]:[['/about','О клинике']]) as [string,string][]};
}
export async function generateMetadata(props:Props):Promise<Metadata>{
 const {entry,path}=await resolve(props);
 return {title:entry.title,description:entry.summary,alternates:{canonical:path}};
}
export default async function Profile(props:Props){
 const {entry,path,trail,kind}=await resolve(props);
 const portrait=kind==='doctor'&&entry.mediaId?mediaUrl(await published('media'),entry.mediaId):undefined;
 return <><PageSchema title={entry.title} path={path} trail={trail}/><InnerHead title={entry.title} description={entry.summary} trail={trail}/><section className="section wrap content-grid"><article className="prose">{portrait&&<Image src={portrait} alt={entry.title} width={620} height={700} unoptimized/>}
 {paragraphs(entry.body).map((t,i)=><p key={i}>{t}</p>)}</article><ContactPanel/></section></>;
}