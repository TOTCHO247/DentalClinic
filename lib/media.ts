import sharp from 'sharp';

export const maxPhotoBytes=4*1024*1024;
export async function preparePhoto(photo:File){
 if(photo.size>maxPhotoBytes||!['image/jpeg','image/png','image/webp','image/avif'].includes(photo.type))throw new Error('Invalid photo');
 const pipeline=sharp(Buffer.from(await photo.arrayBuffer()),{limitInputPixels:20_000_000});
 const meta=await pipeline.metadata();
 if(!['jpeg','png','webp','heif'].includes(meta.format||'')||(meta.pages||1)>1)throw new Error('Invalid photo');
 return new Uint8Array(await pipeline.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer());
}