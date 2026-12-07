import type { MetadataRoute } from 'next';

import { isProductionBuild } from '@/lib/config/site';
import { absoluteUrl } from '@/lib/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  if (!isProductionBuild()) {
    return {
      rules: { userAgent: '*', disallow: '/' },
    };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/q/'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
