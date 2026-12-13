import { defineDocs } from 'fumadocs-mdx/macro';
import { loader } from 'fumadocs-core/source';
import { docsSchema } from '../../lib/docs-schema';
import { i18n, plannedLocales } from '../../lib/i18n';
import { docsUrl, getVersion } from '../../lib/versions.mjs';

const docs = defineDocs({ dir: 'content/docs', docs: { schema: docsSchema, async: true } });

const published = new Set<string>(i18n.languages);
const knownLocales = new Set<string>([...published, ...plannedLocales]);
const { files } = docs.toFumadocsSource();
const publicFiles = files.filter(({ path }) => {
  const locale = /\.([^.\/]+)\.(?:mdx?|json|yaml)$/u.exec(path)?.[1];
  if (!locale || !knownLocales.has(locale)) return true;
  const owner = getVersion(path.split('/', 1)[0]);
  return published.has(locale) && (!owner || owner.locales.includes(locale));
});

export const source = loader({
  baseUrl: '/docs',
  source: { files: publicFiles },
  i18n: { ...i18n, fallbackLanguage: null },
  url: (slugs, locale) => docsUrl(slugs, locale),
});
