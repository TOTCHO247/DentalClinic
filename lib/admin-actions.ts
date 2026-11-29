'use server';
import { Prisma, type LeadStatus } from '@prisma/client';
import { redirect } from 'next/navigation';
import { db, dbEnabled } from './db';
import { catalog, isKind, localMedia, records } from './cms';
import { preparePhoto } from './media';
import { checkPassword, clientKey, establish, formValue, hasSecret, logout, originValid, requireRole, withinLimit } from './security';

export async function login(form:FormData){
 if(!dbEnabled()||!hasSecret())redirect('/admin/login?error=unavailable');
 if(!await originValid())redirect('/admin/login?error=origin');
 const email=formValue(form,'email',256).toLowerCase();
 if(!await withinLimit('login-ip',await clientKey(),20,600)||!await withinLimit('login-email',email,8,600))redirect('/admin/login?error=limit');
 const user=await db.user.findUnique({where:{email}});
 if(!checkPassword(formValue(form,'password',161),user?.passwordHash)||!user)redirect('/admin/login?error=credentials');
 await establish(user.id);
 await db.auditLog.create({data:{actorId:user.id,action:'login',target:'admin'}});
 redirect('/admin');
}
export async function signOut(){
 if(!await originValid())redirect('/admin?error=origin');
 await logout();redirect('/admin/login');
}
export async function saveEntry(form:FormData){
 const user=await requireRole(['owner','editor']);
 const kind=formValue(form,'kind');
 if(!isKind(kind))redirect('/admin');
 const url='/admin/content/'+kind;
 const id=formValue(form,'id',100);
 const back=url+(id?'?edit='+encodeURIComponent(id)+'&':'?');
 if(!await originValid())redirect(back+'error=origin');
 const slug=formValue(form,'slug',91);
 const title=formValue(form,'title',160);
 const summary=formValue(form,'summary',350);
 const status=formValue(form,'status')==='published'?'published':'draft';
 const data:Record<string,unknown>={slug,title,summary,status};
 const previous=id?await records(kind).findUnique({where:{id}}):null;
 if(id&&!previous)redirect(back+'error=missing');
 const file=form.get('photo');
 let bytes:Uint8Array<ArrayBuffer>|undefined;
 if(kind==='media'&&file instanceof File&&file.size){
  try{bytes=await preparePhoto(file);}catch{redirect(back+'error=photo');}
 }
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>90||!title||!summary)redirect(back+'error=validation');
 for(const field of catalog[kind].fields){
  const value=formValue(form,field,field==='body'?16000:400);
  if(field==='amount'){
   if(!/^\d{1,8}$/.test(value))redirect(back+'error=validation');
   data.amount=Number(value);
  }else if(field==='consent'){
   if(status==='published'&&value!=='on')redirect(back+'error=consent');
   data.consent=value==='on';
  }else if(field==='doctorSlugs'){
   const slugs=value.split(',').map(s=>s.trim()).filter(Boolean);
   if(slugs.some(s=>!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)))redirect(back+'error=validation');
   data.doctorSlugs=[...new Set(slugs)];
  }else if(field.endsWith('Id')){
   data[field]=value||null;
  }else{
   if(field==='url'&&kind==='media'&&(bytes||(!value&&previous?.url==='uploaded'))){data.url='uploaded';continue;}
   if(field==='url'&&value&&(!localMedia(value)||(kind==='media'&&!value.startsWith('/visual/'))))redirect(back+'error=media');
   if(kind==='media'&&!value)redirect(back+'error=media');
   data[field]=value||(field==='url'?null:'');
  }
 }
 try{
  await db.$transaction(async tx=>{
   const entry=id?await records(kind,tx).update({where:{id},data}):await records(kind,tx).create({data});
   if(bytes)await tx.mediaAsset.upsert({where:{mediaId:entry.id},create:{mediaId:entry.id,bytes},update:{bytes}});
   if(kind==='media'&&previous?.url==='uploaded'&&data.url!=='uploaded')await tx.mediaAsset.deleteMany({where:{mediaId:entry.id}});
   await tx.auditLog.create({data:{actorId:user.id,action:id?'update':'create',target:kind+':'+entry.id}});
  });
 }catch(error){
  if(error instanceof Prisma.PrismaClientKnownRequestError&&['P2002','P2003','P2025'].includes(error.code))redirect(back+'error=conflict');
  throw error;
 }
 redirect(url+'?ok=saved');
}
export async function deleteEntry(form:FormData){
 const user=await requireRole(['owner','editor']);
 const kind=formValue(form,'kind');
 if(!isKind(kind))redirect('/admin');
 const url='/admin/content/'+kind;
 if(!await originValid())redirect(url+'?error=origin');
 if(formValue(form,'confirm')!=='on')redirect(url+'?error=confirm');
 const id=formValue(form,'id',100);
 try{
  await db.$transaction(async tx=>{
   await records(kind,tx).delete({where:{id}});
   await tx.auditLog.create({data:{actorId:user.id,action:'delete',target:kind+':'+id}});
  });
 }catch(error){
  if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==='P2025')redirect(url+'?error=missing');
  throw error;
 }
 redirect(url+'?ok=deleted');
}
const statuses=['new','contacted','visit','declined'] as const;
export async function updateLead(form:FormData){
 const user=await requireRole(['owner','receptionist']);
 if(!await originValid())redirect('/admin/leads?error=origin');
 const id=formValue(form,'id',100);
 const status=statuses.find(s=>s===formValue(form,'status'));
 const firstVisit=formValue(form,'firstVisit')==='on';
 const revenue=formValue(form,'revenue',10);
 if(!status||!/^\d{1,8}$/.test(revenue)||(status!=='visit'&&(firstVisit||Number(revenue)>0)))redirect('/admin/leads?error=validation');
 const previous=await db.lead.findUnique({where:{id}});
 if(!previous)redirect('/admin/leads?error=missing');
 const result=await db.$transaction(async tx=>{
  const changed=await tx.lead.updateMany({where:{id,status:previous.status,firstVisit:previous.firstVisit,revenue:previous.revenue},data:{status:status as LeadStatus,firstVisit,revenue:Number(revenue)}});
  if(!changed.count)return false;
  await tx.leadEvent.create({data:{leadId:id,actorId:user.id,action:'updated',data:{before:{status:previous.status,firstVisit:previous.firstVisit,revenue:previous.revenue},after:{status,firstVisit,revenue:Number(revenue)}}}});
  await tx.auditLog.create({data:{actorId:user.id,action:'update',target:'lead:'+id}});
  return true;
 });
 redirect(result?'/admin/leads?ok=saved':'/admin/leads?error=conflict');
}
