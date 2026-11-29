import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalog, isKind, records, type Entry } from '@/lib/cms';
import { requireRole } from '@/lib/security';
import { saveEntry, deleteEntry } from '@/lib/admin-actions';

const fieldLabels:Record<string,string>={body:'Текст',doctorSlugs:'Адреса профилей врачей через запятую',mediaId:'Фото врача',amount:'Цена в рублях',url:'Локальный путь',rights:'Основание для использования медиа',consent:'Разрешение на публикацию подтверждено',beforeId:'Фото до',afterId:'Фото после'};
const messages:Record<string,string>={origin:'Источник запроса не подтверждён.',validation:'Проверьте обязательные поля и формат значений.',media:'Загрузите фото или укажите разрешённый путь. Добавьте основание использования.',photo:'Выберите статичное фото JPEG, PNG, WebP или AVIF до 4 МБ.',consent:'Подтвердите разрешение на публикацию.',confirm:'Для удаления требуется подтверждение.',missing:'Запись больше не существует.',conflict:'Проверьте уникальность адреса и связанные записи.'};
type Props={params:Promise<{kind:string}>;searchParams:Promise<{edit?:string;error?:string;ok?:string}>};
export default async function Content({params,searchParams}:Props){
 await requireRole(['owner','editor']);
 const {kind}=await params;if(!isKind(kind))notFound();
 const query=await searchParams;
 const mediaFields=['mediaId','beforeId','afterId'];
 const [rows,entry,media]=await Promise.all([
  records(kind).findMany({orderBy:{updatedAt:'desc'},take:300}),
  query.edit?records(kind).findUnique({where:{id:query.edit}}):null,
  kind==='doctor'||kind==='case'?records('media').findMany({orderBy:{title:'asc'},take:300}):[]
 ]);
 const current=catalog[kind];
 const url='/admin/content/'+kind;
 return <div className="stack">
  <h1>{current.label}</h1><nav className="admin-nav" aria-label="Разделы контента">{Object.entries(catalog).map(([key,item])=><Link key={key} href={'/admin/content/'+key} aria-current={key===kind?'page':undefined}>{item.label}</Link>)}</nav>
  {query.error&&<p role="alert">{messages[query.error]||'Не удалось выполнить действие.'}</p>}{query.ok&&<p role="status">{query.ok==='deleted'?'Запись удалена.':'Запись сохранена.'}</p>}
  <div className="data-table"><table><thead><tr><th>Название</th><th>Статус</th><th>Действия</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{row.title}</td><td>{row.status==='draft'?'Черновик':'Опубликовано в демо'}</td><td><Link href={url+'?edit='+row.id+'#editor'}>Изменить</Link> · <Link href={url+'/preview/'+row.id}>Предпросмотр</Link></td></tr>)}</tbody></table></div>
  {!rows.length&&<p>Записей пока нет.</p>}
  <section className="stack" id="editor">
   <h2>{entry?'Редактирование':'Новая запись'}</h2>{entry&&<Link className="text-link" href={url+'#editor'}>Добавить новую запись</Link>}
   <form className="panel stack" key={entry?.id||'new'} action={saveEntry}>
    <input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={entry?.id||''}/>
    <label>Адрес записи<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={90} defaultValue={entry?.slug} placeholder="latin-address"/></label>
    <label>Заголовок<input name="title" required maxLength={160} defaultValue={entry?.title}/></label><label>Краткое описание<textarea name="summary" required maxLength={350} defaultValue={entry?.summary}/></label>
    {kind==='media'&&<label>Загрузить фото до 4 МБ<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/avif"/>{entry?.url==='uploaded'&&<small>Фотография уже загружена.</small>}</label>}
    {current.fields.map(field=>{
     const value=entry?.[field as keyof Entry];
     if(field==='body')return <label key={field}>{fieldLabels[field]}<textarea name={field} rows={7} maxLength={16000} defaultValue={String(value??'')}/></label>;
     if(field==='consent')return <label className="check" key={field}><input type="checkbox" name={field} defaultChecked={Boolean(value)}/>{fieldLabels[field]}</label>;
     if(mediaFields.includes(field))return <label key={field}>{fieldLabels[field]}<select name={field} defaultValue={String(value??'')}><option value="">Без фотографии</option>{media.filter(item=>item.url&&!item.url.endsWith('.pdf')).map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></label>;
     return <label key={field}>{fieldLabels[field]}<input name={field} type={field==='amount'?'number':'text'} min={field==='amount'?0:undefined} max={field==='amount'?99999999:undefined} required={field==='amount'||field==='rights'} defaultValue={value==='uploaded'?'':Array.isArray(value)?value.join(', '):String(value??'')}/></label>;
    })}
    <label>Статус<select name="status" defaultValue={entry?.status||'draft'}><option value="draft">Черновик</option><option value="published">Опубликовано в демо</option></select></label>
    <button className="button">Сохранить</button>
   </form>
   {entry&&<form action={deleteEntry} className="panel stack"><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={entry.id}/><label className="check"><input type="checkbox" name="confirm" required/>Подтверждаю удаление записи</label><button className="button outline">Удалить</button></form>}
  </section>
 </div>;
}