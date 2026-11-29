import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { isKind, mediaUrl, records, paragraphs } from '@/lib/cms';
import { requireRole } from '@/lib/security';
import { Comparison } from '@/components/comparison';
export default async function Preview({params}:{params:Promise<{kind:string;id:string}>}){
 await requireRole(['owner','editor']);
 const {kind,id}=await params;if(!isKind(kind))notFound();
 const entry=await records(kind).findUnique({where:{id}});if(!entry)notFound();
 const selected=[entry.mediaId,entry.beforeId,entry.afterId].filter((item):item is string=>Boolean(item));
 const media=selected.length?await records('media').findMany({where:{id:{in:selected}}}):[];
 const before=mediaUrl(media,entry.beforeId,true);const after=mediaUrl(media,entry.afterId,true);
 const portrait=mediaUrl(media,entry.mediaId,true)||(kind==='media'?mediaUrl([entry],entry.id,true):undefined);
 return <div className="stack"><p className="eyebrow">ПРЕДПРОСМОТР · {entry.status==='draft'?'ЧЕРНОВИК':'ОПУБЛИКОВАНО В ДЕМО'}</p><h1>{entry.title}</h1><p>{entry.summary}</p><div className="prose">{portrait&&<Image src={portrait} alt={entry.title} width={450} height={450} unoptimized style={{maxWidth:'100%',height:'auto'}}/>}{paragraphs(entry.body).map((text,i)=><p key={i}>{text}</p>)}{before&&after&&<Comparison before={before} after={after}/>} {entry.amount!==undefined&&<p>{entry.amount} ₽</p>}</div><Link className="text-link" href={'/admin/content/'+kind+'?edit='+id+'#editor'}>К редактированию</Link></div>;
}