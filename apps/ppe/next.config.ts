import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // Skip ESLint during builds
  },
  // Transpile workspace packages to fix React module resolution in monorepo
  transpilePackages: [
    '@saas-monorepo/ui',
    '@saas-monorepo/core',
    '@saas-monorepo/auth',
    '@saas-monorepo/database',
  ],
  env: {
    NEXT_PUBLIC_TENANT_TYPE: 'PPE',
    NEXT_PUBLIC_APP_NAME: 'PPE Safety Management',
  },
  reactStrictMode: true,
  // Ensure pages directory is used
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  // Webpack configuration for monorepo
  webpack: (config) => {
    config.resolve.fallback = { fs: false, path: false };
    return config;
  },
};

export default nextConfig;
