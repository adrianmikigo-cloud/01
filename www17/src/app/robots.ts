import type { MetadataRoute } from 'next';
import { getServerConfig } from '@backend/config/env';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getServerConfig().siteUrl;
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/produkt/', '/kategoria/', '/marka/', '/szukaj'],
        disallow: ['/admin', '/api/', '/go/', '/przekierowanie-demo']
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
