import type { NextConfig } from "next";
import webpack from "webpack";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: [
    "@saas-monorepo/ui",
    "@saas-monorepo/core",
    "@saas-monorepo/auth",
    "@saas-monorepo/database",
  ],
  env: {
    NEXT_PUBLIC_TENANT_TYPE: "FARM",
    NEXT_PUBLIC_APP_NAME: "Farm Management System",
  },
  reactStrictMode: true,
  pageExtensions: ["tsx", "ts", "jsx", "js"],
  webpack: (config) => {
    // Fallbacks for Node built-ins in browser
    config.resolve.fallback = {
      fs: false,
      path: false,
      crypto: false,
      async_hooks: false,
      child_process: false,
      ...config.resolve.fallback,
    };

    // Ignore node: scheme imports
    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^node:(crypto|async_hooks|child_process)$/ })
    );

    // Fix Prisma/browser fields
    config.resolve.mainFields = ["main", "module"];

    return config;
  },
};

export default nextConfig;
