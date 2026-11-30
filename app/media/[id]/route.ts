import { db, dbEnabled } from '@/lib/db';
import { clinicPhotoSlugs } from '@/lib/cms';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 if(!dbEnabled())return new Response(null,{status:404});
 const {id}=await params;
 const media=await db.media.findFirst({where:{id,status:'published',url:'uploaded',rights:{not:''},OR:[
  {slug:{in:[...clinicPhotoSlugs]}},
  {doctors:{some:{status:'published'}}},
  {beforeFor:{some:{status:'published',consent:true}}},
  {afterFor:{some:{status:'published',consent:true}}}
 ]},select:{asset:{select:{bytes:true}}}});
 if(!media?.asset)return new Response(null,{status:404});
 return new Response(Buffer.from(media.asset.bytes),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store'}});
}