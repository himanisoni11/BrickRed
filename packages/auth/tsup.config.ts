import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    lib: 'src/lib/index.ts',
    components: 'src/components/index.ts',
    types: 'src/types/index.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ['react', 'next-auth', 'next', '@saas-monorepo/database', '@saas-monorepo/core'],
  esbuildOptions: (options) => {
    options.jsx = 'automatic';
  },
});
