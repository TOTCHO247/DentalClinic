import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Attribution } from '@/components/attribution';
export default function SiteLayout({children}:{children:React.ReactNode}) {
 return <><Header/><main id="main">{children}</main><Footer/><Attribution campaigns={(process.env.ALLOWED_CAMPAIGNS||'').split(',').filter(Boolean)} id={process.env.YANDEX_METRIKA_ID}/></>;
}