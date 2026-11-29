import type { MetadataRoute } from 'next';
import { getServerConfig } from '@backend/config/env';
import { getCategoriesTree, loadAllProductSummaries } from '@backend/modules/catalog/catalogService';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getServerConfig().siteUrl;
  const [{ allFlat }, products] = await Promise.all([
    getCategoriesTree(),
    loadAllProductSummaries()
  ]);

  // Only index categories & products that carry real value (active products > 0) per CZĘŚĆ 17!
  const nonEmptyCategories = allFlat.filter((c) => c.productCount > 0);

  return [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: 'hourly', priority: 1.0 },
    { url: `${baseUrl}/szukaj`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    ...nonEmptyCategories.map((c) => ({
      url: `${baseUrl}/kategoria/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8
    })),
    ...products.map((p) => ({
      url: `${baseUrl}/produkt/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: 'hourly' as const,
      priority: 0.9
    }))
  ];
}
