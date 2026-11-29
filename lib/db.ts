import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const globalDb=globalThis as typeof globalThis & {clinicDb?:PrismaClient};
export const db=globalDb.clinicDb ?? new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
if(process.env.NODE_ENV!=='production') globalDb.clinicDb=db;
export const dbEnabled=()=>Boolean(process.env.DATABASE_URL);