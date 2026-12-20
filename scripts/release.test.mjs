import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistry, registry, compareVersions } from '../lib/versions.mjs';
import { releasePlan, downloadManifest, stableDownload, validateReleasePlan } from '../lib/releases.mjs';
test('exact patch versions coexist with the stable minor URL and sort numerically', () => {
 const r=structuredClone(registry);
 for(const version of ['2.0.0','2.0.1','2.1.0']) r.versions.push({...r.versions[1],id:`v${version}`,version,status:'Development',maintenance:'preview',release:null,frozen:false});
 assert.doesNotThrow(()=>validateRegistry(r));
 assert.deepEqual(['2.1.0','2.0.1','2.0.0'].sort(compareVersions),['2.0.0','2.0.1','2.1.0']);
 assert.equal(r.defaultVersion,registry.defaultVersion);
});
test('published minor URL requires a frozen stable default, matching release identity and artifacts', () => {
 assert.doesNotThrow(()=>validateReleasePlan());
 for (const change of [
  p => { p.released=false; },
  p => { p.sourceCommit='a'.repeat(40); },
  p => { p.publishedAt='2026-01-01T00:00:00Z'; },
  p => { p.publicationEvidence=null; },
 ]) {
  const p=structuredClone(releasePlan);change(p);
  assert.throws(()=>validateReleasePlan(p));
 }
 for (const change of [
  r => { r.defaultVersion='v1.0'; },
  r => { r.versions.find(v=>v.id===releasePlan.docsVersion).frozen=false; },
  r => { r.versions.find(v=>v.id===releasePlan.docsVersion).status='Legacy'; },
 ]) {
  const r=structuredClone(registry);change(r);
  assert.throws(()=>validateReleasePlan(releasePlan,r,downloadManifest));
 }
 const artifacts=structuredClone(downloadManifest);
 artifacts.releases=artifacts.releases.filter(r=>r.docsVersion!==releasePlan.docsVersion);
 assert.throws(()=>validateReleasePlan(releasePlan,registry,artifacts),/downloads/);
});
test('RC requires prerelease evidence and never becomes the stable default', () => {
 const r=structuredClone(registry), rc={...r.versions[1],id:'v2.0.0',version:'2.0.0',status:'Release Candidate',frozen:true,release:{tag:'v2.0.0-rc.1',url:'https://github.com/mio-kobo/mio/releases/tag/v2.0.0-rc.1',publishedAt:'2026-10-21T00:00:00Z',prerelease:true}};
 r.versions.push(rc);assert.doesNotThrow(()=>validateRegistry(r));
 r.defaultVersion=rc.id;assert.throws(()=>validateRegistry(r));
 r.defaultVersion=registry.defaultVersion;rc.release.prerelease=false;assert.throws(()=>validateRegistry(r));
});
test('promotion fails closed without final acceptance, exact Stable docs and verified artifacts', () => {
 assert.equal(releasePlan.mode,'published');
 assert.throws(()=>validateReleasePlan({...releasePlan,mode:'live'}));
 const r=structuredClone(registry), p={...releasePlan,mode:'live',docsVersion:`v${releasePlan.version}`};
 const series=r.versions.find(v=>v.id===releasePlan.docsVersion);
 const v={...series,id:p.docsVersion,version:releasePlan.version};
 const artifactsWithoutExactSnapshot=structuredClone(downloadManifest);
 r.versions.push(v);r.defaultVersion=v.id;
 assert.throws(()=>validateReleasePlan(p,r,artifactsWithoutExactSnapshot));
 p.acceptance={status:'passed',sourceCommit:v.source.commit,reviewer:'fixture',reviewedAt:'2026-10-21T00:00:00Z',evidence:'fixture.json'};
 assert.throws(()=>validateReleasePlan(p,r,artifactsWithoutExactSnapshot),/downloads/);
 assert.throws(()=>validateReleasePlan({...releasePlan,mode:'prepared'},r,downloadManifest),/stable entry/);
 const artifacts=structuredClone(downloadManifest);artifacts.releases[0].assets[0].sha256='fake';
 assert.throws(()=>validateReleasePlan(releasePlan,registry,artifacts),/asset/);
});

