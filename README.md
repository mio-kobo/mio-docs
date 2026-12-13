# Mio Docs · 澪光

[Mio 编程语言](https://github.com/mio-kobo/mio)的官方文档站仓库，在线地址为 [mio.kaelexvp.cc](https://mio.kaelexvp.cc)。

站点基于 **Astro 6**、**React 19**、**Fumadocs（Core / UI / MDX）** 与 **Tailwind CSS v4** 构建为纯静态输出（`dist/`），内置基于 `mio.wasm` 的浏览器交互式 Playground 与五课入门教程。

## 文档版本

版本注册表位于 [`content/versions.json`](./content/versions.json)。同系列的修订版本（如 `v2.1.x`）合并在对应版本目录中维护，通过标签标注变更，不单独拆出冗余版本入口：

| 文档版本 | 状态 | 对应源码 / Tag | 说明 |
| :--- | :--- | :--- | :--- |
| `v2.2` | Development | `Mio-2.2.0` | 开发预览版，不纳入生产 sitemap |
| `v2.1` | Stable（默认） | `v2.1.2` | 当前默认稳定版文档 |
| `v2.0` | Stable | `v2.0.0` | 已冻结的历史稳定版 |
| `v1.0` | EOL | `v1.0.0` | 已停止维护并冻结 |

当前站点语言为简体中文（`zh-CN`）。

## 目录结构

```text
mio-docs/
├── content/
│   ├── docs/               # 文档正文（v1.0 / v2.0 / v2.1 / v2.2 及共享参考页）
│   ├── version-locks/      # 已冻结版本的 SHA-256 内容锁
│   ├── versions.json       # 版本元数据与默认版本配置
│   ├── release-plan.json   # 当前发布状态配置
│   └── downloads.json      # 下载页校验清单
├── src/                    # Astro 页面、布局与路由入口
├── app/ & components/      # 共享 React UI 组件（Playground、搜索、导航等）
├── lib/                    # 教程数据、静态搜索、SEO 与版本辅助逻辑
├── public/wasm/            # 浏览器运行所需的 mio.wasm、wasm_exec.js 与 Worker
├── fixtures/docs/          # Playground 预期输出与 stdout 契约
├── scripts/                # 版本校验、链接检查、Playground/教程测试与静态预览脚本
├── verification/           # 各版本发布与文档质量验证记录
└── DOCS_CONTRACT.md        # 文档 URL、术语、版本锁与协作约定
```

## 本地开发

环境要求：**Node.js 24 LTS**。

```sh
npm ci
npm run dev
```

### 构建与本地预览

`npm run build` 会依次执行版本检查、发布检查、Astro 静态构建（输出到 `dist/`）以及导出产物校验：

```sh
npm run build
npm start
```

`npm start` 默认在 `http://127.0.0.1:3210` 启动静态预览服务（支持 `--hostname` 与 `--port` 参数）。

### 检查与测试

```sh
npm run types:check        # Astro / TypeScript 类型检查
npm run check:links        # 内部链接检查（加 CHECK_EXTERNAL=1 可检查外链）
npm run check:playground   # 使用真实 mio.wasm 运行所有文档代码块并比对预期
npm run check:tutorial     # 验证五课交互式教程的初始代码与参考答案
npm run test:versions      # 版本路由、切换回退与注册表测试
npm run test:release       # 发布页与版本状态测试
```

如需对照本地 Mio CLI 源码验证文档示例，可运行：

```sh
DOCS_VERSION=v2.1 MIO_CLI=/path/to/mio MIO_BUNKO=/path/to/bunko npm run check:examples
```

对已启动的预览服务执行在线静态产物检查：

```sh
BASE_URL=http://127.0.0.1:3210 npm run check:links
BASE_URL=http://127.0.0.1:3210 npm run test:versions
BASE_URL=http://127.0.0.1:3210 npm run test:release
```

## 浏览器 Playground 与教程

文档中的 `mio` 代码块会在构建期由 Shiki 标记并在客户端接入 Web Worker 运行时，按需加载 `public/wasm/mio.wasm` 与 `public/wasm/wasm_exec.js`（单次执行超时 10 秒，停止或超时会直接终止并重建 Worker）。

- 内置可用标准库模块：`kiso/math`、`kiso/array`、`kiso/string`、`kiso/bytes`、`kiso/utf8`。
- 依赖外部系统模块（如 `kiso/fs`、`kiso/testing`）、带有 `no-run` 元数据或 `mode="test"` 的代码块保持静态展示，不接入在线运行。
- 更新 `mio.wasm` 或修改文档示例后，运行 `npm run update:playground` 更新 `fixtures/docs/playground-expectations.json`，审阅 diff 后再提交。
- 五课入门教程的练习元数据位于 `lib/tutorial-data.ts`，修改练习或预期输出后需同步运行 `npm run check:tutorial`。

## 版本管理

创建新的文档版本草稿（仅生成在 `.docs-drafts/`，不会自动公开或修改 Git 状态）：

```sh
npm run docs:version -- --version <主.次[.修订]> --commit <40位提交哈希> --ref <来源ref>
```

完整的 URL 规则、版本冻结锁及发布流程请参考 [DOCS_CONTRACT.md](./DOCS_CONTRACT.md)。

## 部署

站点通过 [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) 自动构建并部署至 GitHub Pages（由 Cloudflare 代理至 `https://mio.kaelexvp.cc`）：

1. 推送到 `main` 分支或手动触发工作流；
2. CI 运行全部类型、链接、Playground、教程与版本/发布测试；
3. 以 `MIO_DOCS_SITE_URL=https://mio.kaelexvp.cc` 构建 `dist/`，启动本地静态服务完成二次 HTTP 校验后发布。

## 许可证

[MIT License](./LICENSE)
