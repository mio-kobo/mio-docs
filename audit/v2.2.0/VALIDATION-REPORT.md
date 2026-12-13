# Mio V2.2.0 文档验证报告

> 执行环境：macOS ARM64（`darwin-arm64`），Node.js `v26.13.0`，Go `go1.27.3 darwin/arm64`
> 文档分支：`docs/v2.2.0-audit`
> 只读参考 CLI：由 `Mio-2.2.0` 基线 `86d3e4a759b8190a0584c420d26557b45acb395f` 通过 `go build ./cmd/mio` 构建（输出 `Mio 2.2.0-dev`），未使用本机 `2.1.2` CLI 替代验证。

## 一、已执行的检查与构建命令

| 检查项 | 命令 | 退出码 | 结果摘要 |
| --- | --- | --- | --- |
| 版本与哈希锁校验（修复前） | `npm run check:versions` | `1` | 失败：未跟踪归档 `content/docs/v2.2.zip` 匹配 `/^v\d/u` |
| 版本与哈希锁校验（修复后） | `npm run check:versions` | `0` | 通过：校验 4 个原生版本根、发布/默认策略与冻结文档哈希 |
| 站内链接与导航校验 | `npm run check:links` | `0` | 通过：检查 316 条路由、1000 个链接与全部导航项 |
| Astro / TypeScript 类型检查 | `npm run types:check` | `0` | 通过：26 个文件，0 errors，0 warnings，0 hints |
| 版本化单元与路由测试 | `npm run test:versions` | `0` | 12 项测试中 11 PASS、0 FAIL、1 SKIP（静态路由在线服务测试未启本地服务而跳过） |
| 完整静态生产构建与导出校验 | `npm run build` | `0` | 通过：`check:versions` + `check:release`（14 条已验证产物）+ `astro build`（625 页）+ `check:export`（625 个 HTML、144 条 sitemap、静态搜索与全部内部锚点） |
| 自举配置检查（基线源码） | `python3 scripts/distribution/bootstrap.py --list --version 2.2.0` | `0` | 通过：返回 3 个 profile，确认 `2.2.0` 使用 `trusted-native-v21` |
| V2.2 新增示例静态检查 | `mio-v22-ref check`（`MIO_BUNKO=.../mio-baseline/bunko`） | `0`（5 项 PASS） | `kiso/reactor.mdx`（1）、`kiso/net-tcp-async.mdx`（2）、`reference/c-abi.mdx`（2）全部通过类型检查 |

## 二、未执行（`NOT_RUN`）的验证项及原因

| 项目 | 状态 | 原因说明 |
| --- | --- | --- |
| `kiso/thread.mdx`（2 例）与 `reference/concurrency.mdx`（1 例）运行/检查 | `NOT_RUN` | Go 参考 CLI 未包含原生伪包 `mio/thread/runtime`，需使用原生编译的 V2.2 CLI 在 `linux-amd64` 或 `darwin-arm64` 上编译运行 |
| `kiso/ffi.mdx`（`LinuxFfiDemo.mio`、`DarwinFfiDemo.mio`） | `NOT_RUN` | `kiso/ffi/linux` 与 `kiso/ffi/darwin` 含包级可变状态（`kaku`），Go 参考前端设计上不加载，需原生编译器检查与运行 |
| 六平台原生 CLI 端到端运行（`linux-amd64`、`linux-arm64`、`darwin-amd64`、`windows-amd64`、`windows-arm64`） | `NOT_RUN` | 当前仅有本地 macOS ARM64 宿主，无其他五个目标的实机或容器原生运行环境；平台矩阵结论严格追溯自 `86d3e4a` 仓库内的 `docs/parity/README.md` 与对应设计/测试报告 |
| `npm run check:examples`（V2.2 原生示例全集） | `NOT_RUN` | 本机未预装或构建完整的 V2.2 原生 CLI（仅构建了 Go 参考 CLI `Mio 2.2.0-dev`），未使用本机 `2.1.2` CLI 冒充 V2.2 验证 |
| `CHECK_EXTERNAL=1 npm run check:links`（外部 HTTP 链接探活） | `NOT_RUN` | 当前沙盒环境限制外网访问 |
