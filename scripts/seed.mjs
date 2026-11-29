import { randomBytes, scryptSync } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
try{process.loadEnvFile();}catch(error){if(error.code!=='ENOENT')throw error;}
const db=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
try {
 const [role='owner']=process.argv.slice(2);
 const email=process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
 const password=process.env.SEED_ADMIN_PASSWORD;
 if(!['owner','editor','receptionist'].includes(role)||!email||!/^\S+@\S+\.\S+$/.test(email)||!password||password.length<12||password.length>160||password!==password.trim()){
  throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (12–160 characters) and choose owner, editor or receptionist.');
 }
 if(await db.user.findUnique({where:{email},select:{id:true}}))throw new Error('Account already exists. Choose a different address.');
 const salt=randomBytes(16).toString('hex');
 const passwordHash=salt+':'+scryptSync(password,salt,64).toString('hex');
 await db.user.create({data:{email,passwordHash,role}});
 console.log('Account created for role',role);
}finally{await db.$disconnect();}