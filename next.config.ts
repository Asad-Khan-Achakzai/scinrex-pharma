import type { NextConfig } from 'next';

import { buildSecurityHeaders } from './src/lib/config/security-headers.ts';
import { includeDrafts, isProductionBuild } from './src/lib/config/site.ts';
import { buildRedirects, loadRedirectInputs } from './src/lib/content/redirects.ts';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  images: {
    // AVIF first, WebP as the fallback; the original format is served to older browsers.
    formats: ['image/avif', 'image/webp'],
    qualities: [75],
    // Optimised images are cached for 31 days. Replace an image by changing its file name.
    minimumCacheTTL: 2678400,
    localPatterns: [{ pathname: '/images/**', search: '' }],
  },

  // The contact action checks the submitted product against the content files at run time.
  outputFileTracingIncludes: {
    '/contact': ['./content/**/*.json'],
  },

  /**
   * Permanent QR links (/q/<id>) and renamed product addresses.
   * On Vercel these are deployed as CDN routing rules: no page or function runs.
   */
  async redirects() {
    const { products, legacy } = loadRedirectInputs();
    return buildRedirects(products, legacy, { includeDrafts: includeDrafts() });
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: buildSecurityHeaders({
          isDev: process.env.NODE_ENV === 'development',
          isDeployed: Boolean(process.env.VERCEL),
          isProduction: isProductionBuild(),
          cspMode: process.env.CSP_MODE === 'report-only' ? 'report-only' : 'enforce',
        }),
      },
    ];
  },
};

export default nextConfig;
