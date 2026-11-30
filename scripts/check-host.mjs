import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { versionSearchClient } from '../lib/static-search.ts';
import { defaultVersion, parseDocsPath, versions } from '../lib/versions.mjs';

const origin = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:3214');
const url = path => new URL(path, origin);
const get = path => fetch(url(path));
const redirect = await get('/docs/');
assert.equal(redirect.status, 200);
assert.match(await redirect.text(), new RegExp(`href="/docs/${defaultVersion}/"`));

for (const path of ['/en/docs/', '/ja/docs/v2.0/', '/docs/v3.1.2/', '/docs/v2.1.2/']) {
  const response = await get(path);
  assert.equal(response.status, 404, path);
  assert.match(await response.text(), /noindex/u);
}
for (const path of ['/download/2.1.2/', '/releases/2.1.2/', '/releases/2.1.2/migration/']) {
  assert.equal((await get(path)).status, 200, path);
}
assert.equal((await get(`/docs/${defaultVersion}`)).status, 200);
const wasm = await get('/wasm/v2.1/mio.wasm');
assert.match(wasm.headers.get('content-type') ?? '', /^application\/wasm\b/u);
assert.deepEqual(Buffer.from(await wasm.arrayBuffer()), await readFile('public/wasm/v2.1/mio.wasm'));

const index = url('/search/index.json').href;
let resultsCount = 0;
const checkedRoutes = new Set();
for (const version of versions) {
  for (const query of ['kaku', '函数', '变量']) {
    const results = await versionSearchClient(version.id, 'zh-CN', index).search(query);
    assert(results.length > 0, `${version.id}: ${query}`);
    for (const result of results) {
      const path = parseDocsPath(result.url);
      assert.equal(path?.version, version.id);
      assert.equal(path?.locale, 'zh-CN');
      assert.match(result.breadcrumbs[0], new RegExp(version.status));
      checkedRoutes.add(url(result.url).pathname);
    }
    resultsCount += results.length;
  }
  assert.deepEqual(await versionSearchClient(version.id, 'en', index).search('变量'), []);
}
assert.deepEqual(await versionSearchClient('v3.1.2', 'zh-CN', index).search('变量'), []);
for (const path of checkedRoutes) assert.equal((await get(path)).status, 200, path);
console.log(`Static host verified: default ${defaultVersion}, localized 404s, patch release pages, exact WASM bytes and ${resultsCount} version-isolated search hits across ${checkedRoutes.size} valid routes.`);
