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
    NEXT_PUBLIC_TENANT_TYPE: "PPE",
    NEXT_PUBLIC_APP_NAME: "PPE Safety Management",
  },
  reactStrictMode: true,
  pageExtensions: ["tsx", "ts", "jsx", "js"],
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      path: false,
      crypto: false,
      async_hooks: false,
      child_process: false,
      ...config.resolve.fallback,
    };

    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^node:(crypto|child_process|async_hooks)$/ })
    );

    return config;
  },
};

export default nextConfig;
