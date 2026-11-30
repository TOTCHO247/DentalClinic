import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource/pt-serif/cyrillic-400.css';
import '@fontsource/pt-serif/cyrillic-400-italic.css';
import './style.css';

export const metadata: Metadata = {
 metadataBase: new URL(process.env.SITE_ORIGIN || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:3000')),
 title:{default:'Три Дантиста Плюс — стоматология в Дербенте',template:'%s | Три Дантиста Плюс'},
 description:'Стоматология в Дербенте. Имплантация, ортопедия, ортодонтия и КТ-диагностика. Шоссейная, 23. Ежедневно с 09:00 до 18:00.',
 robots:{index:false,follow:false},
 verification:{google:process.env.GOOGLE_VERIFICATION,yandex:process.env.YANDEX_VERIFICATION},
 openGraph:{type:'website',locale:'ru_RU',siteName:'Три Дантиста Плюс',images:[{url:'/visual/clinic-emblem.webp',alt:'Логотип клиники Три Дантиста Плюс'}]}
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="ru"><body>{children}</body></html>;
}