// Database client with multi-schema support
import { PrismaClient } from './generated/client';

// Create a singleton Prisma client instance
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Export Prisma client for direct use
export { PrismaClient } from './generated/client';

// Helper function to get Prisma client for specific schema context
export function getPrismaForSchema(schema: 'ppe' | 'farm' | 'shared') {
  return prisma;
  // Note: Prisma will automatically route queries to correct schema
  // based on the @@schema annotations in the schema file
}
