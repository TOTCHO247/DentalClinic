import { db } from '@/lib/db';
import { who } from '@/lib/security';
import { leadFilter, exportCSV } from '@/lib/lead-data';
export async function GET(request:Request){
 const user=await who();
 if(!user)return new Response('Unauthorized',{status:401});
 if(!['owner','receptionist'].includes(user.role))return new Response('Forbidden',{status:403});
 const url=new URL(request.url);
 const rows=await db.lead.findMany({where:leadFilter(Object.fromEntries(url.searchParams)),orderBy:{createdAt:'desc'},take:10_000,select:{createdAt:true,source:true,campaign:true,landing:true,status:true,firstVisit:true,revenue:true}});
 await db.auditLog.create({data:{actorId:user.id,action:'export',target:'demo-leads'}});
 const body=exportCSV([['date','source','campaign','landing','status','first_visit','revenue_rub','demo'],...rows.map(row=>[row.createdAt.toISOString(),row.source,row.campaign,row.landing,row.status,row.firstVisit,row.revenue,true])]);
 return new Response(body,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="demo-leads.csv"','Cache-Control':'no-store, private'}});
}