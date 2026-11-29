'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { sendGoal } from './attribution';

export function Callback({enabled}:{enabled:boolean}){
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const form=event.currentTarget;
  setBusy(true);setMessage('');
  try{
   const data=new FormData(form);
   try{
    const attribution=JSON.parse(sessionStorage.getItem('clinic-attribution')||'{}');
    for(const key of ['source','campaign','landing']) if(typeof attribution[key]==='string')data.set(key,attribution[key]);
   }catch{}
   const response=await fetch('/api/callback',{method:'POST',body:data});
   const result=await response.json();
   setMessage(result.message);
   if(response.ok&&result.recorded){sendGoal('callback_success');form.reset();}
  }catch{setMessage('Не удалось отправить тестовое обращение. Попробуйте ещё раз.');}
  finally{setBusy(false);}
 }
 return <section className="panel stack" aria-labelledby="callback-title">
  <h2 id="callback-title">Обратный звонок</h2>
  {enabled?<><p>Демонстрация формы. Используйте тестовый номер <strong>+7 000 000-00-00</strong>. Звонка не будет.</p><form onSubmit={submit} className="stack">
   <label>Тестовый телефон<input name="phone" type="tel" placeholder="+7 000 000-00-00" inputMode="tel" autoComplete="off" required maxLength={22}/></label>
   <div className="honeypot" aria-hidden><label>Оставьте пустым<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   <label className="check"><input type="checkbox" name="consent" required/><span>Использую тестовые данные и принимаю <Link href="/consent">условия демонстрации</Link>.</span></label>
   <button className="button" type="submit" disabled={busy}>{busy?'Отправка…':'Отправить тестовое обращение'}</button>
   <p className="form-status" role="status" aria-live="polite">{message}</p>
  </form></>:<p>Тестовая отправка отключена. Связаться с клиникой можно по указанным телефонам.</p>}
 </section>;
}