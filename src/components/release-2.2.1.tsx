import { Downloads } from '@/components/downloads';
import { ReleaseShell } from '@/components/release-shell';
import { pageMetadata } from '@/lib/seo';
import { docsUrl, versions } from '@/lib/versions.mjs';

const docs = versions.find(version => version.id === 'v2.2');
if (!docs) throw new Error('Mio v2.2 docs entry is required');
const { release, source } = docs;
const docsPath = docsUrl([docs.id]);
const root = '/releases/2.2.1';
const downloadPath = '/download/2.2.1';
const description = 'Mio v2.2.1 正式发布：六平台 Native AOT、yuzuru 并发与异步网络、Windows 控制台 Unicode 修复、可选 MIO_TSUNDERE、泛型推断与 Shio FIFO 修复，以及 CUDA Layer 0 基准文档。';
const downloadDescription = '选择 Mio v2.2.1 的安装渠道与平台架构（GitHub Releases、Homebrew、私有 APT 与 Chocolatey），下载后核对 SHA-256。';
const migrationDescription = '从 v2.2.0 或 v2.1.2 升级到 Mio v2.2.1 的增量变更与验证步骤。';

export const patch221ReleaseMetadata = {
  patch221Download: pageMetadata('下载 Mio v2.2.1', downloadDescription, downloadPath),
  patch221Notes: pageMetadata('Mio v2.2.1 · Release Notes', description, root),
  patch221Migration: pageMetadata('迁移到 Mio v2.2.1', migrationDescription, `${root}/migration`),
};

export function Patch221Download() {
  return <ReleaseShell title="下载 Mio v2.2.1" description={downloadDescription}>
    <Downloads version="2.2.1" />
    <section>
      <h2>正式安装渠道</h2>
      <ul>
        <li><strong>GitHub Releases</strong>：从 <code>mio-kobo/mio</code> 的 <code>v2.2.1</code> Release 页面下载对应平台包并核对 SHA-256 校验和。</li>
        <li><strong>Homebrew（macOS ARM64）</strong>：<code>brew tap mio-kobo/mio</code>（<code>mio-kobo/homebrew-mio</code>）后执行 <code>brew install mio</code> 或 <code>mio-core</code>。</li>
        <li><strong>私有 APT（Linux AMD64）</strong>：配置 <code>mio-kobo/mio-apt</code> 签名源与 GPG 公钥后执行 <code>sudo apt-get install mio</code> 或 <code>mio-core</code>。</li>
        <li><strong>Chocolatey（Windows AMD64）</strong>：<code>choco install mio</code> 或 <code>choco install mio-core</code>。</li>
      </ul>
    </section>
  </ReleaseShell>;
}

export function Patch221Notes() {
  return <ReleaseShell title="Mio v2.2.1" description={description}>
    <section>
      <h2>发布记录</h2>
      {release ? (
        <p>正式标签 <code>{release.tag}</code> 于 <time dateTime={release.publishedAt}>{release.publishedAt.slice(0, 10)}</time> 发布，源码提交 <code>{source.commit}</code>。完整变更记录见 <a href={release.url}>GitHub Release</a>。</p>
      ) : (
        <p>正式标签 <code>v2.2.1</code> 基于源码分支 <code>{source.ref}</code> 提交 <code>{source.commit}</code>。完整变更记录与产物校验和见 GitHub Releases。</p>
      )}
    </section>
    <section>
      <h2>实际改动（<code>v2.2.0..Mio-2.2.1</code>）</h2>
      <ul>
        <li><strong>PR #211 · Windows 控制台 Unicode 与 i18n</strong>：修复 Windows 原生控制台帮助输出中的 Unicode 编码保留问题；新增默认关闭的 <code>MIO_TSUNDERE</code> 环境变量（仅作用于 <code>zh-CN</code> 与 <code>ja-JP</code> 的 <code>i18n.text</code> 查表与目录生成）。</li>
        <li><strong>PR #212 · 类型推断与 Shio 修复</strong>：修复从字面量推断泛型数组元素类型、从非空参数推断可空泛型参数，以及 Shio manifest / 源码读取遇到 FIFO 时的挂起问题。</li>
        <li><strong>PR #233 · CUDA Layer 0 基准文档</strong>：新增 <code>docs/cuda-layer0-benchmarks.md</code>（含实机探针与 H200 NVL / B300 数据中心基准）及 <code>benchmarks/cuda-layer0/*.mttd</code> 证据文件。</li>
      </ul>
    </section>
    <section>
      <h2>发行包与文档</h2>
      <p><a href={`${downloadPath}/`}>下载与 SHA-256 校验</a> · <a href={`${docsPath}/`}>V2.2 稳定版文档</a> · <a href={`${root}/migration/`}>升级指南</a></p>
      <p><a href="/releases/2.1.2/">历史发行说明 · v2.1.2</a> · <a href="/releases/2.0.0/">历史发行说明 · v2.0.0</a></p>
    </section>
  </ReleaseShell>;
}

export function Patch221Migration() {
  return <ReleaseShell title="迁移到 Mio v2.2.1" description={migrationDescription}>
    <ol>
      <li><code>v2.2.1</code> 不引入破坏性语法变更，也不包含 <code>v2.3.0</code> 特性；现有 <code>v2.2.0</code> 代码可直接迁移。</li>
      <li>从<a href={`${downloadPath}/`}>官方下载页</a>选择对应渠道（GitHub Releases、Homebrew、私有 APT 或 Chocolatey）并核对 SHA-256。</li>
      <li>如需在 <code>zh-CN</code> / <code>ja-JP</code> 下启用可选傲娇 CLI 文案，可显式设置 <code>MIO_TSUNDERE=1</code>（默认关闭）。</li>
    </ol>
    <p><a href={`${root}/`}>返回 v2.2.1 发行说明</a> · <a href={`${docsPath}/migration/`}>完整 V2.2 迁移指南</a></p>
  </ReleaseShell>;
}
