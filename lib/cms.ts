import { db, dbEnabled } from './db';
import type { Prisma, Publication } from '@prisma/client';

export const catalog={
 service:{label:'Услуги',fields:['body','doctorSlugs']},
 doctor:{label:'Врачи',fields:['body','mediaId']},
 price:{label:'Цены',fields:['amount']},
 media:{label:'Медиа',fields:['url','rights']},
 article:{label:'Статьи',fields:['body']},
 document:{label:'Документы',fields:['body','url']},
 case:{label:'Случаи',fields:['body','consent','beforeId','afterId']},
 faq:{label:'FAQ',fields:['body']},
 review:{label:'Отзывы',fields:['body','consent']}
} as const;
export type Kind=keyof typeof catalog;
export type Entry={
 id:string;slug:string;title:string;summary:string;status:Publication;updatedAt:Date;
 body?:string;amount?:number;url?:string|null;rights?:string;consent?:boolean;mediaId?:string|null;beforeId?:string|null;afterId?:string|null;doctorSlugs?:string[];
};
type Query = {where?:Record<string,unknown>;orderBy?:Record<string,string>;take?:number};
type Delegate={
 findMany:(query:Query)=>Promise<Entry[]>;
 findUnique:(query:Query)=>Promise<Entry|null>;
 create:(args:{data:Record<string,unknown>})=>Promise<Entry>;
 update:(args:{where:{id:string};data:Record<string,unknown>})=>Promise<Entry>;
 delete:(args:{where:{id:string}})=>Promise<Entry>;
};
export function isKind(input:string):input is Kind {return Object.hasOwn(catalog,input);}
export function records(kind:Kind, client:Prisma.TransactionClient=db){
 return client[kind] as unknown as Delegate;
}
export async function published(kind:Kind){
 if(!dbEnabled())return [];
 const consent=kind==='case'||kind==='review'?{consent:true}:{};
 try{return await records(kind).findMany({where:{status:'published',...consent},orderBy:{updatedAt:'desc'},take:300});}
 catch{return [];}
}
export async function publishedEntry(kind:Kind,slug:string){
 if(!dbEnabled())return null;
 try{
  const entry=await records(kind).findUnique({where:{slug}});
  if(!entry||entry.status!=='published'||((kind==='case'||kind==='review')&&!entry.consent)) return null;
  return entry;
 }catch{return null;}
}
export function localMedia(value:string){
 return value.length<=240&&/^\/(?:visual|clinic-media)\/[a-zA-Z0-9/_-]+\.(?:webp|avif|jpe?g|png|pdf)$/.test(value)&&!value.includes('//');
}
export function paragraphs(value?:string){return (value||'').split(/\n\s*\n/).map(part=>part.trim()).filter(Boolean);}
export function mediaUrl(media:Entry[],id?:string|null,preview=false){
 const item=media.find(row=>row.id===id&&row.rights);
 if(!item)return;
 if(item.url==='uploaded')return (preview?'/admin/media/':'/media/')+item.id;
 return item.url&&item.url.startsWith('/visual/')&&localMedia(item.url)?item.url:undefined;
}

export const clinicPhotoSlugs=['clinic-hero','clinic-team','clinic-ct','clinic-microscope','clinic-scanner'] as const;
type ClinicPhotoSlug=(typeof clinicPhotoSlugs)[number];
export type ClinicPhoto={src:string;alt:string};

export async function publishedClinicPhotos():Promise<Partial<Record<ClinicPhotoSlug,ClinicPhoto>>> {
 if(!dbEnabled())return {};
 try {
  const rows=await records('media').findMany({where:{slug:{in:[...clinicPhotoSlugs]},status:'published',rights:{not:''},url:'uploaded'}});
  return Object.fromEntries(rows.map(row=>[row.slug,{src:'/media/'+row.id,alt:row.title}]));
 } catch {return {};}
}
