import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'parse5';
import { defaultVersion, getVersion } from '../lib/versions.mjs';
import { i18n, plannedLocales } from '../lib/i18n.ts';

const root = resolve('.');
const dist = resolve('dist');
const walk = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  const file = join(directory, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});
const bytes = file => readFileSync(join(dist, file));
const hash = data => createHash('sha256').update(data).digest('hex');
const published = new Set(i18n.languages);
const knownLocales = new Set([...published, ...plannedLocales]);
const origin = process.env.MIO_DOCS_SITE_URL || 'https://mio.kaelexvp.cc';
const sections = /^(getting-started|learn|reference|kiso|tooling|internals)(\/|$)/u;
const docs = join(root, 'content/docs');
const localizedDocs = walk(docs).filter(file => /\.mdx?$/u.test(file)).flatMap(file => {
  const path = relative(docs, file).replace(/\.mdx?$/u, '');
  const version = getVersion(path.split('/', 1)[0]);
  const suffix = /\.([^.\/]+)$/u.exec(path);
  const locale = suffix && knownLocales.has(suffix[1]) ? suffix[1] : 'zh-CN';
  if (!published.has(locale) || (version && !version.locales.includes(locale))) return [];
  const name = suffix && knownLocales.has(suffix[1]) ? path.slice(0, suffix.index) : path;
  const slug = name.replace(/(?:^|\/)index$/u, '').replace(/\/$/u, '');
  return [{ slug, locale }];
});

function inspect(node, summary) {
  const attrs = Object.fromEntries(node.attrs?.map(({ name, value }) => [name, value]) ?? []);
  if (attrs.id) summary.ids.add(attrs.id);
  if (node.tagName === 'h1') summary.heading = true;
  if (attrs.name === 'robots') summary.robots = attrs.content;
  for (const key of ['href', 'src', 'component-url', 'renderer-url']) {
    if (attrs[key] && !(node.tagName === 'link' && attrs.rel === 'canonical')) summary.links.add(attrs[key]);
  }
  for (const child of node.childNodes ?? []) inspect(child, summary);
}

const pages = new Map();
for (const file of walk(dist).filter(file => file.endsWith('.html'))) {
  const path = relative(dist, file);
  const summary = { ids: new Set(), links: new Set(), robots: '', heading: false };
  inspect(parse(readFileSync(file, 'utf8')), summary);
  pages.set(path, summary);
}
const routes = new Set(['', 'download', 'download/2.0.0', 'releases/2.0.0', 'releases/2.0.0/migration', 'download/2.1.2', 'releases/2.1.2', 'releases/2.1.2/migration', 'download/2.2.0', 'releases/2.2.0', 'releases/2.2.0/migration', 'docs', 'zh-CN/docs']);
for (const { slug, locale } of localizedDocs) {
  if (locale === 'zh-CN') {
    routes.add('docs/' + slug);
    routes.add('zh-CN/docs/' + slug);
    if (slug.startsWith(defaultVersion + '/')) {
      const legacy = slug.slice(defaultVersion.length + 1);
      if (sections.test(legacy)) {
        routes.add('docs/' + legacy);
        routes.add('zh-CN/docs/' + legacy);
      }
    }
  } else {
    routes.add(locale + '/docs/' + slug);
  }
}
for (const route of routes) {
  assert(pages.get(join(route, 'index.html'))?.heading, `Missing document or heading: /${route}`);
}
assert.match(pages.get('404.html')?.robots ?? '', /\bnoindex\b/u);
assert.match(bytes('docs/index.html').toString('utf8'), new RegExp('/docs/' + defaultVersion + '/'));
for (const path of ['en/docs/index.html', 'ja/docs/index.html', 'docs/v3.1.2/index.html', '_next', '.prerender', '_worker.js', 'server']) {
  if (!routes.has(path.replace(/\/index\.html$/u, ''))) assert(!existsSync(join(dist, path)), `Unexpected route or server runtime: ${path}`);
}

const missing = new Set();
const brokenAnchors = new Set();
for (const [file, { links }] of pages) {
  const from = '/' + file.replace(/index\.html$/u, '');
  for (const link of links) {
    const to = new URL(link, origin + from);
    if (to.origin !== new URL(origin).origin) continue;
    const path = decodeURIComponent(to.pathname);
    const document = path.endsWith('.html') ? path.slice(1) : join(path.slice(1), 'index.html');
    const asset = join(dist, path);
    if (!pages.has(document) && !(existsSync(asset) && statSync(asset).isFile())) {
      missing.add(`${from} -> ${link}`);
    }
    if (to.hash && pages.has(document) && !pages.get(document).ids.has(decodeURIComponent(to.hash.slice(1)))) {
      brokenAnchors.add(`${from} -> ${link}`);
    }
  }
}

for (const file of walk(join(root, 'public'))) {
  const asset = relative(join(root, 'public'), file);
  assert.equal(hash(bytes(asset)), hash(readFileSync(file)), `Static asset differs: ${asset}`);
}
assert.equal(hash(bytes('icon.png')), hash(readFileSync(join(root, 'app/icon.png'))));
const index = bytes('search/index.json');
assert.deepEqual(index, bytes('api/search/index.json'));
const search = JSON.parse(index.toString());
assert.equal(search.type, 'advanced');
assert.equal(search.i18n, true);
assert(search.docs.count > 0);
const sitemap = bytes('sitemap.xml').toString();
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gu)].map(match => new URL(match[1]));
assert(urls.length > 0);
const sitemapPaths = new Set(urls.map(url => url.pathname));
for (const { slug, locale } of localizedDocs) {
  const version = getVersion(slug.split('/', 1)[0]);
  if (!version || !['Stable', 'Legacy'].includes(version.status)) continue;
  const prefix = locale === 'zh-CN' ? '' : '/' + locale;
  assert(sitemapPaths.has(`${prefix}/docs/${slug}/`), `Stable page missing from sitemap: ${slug}`);
}
for (const url of urls) {
  assert(pages.get(join(url.pathname.slice(1), 'index.html'))?.heading, `Broken sitemap entry: ${url}`);
  const version = getVersion(url.pathname.split('/').filter(Boolean)[1]);
  if (version) assert(['Stable', 'Legacy'].includes(version.status), `Unindexable version: ${url}`);
}
assert.match(bytes('sitemap-index.xml').toString(), /<loc>[^<]+\/sitemap\.xml<\/loc>/u);
assert.match(bytes('robots.txt').toString(), /Sitemap: .*\/sitemap-index\.xml/u);
console.log(`Verified ${pages.size} HTML files, ${urls.length} sitemap entries, static search and byte-identical WASM/assets.`);

const linkErrors = [...missing, ...brokenAnchors];
assert.equal(linkErrors.length, 0, 'Broken generated links:\n' + linkErrors.join('\n'));
console.log('All internal links and anchors resolve.');
