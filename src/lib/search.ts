import { createSearchAPI } from 'fumadocs-core/search/server';
import { canonicalPath } from '@/lib/seo';
import { getVersion } from '@/lib/versions.mjs';
import { source } from './source';

const search = createSearchAPI('advanced', {
  localeFilter: true,
  async indexes() {
    return Promise.all(source.getPages().flatMap(page => {
      const version = getVersion(page.slugs[0]);
      if (!version || !page.locale || !version.locales.includes(page.locale)) return [];
      return [page.data.structuredData().then(structuredData => ({
        id: page.url,
        title: page.data.title,
        description: page.data.description,
        url: canonicalPath(page.url),
        structuredData,
        tag: version.id,
        locale: page.locale,
        breadcrumbs: [`V${version.version} · ${version.status}`, page.data.title],
      }))];
    }));
  },
});

export const GET = search.staticGET;
