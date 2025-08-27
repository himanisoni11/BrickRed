/* eslint @typescript-eslint/no-var-requires: "off" */
const { i18n } = require('./next-i18next.config');
const { withSentryConfig } = require('@sentry/nextjs');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false, // ⚡ stop Next from generating sourcemaps by default
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'brickredsys.com' },
      { protocol: 'https', hostname: 'files.stripe.com' },
    ],
  },
  i18n,
  eslint: {
    ignoreDuringBuilds: true,
  },
  rewrites: async () => [
    { source: '/.well-known/saml.cer', destination: '/api/well-known/saml.cer' },
    { source: '/.well-known/saml-configuration', destination: '/well-known/saml-configuration' },
  ],
  async headers() {
    return [
      {
        source: '/(.*?)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains;' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Forwarded-Host', value: 'cusadev.azurewebsites.net' },
        ],
      },
      {
        source: '/api/login/signin',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
    ];
  },
};

// ⚡ Tell Sentry not to mess with source maps locally
const sentryWebpackPluginOptions = {
  silent: true,
  hideSourceMaps: true,
  disable: process.env.NODE_ENV !== 'production', // only run Sentry in prod builds
};

module.exports = withSentryConfig(nextConfig, sentryWebpackPluginOptions);
