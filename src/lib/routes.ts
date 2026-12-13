import { source } from './source';
import { defaultVersion } from '@/lib/versions.mjs';

export function chineseDocSlugs() {
  const pages = source.getPages('zh-CN');
  const sections = new Set(['getting-started', 'learn', 'reference', 'kiso', 'tooling', 'internals']);
  const aliases = pages
    .filter(page => page.slugs[0] === defaultVersion && sections.has(page.slugs[1]) && !source.getPage(page.slugs.slice(1), 'zh-CN'))
    .map(page => page.slugs.slice(1));
  return [[], ...pages.map(page => page.slugs), ...aliases];
}
