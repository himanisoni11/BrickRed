// Manual type definitions for database package
// This is needed because we disabled DTS generation due to Prisma syntax issues

export * from './src/generated/client';
export { prisma, PrismaClient, getPrismaForSchema } from './src/client';
