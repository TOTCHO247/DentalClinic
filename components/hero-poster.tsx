import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';

const mobileFile=join(process.cwd(),'public','visual','implant-mobile.webp');
const mobilePoster='data:image/webp;base64,'+readFileSync(mobileFile).toString('base64');

export function HeroPoster(){
 return <picture>
  <source media="(max-width: 670px)" srcSet={mobilePoster}/>
  <Image src="/visual/implant.webp" alt="Керамическая коронка, абатмент и титановый имплантат" fill loading="eager" fetchPriority="high" sizes="56vw"/>
 </picture>;
}