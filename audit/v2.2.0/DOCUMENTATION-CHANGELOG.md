# Mio V2.2.0 文档修改记录

> 审计分支：`docs/v2.2.0-audit`（基于 `dev` `58fe670abc5cd6f9676e68ad6b3e9eecac701ee8`）
> 源码基线：`mio-kobo/mio` `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`

## 一、工作区结构与元数据变更

- **移动未跟踪归档**：`content/docs/v2.2.zip` → `.audit-input/v2.2.zip`（恢复 `npm run check:versions` 通过）。
- **`content/docs/v2.2/internals/meta.json`**：`title` 由 `内部实现 · V2.1` 更新为 `内部实现 · V2.2`。
- **`content/docs/v2.2/tooling/meta.json`**：`title` 由 `开发工具 · V2.1` 更新为 `开发工具 · V2.2`。

## 二、根目录与核心概念文档

- **`development.mdx`**：更新基线链接至 `86d3e4a`；移除 V2.1.0 CI 误归因；建立 7 级状态规范（`Implemented` 到 `Planned`）与六平台统一能力矩阵；修正 `kiso/thread`（含 `darwin-arm64`）、`kiso/net/tcp_async`（全六平台）与 `kiso/ffi*` 范围；明确 M19c 仅单线程 `PASS`、`m19_release_gate` 仍为 `BLOCKED`。
- **`getting-started.mdx`**：重写为 V2.2.0 开发预览入口，明确未发布预编译归档、源码构建 Go 参考 CLI 与 `selfhost/cli/` 路径、V2.1 网页 Playground 边界、`mio fmt` 与新标准库概览。

## 三、Internals 与 Tooling 文档

- **`internals/gc.mdx`**：明确 `darwin-arm64`（`generational-v1`）与 `linux-amd64`/`windows-amd64`（`x64-marksweep-v1`）差异；明确 `M19ef` 并发 Old GC 为 Darwin 内部实验协议且默认未启用；更新基线引用至 `86d3e4a`。
- **`internals/memory-policy.mdx`**：更新基线引用至 `86d3e4a`。
- **`internals/native-aot.mdx`**：更新标题/描述为 V2.2 六平台管线，关联 `development.mdx` 能力矩阵，保留 V2.0 M18 历史链说明。
- **`tooling/native-cli.mdx`**：更新为 V2.2.0-dev，补充 `--shared`、`--kind=dylib`、`--emit=dll`、`--linker native`、`mio fmt`、六平台交叉编译命令与共享库构建示例。
- **`tooling/verification.mdx`**：新增 V2.2.0 开发预览验证范围（`86d3e4a`、`bootstrap.py`、`bunko-test-matrix.md`），与 V2.1 正式版验证和 V2.0 历史基线严格隔离。
- **`tooling/selfhost.mdx`**：更新 `selfhost/lsp/rpc/` 已支持 `rename`、格式化与 `organizeImports` 的事实（仍无 Semantic Tokens），更新原生多平台输出描述与 `86d3e4a` 引用。
- **`tooling/distribution.mdx`**：补充 `Mio-2.2.0` 的 `bootstrap.py --list --version 2.2.0`（`trusted-native-v21`）配置说明。

## 四、Kiso 标准库文档

- **`kiso/index.mdx`**：修正标题与描述为 V2.2，将 `kiso/thread`、`kiso/reactor`、`kiso/net/tcp_async`、`kiso/ffi*` 移入“V2.2 新增模块”，移除“包含在 v2.1.0 Full 中”的错误描述。
- **`kiso/thread.mdx`**：修正平台支持为 `linux-amd64` + `darwin-arm64`；核实 `Received<T> { item, closed }`、`SendResult<T> { sent, back }`、`JoinResult`、`ChannelResult` 与错误码 `-11`/`-12`/`-22`；补充 Darwin 16,384 控制块上限说明；重写两个完整示例。
- **`kiso/reactor.mdx`**：补全 `ReactorError`、`Operation`、`Event`、`PollResult`、水平触发、代际防串扰、GC 阻塞进度与通过 `mio check` 的事件循环示例。
- **`kiso/net-tcp-async.mdx`**：修正平台徽章为全六平台 `full`，补全互斥状态契约、部分读写说明及通过 `mio check` 的 Echo Server / Client 示例。
- **`kiso/ffi.mdx`**：按 `kiso/ffi`（Windows）、`kiso/ffi/linux`、`kiso/ffi/darwin` 重写三平台接口、变参/聚合布局边界与五层能力说明。
- **`kiso/{aot-lower,aot-sign,crypto-sha256,encoding-json,encoding-mochi,os,regexp}.mdx`**：将旧源码提交引用更新为 `86d3e4a`。

## 五、Learn 与 Reference 文档

- **`learn/index.mdx` & `learn/identifiers.mdx`**：更新为 V2.2 学习指南，补充 V06 第 19 个保留关键字 `yuzuru`（及 `cptr`/`resource` 提示）。
- **`learn/nullable-types.mdx` & `learn/loop.mdx`**：补充 V2.2 循环回边可空收窄失效规则。
- **其余 18 个 `learn/*.mdx`**：统一版本说明横幅为 V2.0/V2.1/V2.2 共通规则并指向 `migration.mdx`。
- **`reference/syntax.mdx` & `reference/types.mdx`**：补充 `yuzuru`（V06）、`export`、`cptr` 与 `resource`。
- **`reference/concurrency.mdx`**：补全 `yuzuru` 状态流转图、静态别名与跨函数效应摘要规则及诊断码。
- **`reference/c-abi.mdx`**：修正 Linux/Darwin 与 Windows 在 `bool`、`[]uint8`、`= c` 语法与共享库导出上的真实平台差异，新增通过 `mio check` 的示例。
