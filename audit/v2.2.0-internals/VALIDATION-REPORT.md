# 验证报告（`VALIDATION-REPORT.md`）

**验证分支**：`docs/v2.2.0-internals-alignment`  
**源码基线**：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`

## 1. 自动化构建与静态校验结果

| 检查项 | 执行命令 | 结果 | 详情 |
| --- | --- | :---: | --- |
| **JSON 语法检查** | `python3 -m json.tool content/docs/v2.2/internals/meta.json` | `PASS` | 退出码 `0`，结构合法 |
| **版本基线与哈希检查** | `npm run check:versions` | `PASS` | 校验 4 个原生版本根、发布/默认策略及冻结文档哈希 |
| **发布门禁检查** | `npm run check:release` | `PASS` | `published; stable entry v2.1; 14 verified artifact records` |
| **Astro / MDX 全量渲染构建** | `npm run build:render` (`astro build`) | `PASS` | 641 个静态页面构建成功（初次构建发现 `gc.mdx` 与 `memory-policy.mdx` 中 `<PlatformSupport>` 误用 `"verified"` 枚举值，已修正为 `"partial"` 后全量通过） |
| **静态导出一致性校验** | `npm run check:export` | `PASS` | 641 个 HTML、144 条 Sitemap、静态搜索与 WASM/资源字节一致，所有内部锚点可解析 |
| **全站链接与导航校验** | `npm run check:links` | `PASS` | 检查 324 条路由下的 1,031 个链接与全部导航条目 |

## 2. Mermaid 图表与内容规范检查

| 检查项 | 结果 | 详情 |
| --- | :---: | --- |
| **Mermaid 图表数量** | `PASS` | `content/docs/v2.2/internals/*.mdx` 共计 **10 张**（`index`: 1, `mochi`: 1, `native-aot`: 2, `gc`: 5, `memory-policy`: 1），`audit/v2.2.0-internals/COMPILER-ARCHITECTURE.md` 另有 **1 张**，合计 **11 张** |
| **实验协议显式标注** | `PASS` | `gc.mdx` 中并发 Old GC（SATB + Concurrent Sweep，`M19ef`）图表及正文均显式标注 `Experimental / NOT_ACCEPTED` |
| **Mio 2.2.0 运行时实测** | `NOT_RUN` | 本次为纯文档仓库重构任务，未在本地重新编译或运行 `Mio-2.2.0` 编译器/GC 压测（遵循“不得用 2.1.2 验证 2.2.0”及“不修改 mio 源码”原则），所有运行时结论均直接溯源至 `86d3e4a7` 源码与既有 `benchmarks/native-gc/m19c-acceptance.json` |
| **TypeScript 类型检查 (`npm run types:check`)** | `NOT_RUN` | 本次仅修改 MDX/Markdown/JSON 内容文件，未改动 `src/` 下 TypeScript/Astro 组件代码 |
