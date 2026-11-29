import Image from 'next/image';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {mediaUrl,type Entry} from '@/lib/cms';

export function DoctorGallery({doctors,media}:{doctors:Entry[];media:Entry[]}){
 return <div className="doctor-gallery">{doctors.map(doctor=>{
  const url=mediaUrl(media,doctor.mediaId);
  return <Link href={'/doctors/'+doctor.slug} className="doctor-card" key={doctor.id}>
   {url&&<figure><Image src={url} alt="" fill sizes="(max-width: 670px) 90vw, 33vw" unoptimized/></figure>}
   <div><h3>{doctor.title}</h3><p>{doctor.summary}</p><ArrowUpRight size={20}/></div>
  </Link>;
 })}</div>;
}