import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, dbEnabled } from './db';
import type { Role } from '@prisma/client';

const sessionName='clinic_session';
const ttl=8*60*60;
const dummy='00000000000000000000000000000000:'+ '0'.repeat(128);
export function hasSecret(){return (process.env.APP_SECRET?.length||0)>=32;}
export function sign(message:string){const secret=process.env.APP_SECRET;if(!secret||secret.length<32)throw new Error('APP_SECRET is required');return createHmac('sha256',secret).update(message).digest('hex');}
function same(a:string,b:string){const left=Buffer.from(a);const right=Buffer.from(b);return left.length===right.length&&timingSafeEqual(left,right);}
export function checkPassword(password:string,stored:string=dummy){
 const [salt,hash]=stored.split(':');
 if(!salt||!hash||password.length>160)return false;
 return same(scryptSync(password,salt,64).toString('hex'),hash);
}
function secureCookie(host:string|null){
 return !(process.env.ALLOW_INSECURE_LOCAL_ADMIN==='true'&&/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host||''));
}
export async function establish(userId:string){
 const token=randomBytes(32).toString('hex');
 const expiresAt=new Date(Date.now()+ttl*1000);
 await db.session.create({data:{token:sign('session:'+token),userId,expiresAt}});
 const incoming=await headers();
 (await cookies()).set(sessionName,token,{httpOnly:true,secure:secureCookie(incoming.get('host')),sameSite:'strict',path:'/admin',maxAge:ttl});
}
export async function logout(){
 const jar=await cookies();const token=jar.get(sessionName)?.value;
 if(token&&dbEnabled()&&hasSecret())await db.session.deleteMany({where:{token:sign('session:'+token)}});
 const incoming=await headers();
 jar.set(sessionName,'',{maxAge:0,path:'/admin',httpOnly:true,sameSite:'strict',secure:secureCookie(incoming.get('host'))});
}
export async function who(){
 if(!dbEnabled()||!hasSecret())return null;
 const token=(await cookies()).get(sessionName)?.value;
 if(!token||!/^[0-9a-f]{64}$/.test(token))return null;
 const current=await db.session.findUnique({where:{token:sign('session:'+token)},select:{expiresAt:true,user:{select:{id:true,email:true,role:true}}}});
 return current&&current.expiresAt>new Date()?current.user:null;
}
export async function requireRole(roles:Role[]=['owner','editor','receptionist']){
 const user=await who();
 if(!user)redirect('/admin/login');
 if(!roles.includes(user.role))redirect('/admin?error=role');
 return user;
}
export async function originValid(){
 const h=await headers();const origin=h.get('origin');
 if(!origin)return false;
 try{
  const expected=process.env.SITE_ORIGIN;
  if(expected)return new URL(origin).origin===new URL(expected).origin;
  const local=new URL(origin);
  return ['http:','https:'].includes(local.protocol)&&['localhost','127.0.0.1'].includes(local.hostname)&&local.host===h.get('host');
 }catch{return false;}
}
export async function clientKey(){
 const h=await headers();
 const candidate=process.env.SITE_ORIGIN?h.get('x-real-ip'):null;
 return candidate&&/^[a-f0-9:.]{3,45}$/i.test(candidate)?candidate:'local';
}
export async function withinLimit(namespace:string,identity:string,limit:number,seconds:number){
 const key=sign('limit:'+namespace+':'+identity);
 const expires=new Date(Date.now()+seconds*1000);
 const rows=await db.$queryRaw<{count:number}[]>`INSERT INTO "RateLimit" ("key","count","expiresAt") VALUES (${key},1,${expires}) ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "RateLimit"."expiresAt" <= now() THEN 1 ELSE "RateLimit"."count"+1 END, "expiresAt"=CASE WHEN "RateLimit"."expiresAt" <= now() THEN EXCLUDED."expiresAt" ELSE "RateLimit"."expiresAt" END RETURNING "count"`;
 return rows[0].count<=limit;
}
export function formValue(form:FormData,key:string,max=300){const value=form.get(key);return typeof value==='string'?value.trim().slice(0,max):'';}