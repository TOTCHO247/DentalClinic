import Link from 'next/link';
import { Brand } from './header';
import { clinic } from '@/lib/content';
export function Footer() {
 return <footer className="footer"><div className="wrap">
  <div className="footer-grid"><div><Brand subtitle="СТОМАТОЛОГИЧЕСКАЯ КЛИНИКА"/><p>Стоматологическая клиника в Дербенте</p></div>
  <nav aria-label="О клинике"><Link href="/about">О клинике</Link><Link href="/cases">Клинические случаи</Link><Link href="/reviews">Отзывы</Link><Link href="/documents">Документы</Link></nav>
  <nav aria-label="Юридическая информация"><Link href="/privacy">Конфиденциальность</Link><Link href="/consent">Согласие на обработку данных</Link><span>{clinic.legal}</span><span>ИНН 0553003050 · ОГРН 1200500003054</span></nav></div>
  <div className="footnote"><span>© Три Дантиста Плюс</span><span>Демонстрационная версия</span></div>
 </div></footer>;
}
