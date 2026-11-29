import { requireRole } from '@/lib/security';
import { db } from '@/lib/db';
import { calculateMetrics } from '@/lib/metrics.mjs';
import { sources } from '@/lib/attribution';

function amount(input?:string){return input&&/^\d{1,9}$/.test(input)?Number(input):undefined;}
function format(value:number|null,percent=false){return value===null?'—':new Intl.NumberFormat('ru',percent?{style:'percent',maximumFractionDigits:1}:{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(value);}
type Query={spend?:string;costs?:string;source?:string};
export default async function Metrics({searchParams}:{searchParams:Promise<Query>}){
 await requireRole(['owner']);
 const {spend,costs,source}=await searchParams;
 const selected=sources.find(value=>value===source);
 const groups=await db.lead.groupBy({by:['source','status','firstVisit'],where:{demo:true},_count:{_all:true},_sum:{revenue:true}});
 const totals=new Map<string,{leads:number;visits:number;firstVisits:number;revenue:number}>();
 for(const item of groups){
  const total=totals.get(item.source)||{leads:0,visits:0,firstVisits:0,revenue:0};
  total.leads+=item._count._all;
  if(item.status==='visit')total.visits+=item._count._all;
  if(item.status==='visit'&&item.firstVisit)total.firstVisits+=item._count._all;
  total.revenue+=item._sum.revenue||0;
  totals.set(item.source,total);
 }
 return <div className="stack"><h1>Отчёт по источникам</h1><p>Демонстрационные данные. Клики в счётчике не входят в число обращений. Введите расходы для выбранного источника, чтобы рассчитать CPL, CAC и маржинальный доход.</p>
 <form className="admin-filters" method="get"><label>Источник<select name="source" defaultValue={selected||sources[0]}>{sources.map(item=><option key={item}>{item}</option>)}</select></label><label>Расходы на рекламу<input name="spend" type="number" min={0} max={999999999} defaultValue={spend}/></label><label>Переменные расходы<input name="costs" type="number" min={0} max={999999999} defaultValue={costs}/></label><button className="button">Рассчитать</button></form>
 <div className="data-table"><table><thead><tr><th>Источник</th><th>Обращения</th><th>Визиты</th><th>Первичные</th><th>Конверсия в первичный визит</th><th>Выручка</th><th>CPL</th><th>CAC</th><th>Маржинальный доход</th></tr></thead><tbody>{[...new Set([...totals.keys(),...(selected?[selected]:[])])].map(key=>{
  const total=totals.get(key)||{leads:0,visits:0,firstVisits:0,revenue:0};
  const result=calculateMetrics({...total,spend:key===selected?amount(spend):undefined,variableCosts:key===selected?amount(costs):undefined});
  return <tr key={key}><td>{key}</td><td>{total.leads}</td><td>{total.visits}</td><td>{total.firstVisits}</td><td>{format(result.conversion,true)}</td><td>{format(total.revenue)}</td><td>{format(result.cpl)}</td><td>{format(result.cac)}</td><td>{format(result.contribution)}</td></tr>;
 })}</tbody></table></div>{!totals.size&&<p>Демонстрационных обращений пока нет.</p>}</div>;
}