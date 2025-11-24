import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: [
    '@saas-monorepo/ui',
    '@saas-monorepo/core',
    '@saas-monorepo/auth',
    '@saas-monorepo/database',
  ],
  env: {
    NEXT_PUBLIC_TENANT_TYPE: 'FARM',
    NEXT_PUBLIC_APP_NAME: 'Farm Management System',
  },
  reactStrictMode: true,
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  webpack: (config, { isServer }) => {
    config.resolve.fallback = { fs: false, path: false };
    
    // Fix Prisma: use only main/module fields, ignore browser field
    config.resolve.mainFields = ['main', 'module'];
    
    return config;
  },
};

export default nextConfig;
