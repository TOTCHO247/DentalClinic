import { clinic } from '@/lib/content';
export function BrandSchema(){
 const origin=process.env.SITE_ORIGIN||'http://localhost:3000';
 const data={'@context':'https://schema.org','@type':['Dentist','MedicalClinic'],name:clinic.name,legalName:clinic.legal,url:new URL('/',origin).href,telephone:clinic.phones.map(phone=>phone.value),address:{'@type':'PostalAddress',streetAddress:'Шоссейная, 23',addressLocality:'Дербент',addressRegion:'Республика Дагестан',addressCountry:'RU'},openingHoursSpecification:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'09:00',closes:'18:00'}};
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}