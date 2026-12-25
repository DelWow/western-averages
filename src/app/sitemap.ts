import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/subject', '/sqct', '/about', '/privacy', '/contact'].map(
    path => ({ url: siteUrl + path }),
  );
}
