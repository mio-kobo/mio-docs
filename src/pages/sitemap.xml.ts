import { getVersion } from '@/lib/versions.mjs';
import { canonicalPath, siteUrl } from '@/lib/seo';
import { releasePlan } from '@/lib/releases.mjs';
import { seriesReleasePages } from '../components/series-release';
import { source } from '../lib/source';

export function GET() {
  const paths = ['/', '/download', '/docs/versions'];
  if (releasePlan.mode !== 'prepared') {
    paths.push('/releases/2.0.0', '/releases/2.0.0/migration', '/download/2.0.0');
    paths.push(...seriesReleasePages.map(page => page.path));
  }
  for (const page of source.getPages()) {
    const version = getVersion(page.slugs[0]);
    if (version && ['Stable', 'Legacy'].includes(version.status) && page.locale && version.locales.includes(page.locale)) {
      paths.push(page.url);
    }
  }
  const urls = [...new Set(paths.map(path => new URL(canonicalPath(path), siteUrl).href))]
    .map(url => `<url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
