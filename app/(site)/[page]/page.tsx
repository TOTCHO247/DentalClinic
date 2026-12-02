import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Clock3, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { clinic } from '@/lib/content';
import { mediaUrl, localMedia, paragraphs, published, publishedClinicPhotos } from '@/lib/cms';
import { InnerHead, PageSchema, Empty } from '@/components/inner';
import { Equipment } from '@/components/equipment';
import { Comparison } from '@/components/comparison';
import { Callback } from '@/components/callback';
import { ClinicMap } from '@/components/clinic-map';
import { DoctorGallery } from '@/components/doctor-gallery';
import { ClinicTeamPhoto } from '@/components/clinic-team-photo';
import { dbEnabled } from '@/lib/db';
import { hasSecret } from '@/lib/security';

export const dynamic='force-dynamic';
const pages={
 doctors:['Врачи клиники','Команда стоматологии «Три Дантиста Плюс» в Дербенте.'],
 technology:['Технологии','КТ Hyperion X9 Pro, стоматологический микроскоп и цифровое сканирование.'],
 prices:['Цены и условия оплаты','Стоимость стоматологических услуг и информация об оплате.'],
 cases:['Клинические случаи','Материалы о лечении, согласованные к публикации.'],
 reviews:['Отзывы','Отзывы пациентов, согласованные к публикации.'],
 about:['О клинике','Стоматология «Три Дантиста Плюс» на Шоссейной, 23 в Дербенте.'],
 contacts:['Контакты','Шоссейная, 23, Дербент. Два телефона и режим работы клиники.'],
 documents:['Документы','Реквизиты и документы стоматологической клиники.'],
 privacy:['Конфиденциальность','Информация об обработке данных в демонстрационной версии.'],
 consent:['Согласие на обработку данных','Условия для демонстрационной формы обратной связи.']
} as const;
type Page=keyof typeof pages;
type Props={params:Promise<{page:string}>};
function isPage(name:string):name is Page{return Object.hasOwn(pages,name);}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {page}=await params;if(!isPage(page))notFound();
 return {title:pages[page][0],description:pages[page][1],alternates:{canonical:'/'+page}};
}
export default async function GeneralPage({params}:Props){
 const {page}=await params;if(!isPage(page))notFound();
 const [title,description]=pages[page];
 const photos=page==='technology'?await publishedClinicPhotos():{};
 return <><PageSchema title={title} path={'/'+page}/><InnerHead title={title} description={description}/>{page==='technology'?<section className="dark section"><div className="wrap"><Equipment link={false} photos={[photos['clinic-ct'],photos['clinic-microscope'],photos['clinic-scanner']]}/><p className="more-tech">В клинике также применяются пьезохирургия и оборудование для отбеливания. Возможность применения определяет врач.</p></div></section>:<section className="wrap section"><PageBody page={page}/></section>}</>;
}

