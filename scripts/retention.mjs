import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
try{process.loadEnvFile?.();}catch(error){if(error.code!=='ENOENT')throw error;}
const retention=Number(process.env.LEAD_RETENTION_DAYS??30);
if(!Number.isInteger(retention)||retention<1||retention>365)throw new Error('LEAD_RETENTION_DAYS must be between 1 and 365.');
const db=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
try{
 const now=new Date();
 const cutoff=new Date(now.getTime()-retention*86400000);
 const [leads,sessions,limits]=await db.$transaction([
  db.lead.deleteMany({where:{demo:true,createdAt:{lt:cutoff}}}),
  db.session.deleteMany({where:{expiresAt:{lt:now}}}),
  db.rateLimit.deleteMany({where:{expiresAt:{lt:now}}})
 ]);
 console.log({leads:leads.count,sessions:sessions.count,limits:limits.count});
}finally{await db.$disconnect();}