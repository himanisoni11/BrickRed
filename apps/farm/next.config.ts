import type { NextConfig } from "next";
import webpack from "webpack";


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
  webpack: (config, { isServer, webpack }) => {
    config.resolve.fallback = {
      fs: false,
      path: false,
      "node:async_hooks": false,
      "async_hooks": false,
      // Add fallback for child_process
      "node:child_process": false,
      "child_process": false,
    };

    // Fix for node: scheme imports
    config.resolve.alias = {
      ...config.resolve.alias,
      'node:async_hooks': false,
      // Alias for child_process
      'node:child_process': false,
    };

    // Add fallback for crypto
    config.resolve.fallback = {
      ...config.resolve.fallback,
      "node:crypto": false,
      "crypto": false,
    };

    // Alias for crypto
    config.resolve.alias = {
      ...config.resolve.alias,
      'node:crypto': false,
    };

    // Ignore node:async_hooks
    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^node:async_hooks$/ })
    );

    // Ignore node:child_process
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /^node:child_process$/,
      })
    );

    // Fix Prisma: use only main/module fields, ignore browser field
    config.resolve.mainFields = ['main', 'module'];

    return config;
  },
};

export default nextConfig;
