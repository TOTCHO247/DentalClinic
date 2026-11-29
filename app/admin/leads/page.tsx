import Link from 'next/link';
import { requireRole } from '@/lib/security';
import { db } from '@/lib/db';
import { updateLead } from '@/lib/admin-actions';
import { clinicDate, labels, leadFilter } from '@/lib/lead-data';
import { sources } from '@/lib/attribution';

type Query={status?:string;source?:string;from?:string;to?:string;ok?:string;error?:string};
export default async function Leads({searchParams}:{searchParams:Promise<Query>}){
 await requireRole(['owner','receptionist']);
 const query=await searchParams;
 const rows=await db.lead.findMany({where:leadFilter(query),orderBy:{createdAt:'desc'},include:{events:{orderBy:{createdAt:'desc'},take:8}},take:150});
 const filter=new URLSearchParams();
 for(const field of ['status','source','from','to'] as const)if(query[field])filter.set(field,query[field]);
 return <div className="stack"><h1>Тестовые обращения</h1><p>Демонстрационные записи без контактных данных. Показано до 150 последних обращений по фильтру.</p>
 {query.ok&&<p role="status">Обращение обновлено.</p>}{query.error&&<p role="alert">Изменение не сохранено. Обновите страницу и проверьте статус, визит и сумму.</p>}
 <form method="get" className="admin-filters"><label>Статус<select name="status" defaultValue={query.status||''}><option value="">Все</option>{Object.entries(labels).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label><label>Источник<select name="source" defaultValue={query.source||''}><option value="">Все</option>{sources.map(source=><option key={source}>{source}</option>)}</select></label><label>С даты<input name="from" type="date" defaultValue={query.from}/></label><label>По дату<input name="to" type="date" defaultValue={query.to}/></label><button className="button">Фильтровать</button></form>
 <a className="text-link" href={'/admin/leads/export?'+filter}>Выгрузить обезличенный CSV</a>
 {!rows.length&&<p>Обращений по этим условиям нет.</p>}
 <div className="stack">{rows.map(row=><article className="panel stack" key={row.id}><h3>{clinicDate.format(row.createdAt)}</h3><p>{row.source}{row.campaign?' · '+row.campaign:''} · {row.landing}</p>
  <form action={updateLead} className="admin-filters"><input type="hidden" name="id" value={row.id}/><label>Статус<select name="status" defaultValue={row.status}>{Object.entries(labels).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label><label>Выручка в рублях<input type="number" name="revenue" min={0} max={99999999} defaultValue={row.revenue} required/></label><label className="check"><input type="checkbox" name="firstVisit" defaultChecked={row.firstVisit}/>Первичный визит</label><button className="button">Сохранить</button></form>
  <details><summary>Журнал изменений</summary><ul>{row.events.map(evt=><li key={evt.id}>{clinicDate.format(evt.createdAt)} · {evt.action==='created'?'Создано':'Обновлено'}{evt.action==='updated'&&evt.data&&typeof evt.data==='object'&&!Array.isArray(evt.data)?<code> {JSON.stringify(evt.data)}</code>:null}</li>)}</ul></details>
 </article>)}</div><Link href="/admin">К обзору</Link></div>;
}