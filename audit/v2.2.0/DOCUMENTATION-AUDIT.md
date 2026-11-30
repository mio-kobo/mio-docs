# Mio V2.2.0 官方技术文档审计报告

## 一、审计基线与仓库保护

- **文档仓库**：`/Volumes/Sector0/AppData/Mio/mio-docs`
  - 分支：`docs/v2.2.0-audit`（切自 `dev` 提交 `58fe670abc5cd6f9676e68ad6b3e9eecac701ee8`）
  - 已有未暂存工作：`README.md` 与 `content/docs/v2.2/` 下 21 个文件（共 22 个文件）已完整保留，未执行任何 `git reset` 或 `git clean`。
  - 归档处理：将原先导致 `npm run check:versions` 报错的未跟踪压缩包 `content/docs/v2.2.zip` 移动至 `.audit-input/v2.2.zip`，未删除。
- **核心源码仓库**：`/Volumes/Sector0/AppData/Mio/mio`（全程保持只读）
  - 本地 `Mio-2.2.0` 分支 `HEAD` 为 `49e7dc00`（领先 `origin/Mio-2.2.0` 8 个提交）。
  - 本次审计严格以 `origin/Mio-2.2.0` 指定基线提交 `86d3e4a759b8190a0584c420d26557b45acb395f` 为唯一源码依据，未混入本地领先的 8 个提交。

## 二、审计统计

| 指标 | 数值 |
| --- | --- |
| `content/docs/v2.2/` 文件总数 | 86（含 80 个 MDX 与 6 个 `meta.json`） |
| 实际审计文件数量 | 86（100% 覆盖） |
| `content/docs/v2.2/` 最终修改文件数量 | 59（含保留原有修改并在其上增量修复的文件） |
| `README.md` 状态 | 保留用户原有未暂存修改 |
| 新增交付报告 | `audit/v2.2.0/` 下 8 份报告 |

## 三、发现与修复的关键问题

### P0（事实与版本错误，共 8 项，已全部处理）

1. **`development.mdx` 旧提交引用**：原引用历史提交 `f8410f48ee69eb2bcd228eafe423b92fc1dd7d2f`，已更新为 `86d3e4a759b8190a0584c420d26557b45acb395f`。
2. **`development.mdx` 误将 V2.1.0 正式版 CI 当作 V2.2.0 验收**：已移除错误归因，建立统一状态分级规范（`Implemented`/`Tested`/`Verified`/`Experimental`/`Partial`/`Unsupported`/`Planned`）与六平台统一能力矩阵，明确 V2.2.0 尚未进入正式 Release 流程。
3. **`kiso/thread.mdx` 遗漏 `darwin-arm64` 支持且示例字段错误**：已将 `macos-arm64` 更正为 `full`，补充 `16,384` 控制块上限与 `-12`/`-22` 错误码说明，并修复原示例中不存在的 `got.ok`/`got.value` 字段（源码为 `Received<T> { item, closed }`）。
4. **`kiso/index.mdx` 误将 V2.2 新模块归属到 V2.1.0 Full**：已将 `V2.1 新增模块` 与 `V2.2 新增模块` 拆分，移除“包含在 v2.1.0 Full 中”的错误表述，并更正标题与描述为 V2.2。
5. **`kiso/net-tcp-async.mdx` 误标 Windows 不支持**：依据 `docs/parity/README.md` 与 `docs/async-networking.md`，非阻塞 IPv4 TCP 已在全部六个原生目标上通过验证，已修正 `<PlatformSupport>` 为全六平台 `full`，并补充可通过 `mio check` 的服务端与客户端示例（注意：`kiso/reactor` 仍为 Windows Unsupported）。
6. **`reference/c-abi.mdx` 跨平台类型规则冲突**：已区分 Linux/Darwin（支持 `bool`、`= c "<sym>"`）与 Windows AMD64（动态 FFI 拒绝裸 `bool`、`= c "mio.dynamic.dll" "<sym>"`），并明确仅 Linux AMD64 扩展支持 `[]uint8` 参数。
7. **`tooling/native-cli.mdx`、`tooling/verification.mdx` 与 `getting-started.mdx` 版本错位**：已按 `86d3e4a` 的 `selfhost/cli/main.mio`、`selfhost/usage/usage.mio` 与 `scripts/distribution/bootstrap.py` 更新 V2.2 开发预览定位、六平台交叉编译命令、共享库选项（`--shared`/`--kind=dylib`/`--emit=dll`）与自举配置说明。
8. **`docs/CHANGELOG.zh-CN.md` 同步**：遵循不修改 `mio` 核心仓库原则，已提取英文 `CHANGELOG.md` 第 7–15 行 V2.2.0 未发布条目并生成 `audit/v2.2.0/CHANGELOG-ZH-SYNC-PATCH.md`。

### P1（版本导航、元数据与语言规则同步）

- 修复 `internals/meta.json` 与 `tooling/meta.json` 标题仍为 `V2.1` 的问题，统一更新为 `V2.2`。
- 修复 `tooling/selfhost.mdx` 中“纯 Mio LSP 不支持重命名/格式化”的过时表述（`selfhost/lsp/rpc/` 已实现 `rename`、`document_edits.mio`、`imports.mio`），并同步 `86d3e4a` 提交引用。
- 统一全部 `learn/*.mdx` 的版本说明横幅，在 `learn/identifiers.mdx` 与 `reference/syntax.mdx` 中补充 V06 保留关键字 `yuzuru`（及上下文关键字 `export`），在 `learn/nullable-types.mdx` 与 `learn/loop.mdx` 中补充 V2.2 循环回边可空收窄规则，在 `reference/types.mdx` 中补充 `cptr` 与 `resource`。
- 更新 `internals/gc.mdx`、`internals/memory-policy.mdx`、`internals/native-aot.mdx` 与 `kiso/*.mdx` 中过期提交哈希（`f8410f4`/`74e461b` -> `86d3e4a`）。

### P2（技术深度与示例质量）

- 补全 `yuzuru` 所有权状态流转图与跨函数效应摘要说明（`reference/concurrency.mdx`）。
- 补全 `kiso/reactor.mdx` 水平触发模型、代际防串扰与 Linux GC 阻塞让出机制及完整循环示例。
- 补全 `kiso/ffi.mdx` 三平台（`kiso/ffi`、`kiso/ffi/linux`、`kiso/ffi/darwin`）接口对照与五层能力边界。

## 四、无法确认或未在本机执行的问题

详见 `REMAINING-ISSUES.md` 与 `VALIDATION-REPORT.md`：
1. 本机仅具备 `darwin-arm64` 环境，无法在本机直接执行 Linux/Windows 原生二进制或原生共享库/多线程端到端测试；六平台运行与 CI 结论均追溯自 `86d3e4a` 仓库中的 `docs/parity/README.md`、`docs/async-networking.md`、`docs/ffi-abi.md`、`docs/windows-dll.md` 与 `tests/`。
2. `kiso/thread`（依赖原生伪包 `mio/thread/runtime`）与 `kiso/ffi/linux` / `kiso/ffi/darwin`（含包级可变状态）不被 Go 参考 CLI 加载，本机仅使用从 `86d3e4a` 构建的 `mio-v22-ref` 对 `kiso/reactor`、`kiso/net/tcp_async`、`reference/c-abi` 示例完成了静态 `check`，其余示例标记为 `NOT_RUN`（需原生 CLI 运行）。
