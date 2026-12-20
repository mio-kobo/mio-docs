import { Downloads } from '@/components/downloads';
import { ReleaseShell } from '@/components/release-shell';
import { pageMetadata } from '@/lib/seo';
import { docsUrl, versions } from '@/lib/versions.mjs';

const summaries = {
  '2.1.2': 'Mio v2.1.2 正式发布，包含多语言 CLI 与终端帮助显示改进。',
  '2.2.0': 'Mio v2.2.0 正式发布，带来六平台 Native AOT、Shio 增量构建和 Flight Recorder。',
};
export type SeriesVersion = keyof typeof summaries;
type SeriesPage = 'seriesDownload' | 'seriesNotes' | 'seriesMigration';

export const seriesReleasePages = (Object.keys(summaries) as SeriesVersion[]).flatMap(version => {
  const root = `/releases/${version}`;
  const pages = [
    ['seriesDownload', `下载 Mio v${version}`, `选择 Mio v${version} 的平台、架构与发行类型，下载后核对 SHA-256。`, `/download/${version}`],
    ['seriesNotes', `Mio v${version} · Release Notes`, summaries[version], root],
    ['seriesMigration', `迁移到 Mio v${version}`, `保留原有安装，在独立目录校验并试用 Mio v${version}。`, `${root}/migration`],
  ] as const;
  return pages.map(([page, title, description, path]) => ({
    version, page, path, metadata: pageMetadata(title, description, path),
  }));
});

export function SeriesRelease({ page, version }: { page: SeriesPage; version: SeriesVersion }) {
  const entry = seriesReleasePages.find(item => item.page === page && item.version === version);
  const docs = versions.find(item => item.release?.tag === `v${version}`);
  if (!entry || !docs?.release) throw new Error(`Missing Mio v${version} release information`);
  const { release, source } = docs;
  const docsPath = docsUrl([docs.id]);
  const root = `/releases/${version}`;
  const downloadPath = `/download/${version}/`;
  const title = page === 'seriesNotes' ? `Mio v${version}` : entry.metadata.title ?? '';

  return <ReleaseShell title={title} description={entry.metadata.description ?? ''}>
    {page === 'seriesDownload' && <Downloads version={version} />}
    {page === 'seriesNotes' && <>
      <section>
        <h2>发布记录</h2>
        <p>正式标签 <code>{release.tag}</code> 于 <time dateTime={release.publishedAt}>{release.publishedAt.slice(0, 10)}</time> 发布，源码提交 <code>{source.commit}</code>。</p>
        <p>完整变更记录见 <a href={release.url}>GitHub Release</a>。</p>
      </section>
      <section>
        <h2>发行包与文档</h2>
        <p><a href={downloadPath}>下载与 SHA-256 校验</a> · <a href={`${docsPath}/`}>稳定版文档</a> · <a href={`${root}/migration/`}>迁移指南</a></p>
        <p>{version === '2.2.0' ? <a href="/releases/2.1.2/">历史发行说明 · v2.1.2</a> : <a href="/releases/2.0.0/">历史发行说明 · v2.0.0</a>}</p>
      </section>
    </>}
    {page === 'seriesMigration' && <>
      <ol>
        <li>从<a href={downloadPath}>官方下载清单</a>选择与你的系统和架构匹配的包。</li>
        <li>核对 SHA-256 后，按<a href={`${docsPath}/migration/`}>文档迁移步骤</a>验证版本、重跑项目检查与测试。</li>
        <li>确认结果后切换工具链，并保留旧安装用于回退。</li>
      </ol>
      <p><a href={`${root}/`}>返回 v{version} 发行说明</a></p>
    </>}
  </ReleaseShell>;
}
