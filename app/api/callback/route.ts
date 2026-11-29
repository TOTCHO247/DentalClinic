import { NextResponse } from 'next/server';
import { db, dbEnabled } from '@/lib/db';
import { clientKey, formValue, hasSecret, originValid, sign, withinLimit } from '@/lib/security';
import { attribution, safeLanding } from '@/lib/attribution';

function reply(message:string,status=200,recorded=false){return NextResponse.json({message,recorded},{status,headers:{'Cache-Control':'no-store'}});}
export async function POST(request:Request){
 if(process.env.DEMO_CALLBACKS!=='true'||!dbEnabled()||!hasSecret())return reply('Демонстрационная форма отключена.',503);
 if(!await originValid())return reply('Запрос не подтверждён.',403);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return reply('Недопустимый формат запроса.',415);
 const length=Number(request.headers.get('content-length'));
 if(!Number.isSafeInteger(length)||length<1||length>12000)return reply('Допустимый размер формы превышен.',413);
 try{
  if(!await withinLimit('callback',await clientKey(),12,600))return reply('Слишком много запросов. Повторите позже.',429);
  const form=await request.formData();
  if(formValue(form,'website'))return reply('Запрос пропущен.');
  if(formValue(form,'phone',23).replace(/[\s()+-]/g,'')!=='70000000000'||formValue(form,'consent')!=='on')return reply('Укажите тестовый номер и подтвердите согласие.',422);
  const {source,campaign}=attribution(new URLSearchParams({utm_source:formValue(form,'source'),utm_campaign:formValue(form,'campaign')}),(process.env.ALLOWED_CAMPAIGNS||'').split(','));
  const landing=safeLanding(formValue(form,'landing'));
  const now=Date.now();
  const key=sign('demo-lead:'+await clientKey());
  const recorded=await db.$transaction(async tx=>{
   await tx.$queryRaw`SELECT 1::int AS locked FROM pg_advisory_xact_lock(hashtext(${key}))`;
   const previous=await tx.lead.findFirst({where:{dedupeKey:{startsWith:key+':'},createdAt:{gt:new Date(now-600_000)}},select:{id:true}});
   if(previous)return false;
   await tx.lead.create({data:{source,campaign,landing,demo:true,dedupeKey:key+':'+now,events:{create:{action:'created'}}}});
   return true;
  });
  return reply(recorded?'Тестовое обращение сохранено. Звонка не будет.':'Тестовое обращение уже получено.',200,recorded);
 }catch{return reply('Сервис временно недоступен. Попробуйте ещё раз.',503);}
}