test('Stable activation cannot change the default with content-only review evidence', async () => {
 const {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {createDraft,activateDraft}=await import('./create-docs-version.mjs');
 const root=mkdtempSync(join(tmpdir(),'mio-release-gate-'));
 try {
  mkdirSync(join(root,'content'),{recursive:true});writeFileSync(join(root,'content/versions.json'),JSON.stringify(registry));
  const draft=createDraft(root,{version:'2.0.0',commit:'a'.repeat(40),ref:'test-only'});
  for(const file of ['index','migration']) writeFileSync(join(draft,file+'.mdx'),'---\ntitle: Fixture\n---\n\nReviewed fixture.\n');
  writeFileSync(join(root,'review.json'),JSON.stringify({status:'passed',sourceCommit:'a'.repeat(40)}));
  const candidate=JSON.parse(readFileSync(join(draft,'version.json')));candidate.status='Stable';candidate.frozen=true;candidate.review={approved:true,evidence:'review.json'};
  writeFileSync(join(draft,'version.json'),JSON.stringify(candidate));
  await assert.rejects(activateDraft(root,'v2.0.0'),/final website and artifact acceptance/);
  assert.equal(JSON.parse(readFileSync(join(root,'content/versions.json'))).defaultVersion,registry.defaultVersion);
 } finally {rmSync(root,{recursive:true,force:true});}
});

const base=process.env.BASE_URL;
test('published routes, canonical, downloads and SEO promote V2 and exclude development and EOL', {skip:!base},async()=>{
 for(const path of ['/','/download','/download/2.0.0',`/download/${releasePlan.version}`,'/releases/2.0.0','/releases/2.0.0/migration']) {
  const r=await fetch(new URL(path,base));assert.equal(r.status,200,path);const html=await r.text();
  assert.match(html,/rel="canonical"/);assert.equal((html.match(/<h1[ >]/g)??[]).length,1,path);
  assert.ok(!/<meta name="robots" content="noindex/.test(html));
  if (path === '/') {
   const primaryDownload = html.match(/<a\b[^>]*class="primary-action"[^>]*>[^<]*/u)?.[0];
   const stablePath = stableDownload ? `/download/${stableDownload.version}/` : '/download/';
   const stableLabel = stableDownload ? `下载 Mio v${stableDownload.version}` : '下载 Mio';
   assert.ok(primaryDownload?.includes(`href="${stablePath}"`), 'home download links to the default release');
   assert.equal(primaryDownload?.split('>').at(-1)?.trim(), stableLabel, 'home download displays the matching release version');
  }
  const download = path === '/download' ? stableDownload : downloadManifest.releases.find(item => path === `/download/${item.version}`);
  if (download && path === '/download/2.0.0') {
   assert.ok(html.includes(download.releaseUrl));
   for (const asset of download.assets) assert.ok(html.includes(asset.sha256), asset.name);
  } else if (download) {
   for (const asset of download.assets) assert.ok(html.includes(asset.url), asset.name);
  }
 }
 const map=await (await fetch(new URL('/sitemap.xml',base))).text();
 assert.ok(map.includes('/releases/2.0.0/'));
 assert.ok(map.includes(`/releases/${releasePlan.version}/`));
 for (const version of registry.versions) {
  assert.equal(map.includes(`/docs/${version.id}/`), ['Stable', 'Legacy'].includes(version.status), version.id);
 }
 for(const query of ['tag=v1.0&tag=v2.0','tag=v2.0.0','tag=v1.0&locale=en']) assert.equal((await fetch(new URL(`/api/search?query=kaku&${query}`,base))).status,404);
});
