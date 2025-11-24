import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  external: [
    'react',
    'react-dom',
    'next',
    'next-auth',
    'swr',
    'next-i18next',
    'i18next',
    'i18next-fs-backend',
    'next-themes',
    '@prisma/client',
    '@saas-monorepo/database',
  ],

  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
});
