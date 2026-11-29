import { requireRole } from '@/lib/security';
import { db } from '@/lib/db';
import { clinicDate } from '@/lib/lead-data';
export default async function Audit(){
 await requireRole(['owner']);
 const rows=await db.auditLog.findMany({orderBy:{createdAt:'desc'},take:100,include:{actor:{select:{role:true}}}});
 return <div className="stack"><h1>Журнал аудита</h1><p>Последние 100 действий.</p><div className="data-table"><table><thead><tr><th>Дата</th><th>Роль</th><th>Действие</th><th>Объект</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{clinicDate.format(row.createdAt)}</td><td>{row.actor?.role||'—'}</td><td>{row.action}</td><td>{row.target}</td></tr>)}</tbody></table></div></div>;
}