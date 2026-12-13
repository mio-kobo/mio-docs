import { Downloads } from '@/components/downloads';
import { ReleaseShell } from '@/components/release-shell';
import { pageMetadata } from '@/lib/seo';
import { docsUrl, versions } from '@/lib/versions.mjs';

const docs = versions.find(version => version.release?.tag === 'v2.1.2');
if (!docs?.release) throw new Error('Mio v2.1.2 needs registered release evidence');
const { release, source } = docs;
const docsPath = docsUrl([docs.id]);
const root = '/releases/2.1.2';
const downloadPath = '/download/2.1.2';
const description = 'Mio v2.1.2 正式发布，包含多语言 CLI 与终端帮助显示改进。';
const downloadDescription = '选择 Mio v2.1.2 的平台、架构与发行类型，下载后核对 SHA-256。';
const migrationDescription = '保留原有安装，在独立目录校验并试用 Mio v2.1.2。';

export const patchReleaseMetadata = {
  patchDownload: pageMetadata('下载 Mio v2.1.2', downloadDescription, downloadPath),
  patchNotes: pageMetadata('Mio v2.1.2 · Release Notes', description, root),
  patchMigration: pageMetadata('迁移到 Mio v2.1.2', migrationDescription, `${root}/migration`),
};

export function PatchDownload() {
  return <ReleaseShell title="下载 Mio v2.1.2" description={downloadDescription}>
    <Downloads version="2.1.2" />
  </ReleaseShell>;
}

export function PatchNotes() {
  return <ReleaseShell title="Mio v2.1.2" description={description}>
    <section>
      <h2>发布记录</h2>
      <p>正式标签 <code>{release.tag}</code> 于 <time dateTime={release.publishedAt}>{release.publishedAt.slice(0, 10)}</time> 发布，源码提交 <code>{source.commit}</code>。</p>
      <p>本次更新为命令行提供多语言帮助和可配置的终端显示。完整变更记录见 <a href={release.url}>GitHub Release</a>。</p>
    </section>
    <section>
      <h2>发行包与文档</h2>
      <p><a href={`${downloadPath}/`}>下载与 SHA-256 校验</a> · <a href={`${docsPath}/`}>稳定版文档</a> · <a href={`${root}/migration/`}>迁移指南</a></p>
      <p><a href="/releases/2.0.0/">历史发行说明 · v2.0.0</a></p>
    </section>
  </ReleaseShell>;
}

export function PatchMigration() {
  return <ReleaseShell title="迁移到 Mio v2.1.2" description={migrationDescription}>
    <ol>
      <li>从<a href={`${downloadPath}/`}>官方下载清单</a>选择与你的系统和架构匹配的包。</li>
      <li>核对 SHA-256 后，按<a href={`${docsPath}/migration/`}>文档迁移步骤</a>验证版本、重跑项目检查与测试。</li>
      <li>确认结果后切换工具链，并保留旧安装用于回退。</li>
    </ol>
    <p><a href={`${root}/`}>返回 v2.1.2 发行说明</a></p>
  </ReleaseShell>;
}
