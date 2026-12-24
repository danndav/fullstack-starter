import type { NextConfig } from 'next';

// Where the backend runs. Read when `next dev` / `next build` starts, so set it before building for production.
const apiUrl = (process.env.API_URL ?? 'http://localhost:3005').replace(/\/$/, '');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // The browser calls /api/* on this site and Next forwards it to the backend's /api/v1/*.
  // Same origin means the httpOnly auth cookie just works: no CORS, no third-party cookie rules.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/v1/:path*` }];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
