import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { MobileContactBar } from '@/components/mobile-contact-bar';
import { Attribution } from '@/components/attribution';
export default function SiteLayout({children}:{children:React.ReactNode}) {
 return <div className="site-shell"><Header showWhatsApp={process.env.ENABLE_WHATSAPP!=='false'}/><main id="main">{children}</main><Footer/><Attribution campaigns={(process.env.ALLOWED_CAMPAIGNS||'').split(',').filter(Boolean)} id={process.env.YANDEX_METRIKA_ID}/><MobileContactBar/></div>;
}
