import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { clinic } from '@/lib/content';

export function MobileContactBar() {
 const phone=clinic.phones[0].value;
 return <nav className="mobile-contact-bar" aria-label="Быстрая связь с клиникой">
  <a href={'tel:'+phone}><Phone size={19} aria-hidden="true"/><span>Позвонить</span></a>
  {process.env.ENABLE_WHATSAPP!=='false'&&<a href={'https://wa.me/'+phone.slice(1)} rel="noreferrer"><MessageCircle size={19} aria-hidden="true"/><span>Написать</span></a>}
  <a href={clinic.route} rel="noreferrer"><MapPin size={19} aria-hidden="true"/><span>Маршрут</span></a>
 </nav>;
}
