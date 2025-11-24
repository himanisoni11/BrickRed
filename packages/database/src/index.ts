// Re-export only Prisma types and client
// DO NOT re-export from './generated/client' as it includes browser code
export { prisma, getPrismaForSchema, PrismaClient } from './client';

// Re-export Prisma types for convenience
export type { Prisma } from './generated/client';

// Re-export all Prisma model types and enums
export * from './generated/client';
