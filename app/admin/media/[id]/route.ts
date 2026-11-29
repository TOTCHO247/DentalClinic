import { db } from '@/lib/db';
import { who } from '@/lib/security';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const user=await who();
 if(!user||user.role==='receptionist')return new Response(null,{status:404});
 const {id}=await params;
 const asset=await db.mediaAsset.findUnique({where:{mediaId:id},select:{bytes:true}});
 if(!asset)return new Response(null,{status:404});
 return new Response(Buffer.from(asset.bytes),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store'}});
}