import type { LeadStatus, Prisma } from '@prisma/client';
import { sources } from './attribution';
export const labels:Record<LeadStatus,string>={new:'Новое',contacted:'Связались',visit:'Визит',declined:'Отказ'};
export function leadFilter(filters:{status?:string;source?:string;from?:string;to?:string}):Prisma.LeadWhereInput{
 const status=Object.keys(labels).find(key=>key===filters.status) as LeadStatus|undefined;
 const source=sources.find(value=>value===filters.source);
 const start=validDate(filters.from);
 const end=validDate(filters.to);
 if(end)end.setUTCDate(end.getUTCDate()+1);
 return {demo:true,status,source,createdAt:start||end?{gte:start,lt:end}:undefined};
}
function validDate(value?:string){
 if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return undefined;
 const date=new Date(value+'T00:00:00+03:00');
 return Number.isFinite(date.valueOf())?date:undefined;
}
export const clinicDate=new Intl.DateTimeFormat('ru',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Moscow'});
export function exportCSV(rows:(string|number|boolean|null)[][]){
 return '\ufeff'+rows.map(row=>row.map(value=>{
  const cell=String(value??'');
  const safe=/^\s*[=+\-@\t\r]/.test(cell)?"'"+cell:cell;
  return '"'+safe.replace(/"/g,'""')+'"';
 }).join(',')).join('\r\n')+'\r\n';
}