function Requisites(){return <div className="prose"><p>{clinic.legal}<br/>ИНН 0553003050 · КПП 055301001 · ОГРН 1200500003054</p><p>Юридический адрес<br/>{clinic.legalAddress}</p><p>Адрес клиники<br/>{clinic.address}</p></div>;}
async function PageBody({page}:{page:Exclude<Page,'technology'>|Page}){
 switch(page){
  case 'contacts':return <div className="content-grid"><div className="stack">
   <div className="panel stack"><h2><span>На Шоссейной, 23</span></h2><p><MapPin size={17}/> {clinic.address}</p><p><Clock3 size={17}/> {clinic.hours}</p>{clinic.phones.map(p=><p key={p.value}><Phone size={17}/> <a href={'tel:'+p.value}>{p.label}</a>{process.env.ENABLE_WHATSAPP!=='false'&&<> · <a href={'https://wa.me/'+p.value.slice(1)} rel="noreferrer" aria-label={'Написать в WhatsApp на '+p.label}>WhatsApp</a></>}</p>)}<a className="text-link" href={clinic.map} rel="noreferrer">Открыть в Яндекс Картах <ArrowUpRight size={17}/></a></div>
   <ClinicMap/>
  </div><Callback enabled={process.env.DEMO_CALLBACKS==='true'&&dbEnabled()&&hasSecret()}/></div>;
  case 'doctors':{
   const [rows,photos]=await Promise.all([published('doctor'),publishedClinicPhotos()]);
   const team=photos['clinic-team'];
   return <div className="stack">{team&&<ClinicTeamPhoto photo={team}/>}
    {rows.length?<DoctorGallery doctors={rows} media={await published('media')}/>:<Empty>В клинике работают восемь врачей. Профили с фотографиями и сведениями о квалификации готовятся к публикации.</Empty>}
   </div>;
  }
  case 'prices':{
   const rows=await published('price');
   return <div className="prose">{rows.length?<div className="data-table"><table><thead><tr><th>Услуга</th><th>Цена</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{row.title}<br/>{row.summary}</td><td>{new Intl.NumberFormat('ru',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(row.amount??0)}</td></tr>)}</tbody></table></div>:<p>Прайс-лист готовится к публикации.</p>}<p>Актуальную стоимость услуг и условия оплаты уточняйте у администратора.</p><Link className="button" href="/contacts">Связаться с клиникой <ArrowUpRight size={17}/></Link></div>;
  }
  case 'cases':{
   const [rows,media]=await Promise.all([published('case'),published('media')]);
   return rows.length?<div className="stack">{rows.map(row=>{const before=mediaUrl(media,row.beforeId);const after=mediaUrl(media,row.afterId);return <article key={row.id} className="panel prose"><h2>{row.title}</h2><p>{row.summary}</p>{paragraphs(row.body).map((t,i)=><p key={i}>{t}</p>)}{before&&after&&<Comparison before={before} after={after}/>}</article>;})}</div>:<Empty>Раздел будет пополняться материалами после получения разрешений на публикацию.</Empty>;
  }
  case 'reviews':{
   const rows=await published('review');
   return rows.length?<div className="stack">{rows.map(row=><article key={row.id} className="panel prose"><h2>{row.title}</h2><p>{row.summary}</p>{paragraphs(row.body).map((t,i)=><p key={i}>{t}</p>)}</article>)}</div>:<Empty>Отзывы появятся после согласования публикации.</Empty>;
  }
  case 'about':{
   const articles=await published('article');
   return <div className="prose"><p>«Три Дантиста Плюс» — стоматологическая клиника в Дербенте. В клинике восемь врачей, шесть лечебных кабинетов и кабинет компьютерной томографии.</p><p><Link href="/services">Услуги</Link> · <Link href="/doctors">Команда</Link> · <Link href="/technology">Технологии</Link></p>{articles.length>0&&<><h2>Статьи</h2><ul>{articles.map(row=><li key={row.id}><Link href={'/articles/'+row.slug}>{row.title}</Link></li>)}</ul></>}</div>;
  }
  case 'documents':{
   const docs=await published('document');
   return <><Requisites/>{docs.length?<div className="stack">{docs.map(row=><article className="prose" key={row.id}><h2>{row.title}</h2><p>{row.summary}</p>{paragraphs(row.body).map((t,i)=><p key={i}>{t}</p>)}{row.url&&localMedia(row.url)&&<a href={row.url}>Открыть документ</a>}</article>)}</div>:<p>Лицензия и документы готовятся к публикации.</p>}</>;
  }
  case 'privacy':return <div className="prose"><p>Это демонстрационная версия сайта. Перед использованием формы убедитесь, что вводите тестовый номер из подсказки.</p><p>Демонстрационная форма сохраняет технический идентификатор для проверки повторных отправок, источник из заданного перечня, время и статус обращения. Телефон в базе обращений не хранится.</p><p>Утверждённая политика клиники требуется перед публичным запуском.</p></div>;
  case 'consent':return <div className="prose"><p>Форма предназначена для проверки демонстрационного сценария с указанным в ней тестовым номером. Отмечая поле согласия, вы подтверждаете, что используете тестовые данные.</p><p>Согласие для реальных обращений требует отдельного утверждения клиникой.</p></div>;
  default:return null;
 }
}