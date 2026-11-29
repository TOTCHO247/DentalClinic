import Link from 'next/link';
import { requireRole } from '@/lib/security';

export default async function Admin({searchParams}:{searchParams:Promise<{error?:string}>}){
 const user=await requireRole();
 const {error}=await searchParams;
 const roles={owner:'Владелец',editor:'Редактор',receptionist:'Администратор рецепции'};
 return <div className="stack"><h1>Обзор</h1>{error&&<p role="alert">У вашей роли нет доступа к этому действию.</p>}<p>Ваша роль — {roles[user.role]}.</p><section className="panel stack">
 {user.role!=='receptionist'&&<Link className="text-link" href="/admin/content/service">Открыть редактор материалов</Link>}
 {user.role!=='editor'&&<Link className="text-link" href="/admin/leads">Открыть тестовые обращения</Link>}
 {user.role==='owner'&&<Link className="text-link" href="/admin/metrics">Открыть отчёт по источникам</Link>}
 </section></div>;
}