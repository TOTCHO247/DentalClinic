import Image from 'next/image';
import type { ClinicPhoto } from '@/lib/cms';

export function ClinicTeamPhoto({photo}:{photo:ClinicPhoto}) {
 return <figure className="clinic-team-photo">
  <Image src={photo.src} alt={photo.alt} width={1100} height={660} unoptimized/>
 </figure>;
}
