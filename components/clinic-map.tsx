'use client';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { clinic } from '@/lib/content';

export function ClinicMap() {
 const [open,setOpen]=useState(false);
 return <div className="map-card">
  {open?<iframe title="Клиника на Яндекс Картах" src="https://yandex.ru/map-widget/v1/?oid=52212421735&ol=biz&z=16" loading="lazy" referrerPolicy="no-referrer"/>:
   <><MapPin size={32}/><strong>{clinic.address}</strong><button type="button" className="button outline" onClick={()=>setOpen(true)}>Загрузить карту</button></>}
 </div>;
}