import { redirect } from 'next/navigation';
import { login } from '@/lib/admin-actions';
import { who, hasSecret } from '@/lib/security';
import { dbEnabled } from '@/lib/db';

const errors:Record<string,string>={credentials:'Не удалось войти. Проверьте данные.',limit:'Слишком много попыток. Повторите позже.',origin:'Источник запроса не подтверждён.',unavailable:'Доступ пока не настроен.'};
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}){
 if(await who())redirect('/admin');
 const {error}=await searchParams;
 const ready=hasSecret()&&dbEnabled();
 return <div className="stack login-box"><h1>Вход в панель</h1>{error&&<p role="alert">{errors[error]||errors.credentials}</p>}
 {ready?<form action={login} className="stack panel"><label>Почта<input name="email" type="email" required autoComplete="username" maxLength={256}/></label><label>Пароль<input name="password" type="password" required autoComplete="current-password" maxLength={160}/></label><button className="button">Войти</button></form>:<p>Для входа требуется настроить базу данных и создать учётную запись.</p>}</div>;
}