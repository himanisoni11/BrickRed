import type { NextConfig } from "next";
import webpack from "webpack";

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
  webpack: (config, { webpack }) => {
    // Add fallback for crypto
    config.resolve.fallback = {
      fs: false,
      path: false,
      "node:async_hooks": false,
      "async_hooks": false,
      "node:crypto": false,
      "crypto": false,
    };

    // Add fallback for child_process
    config.resolve.fallback = {
      ...config.resolve.fallback,
      "node:child_process": false,
      "child_process": false,
    };

    // Alias for async_hooks
    config.resolve.alias = {
      ...config.resolve.alias,
      'node:async_hooks': false,
      'node:child_process': false,
      'node:crypto': false,
    };

    // Ignore node:child_process
    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^node:child_process$/ })
    );

    // Ignore node:crypto
    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^node:crypto$/ })
    );

    return config;
  },
};

export default nextConfig;
