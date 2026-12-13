import { StaticRedirect } from '@/components/static-redirect';
import { notFound } from 'next/navigation';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import Link from 'next/link';
import { platformHeadings } from '@/components/platform-heading';
import { PlatformBadge } from '@/components/platform-badge';
import { PlatformSupport } from '@/components/platform-support';
import { FeatureBadge } from '@/components/feature-badge';
import { source } from './source';
import { defaultVersion, docsUrl, getVersion, legacyChapterVersion, versionLabel } from './versions.mjs';
import { VersionNotice } from '@/components/version-notice';
import { playgroundVersion } from './mio-playground-version.mjs';
import { MioCodeBlock } from '@/components/mio-code-block';
import { MioExerciseBlock } from '@/components/mio-exercise-block';
import { TutorialLayout } from '@/components/tutorial-layout';
import { TutorialProgress } from '@/components/tutorial-progress';
import { TutorialLessonList } from '@/components/tutorial-lesson-list';
import { ContinueLearning } from '@/components/continue-learning';
import { TutorialNav } from '@/components/tutorial-nav';
import { i18n } from './i18n';
const mdxComponents = {
  ...defaultMdxComponents,
  ...platformHeadings,
  a: ({ href, ...props }: React.ComponentProps<typeof defaultMdxComponents.a>) => {
    const versionRoot = href?.match(/^(\/(?:docs\/v|(?:download|releases)\/)\d+\.\d+(?:\.\d+)?)\/?([?#].*)?$/u);
    if (versionRoot) return <a {...props} href={`${versionRoot[1]}/${versionRoot[2] ?? ''}`} />;
    const Anchor = defaultMdxComponents.a;
    return <Anchor {...props} href={href} />;
  },
  FeatureBadge,
  PlatformBadge,
  PlatformSupport,
  MioExercise: MioExerciseBlock,
  TutorialLayout,
  TutorialProgress,
  TutorialLessonList,
  ContinueLearning,
  TutorialNav,
};
export function docRedirect(slugs: string[] = [], locale = 'zh-CN') {
  if (!slugs.length) return docsUrl([defaultVersion], locale);
  const legacy = legacyChapterVersion(slugs);
  if (legacy && !source.getPage(slugs, locale) && source.getPage([legacy, ...slugs], locale)) return docsUrl([legacy, ...slugs], locale);
}
function resolvePage(slugs: string[] = [], locale = 'zh-CN') {
  if (!(i18n.languages as string[]).includes(locale)) notFound();
  const version = getVersion(slugs[0]);
  if (/^v\d/u.test(slugs[0]) && !version) notFound();
  if (version && !version.locales.includes(locale)) notFound();
  const page = source.getPage(slugs, locale);
  if (!page) notFound();
  return { page, version };
}
export function renderDoc(slugs?: string[], locale = 'zh-CN') {
  const target = docRedirect(slugs, locale);
  if (target) return <StaticRedirect href={target} />;
  const { page, version } = resolvePage(slugs, locale);
  const MDX = page.data.body;
  const runtime = playgroundVersion(version?.id);
  const Pre: typeof defaultMdxComponents.pre = runtime ? props => <MioCodeBlock {...props} version={runtime} /> : defaultMdxComponents.pre;
  return <DocsPage id="main-content" toc={page.data.toc}>
    <VersionNotice />
    {version ? <aside className={`version-status ${version.status === 'Development' && !version.displayLabel ? 'is-development' : ''}`} aria-label="文档版本状态"><strong>{versionLabel(version)}</strong><span>{version.displayLabel ? '以 v2.1.0 正式发行版为基线。' : version.status === 'EOL' ? '此版本已过时，已停止维护，不再更新。请使用当前稳定版。' : version.status === 'Release Candidate' ? '候选发布，尚非稳定版。' : version.status === 'Development' ? '此文档版本尚未切换为稳定版。' : `正式发布 ${version.release?.tag} · 文档内容固定于本版本。`}</span><Link href="/docs/versions">版本与来源</Link></aside> : page.slugs[0] !== 'versions' && <aside className="version-status is-development"><strong>未版本化迁移资料</strong><span>本页保留旧 URL；不将其自动归属到任何正式版本，也不混入版本搜索。</span><Link href="/docs/versions">选择版本化文档</Link></aside>}
    <DocsTitle className={page.data.featureBadge || page.data.platforms ? 'feature-doc-title' : undefined}>{page.data.featureBadge || page.data.platforms ? <><span>{page.data.title}</span>{page.data.featureBadge && <FeatureBadge value={page.data.featureBadge} />}{page.data.platforms && <PlatformSupport {...page.data.platforms} />}</> : page.data.title}</DocsTitle><DocsDescription>{page.data.description}</DocsDescription><DocsBody><MDX components={{ ...mdxComponents, pre: Pre }} /></DocsBody>
  </DocsPage>;
}
export function docMetadata(slugs?: string[], locale = 'zh-CN') {
  const target = docRedirect(slugs, locale);
  if (target) return { title: '文档入口已更新', robots: { index:false, follow:true }, alternates: { canonical: `${target}/` } };
  const { page, version } = resolvePage(slugs, locale);
  return { title: `${version ? `V${version.version} · ` : ''}${page.data.title}`, description: page.data.description, robots: (version?.status === 'Development' || version?.status === 'Release Candidate' || version?.status === 'EOL') || (!version && page.slugs[0] !== 'versions') ? { index:false, follow:true } : undefined, alternates: { canonical: `${page.url}/` } };
}
