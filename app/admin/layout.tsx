import Link from 'next/link';
import { who } from '@/lib/security';
import { signOut } from '@/lib/admin-actions';
export const dynamic='force-dynamic';
export const metadata={title:'Панель клиники',robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const user=await who();
 return <main className="wrap admin section" id="main">
 <div className="admin-top"><p className="eyebrow">ПАНЕЛЬ КЛИНИКИ · ДЕМОНСТРАЦИЯ</p><Link href="/">Сайт клиники</Link></div>
 {user&&<nav className="admin-nav" aria-label="Разделы панели"><Link href="/admin">Обзор</Link>{user.role!=='receptionist'&&<Link href="/admin/content/service">Контент</Link>}{user.role!=='editor'&&<Link href="/admin/leads">Обращения</Link>}{user.role==='owner'&&<><Link href="/admin/metrics">Отчёт</Link><Link href="/admin/audit">Аудит</Link></>}<form action={signOut}><button className="admin-logout">Выйти</button></form></nav>}
 {children}</main>;
}