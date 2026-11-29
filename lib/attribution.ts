export const sources=['direct','yandex','google','vk','referral','other'] as const;
export function attribution(input:URLSearchParams,allowedCampaigns:string[]=[]){
 const source=input.get('utm_source')?.toLowerCase();
 const campaign=input.get('utm_campaign');
 return {source:sources.find(item=>item===source)||'direct',campaign:campaign&&allowedCampaigns.includes(campaign)&&/^[a-z][a-z0-9_-]{1,35}$/.test(campaign)&&!/[0-9]{5}/.test(campaign)?campaign:null};
}
export function safeLanding(path?:string|null){
 return path&&/^\/(?:services(?:\/[a-z-]+)?|contacts|technology|prices|about)?$/.test(path)&&path.length<80?path:'/';
}