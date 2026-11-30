# Mio V2.2.0 语言特性与 API 兼容性对照表

> 源码基线：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`。

## 一、语言核心特性对照

| 特性 | 源码位置 | 测试位置 | V2.2 状态 | 文档位置 |
| --- | --- | --- | --- | --- |
| 语言版本 `V06` & `yuzuru` 关键字 | `internal/token/token.go`, `selfhost/lexer/` | `internal/typecheck/ownership_test.go`, `selfhost/typecheck/typecheck_test.mio` | Tested | `learn/identifiers.mdx`, `reference/syntax.mdx`, `migration.mdx` |
| `yuzuru` 所有权转移与静态别名/效应分析 (`E0103`, `E0701`–`E0704`) | `internal/typecheck/ownership.go`, `selfhost/typecheck/ownership.mio` | `internal/typecheck/ownership_test.go`, `tests/threads/` | Tested | `reference/concurrency.mdx`, `kiso/thread.mdx` |
| Nullable 循环回边类型收窄修复 | `internal/typecheck/nullable.go`, `selfhost/typecheck/` | `TestNullableLoopNarrowing`, `test_nullable_loop_narrowing` | Tested | `learn/nullable-types.mdx`, `learn/loop.mdx` |
| C ABI 声明 `= c` 与导出 `export` | `internal/parser/`, `selfhost/parser/`, `selfhost/typecheck/checker.mio` | `tests/ffi/`, `tests/shared/`, `tests/windows-dll/` | Tested（平台边界见矩阵） | `reference/c-abi.mdx`, `migration.mdx` |
| `cptr` 类型与 `resource` 句柄 | `internal/typecheck/`, `bunko/kiso/ffi/`, `bunko/kiso/reactor/` | `tests/ffi/`, `tests/reactor/` | Tested | `reference/types.mdx`, `reference/c-abi.mdx` |
| Mochi v16 字节码格式 | `internal/mochi/mochi.go`, `bunko/kiso/encoding/mochi/decode.mio` | `bunko/kiso/encoding/mochi/decode_test.mio` | Tested | `internals/mochi.mdx`, `kiso/encoding-mochi.mdx` |
| `mio fmt`（4 空格与 `yobu` 导入整理） | `selfhost/cli/main.mio`, `selfhost/fmtcmd/`, `selfhost/format/` | `tests/formatter/` | Tested | `tooling/native-cli.mdx`, `getting-started.mdx` |
| MioCore LSP (`rename`, formatting, `organizeImports`) | `selfhost/lsp/rpc/` (`rename.mio`, `document_edits.mio`, `imports.mio`) | `selfhost/lsp/rpc/`, `tests/lsp/` | Tested | `tooling/lsp.mdx`, `tooling/selfhost.mdx` |

## 二、V2.2 新增/变更关键 API 核验

| 模块 | 核心 API / 类型 | 源码签名与字段核验 | V2.2 文档状态 |
| --- | --- | --- | --- |
| `kiso/thread` | `start`, `join`, `join_checked`, `channel_new`, `channel_new_checked`, `send`, `receive`, `close`, `destroy` | `Received<T> { item: T; closed: bool; }`、`SendResult<T> { sent: bool; back: T; }`、`JoinResult { ok: bool; value: int64; }`、`ChannelResult<T> { channel: Channel<T>?; error: int64; }`；`join` 异常返回 `-22`；Darwin ARM64 控制块上限 `16384`（耗尽返回 `-12`） | 已修复旧文档 `got.ok`/`got.value` 错误字段并补充 Darwin ARM64 支持 |
| `kiso/reactor` | `open`, `submit`, `update`, `cancel`, `poll`, `wake`, `live`, `current`, `close` | 常量 `readable=1`, `writable=2`, `max_events=64`, `slot_limit=1048576`；`ReactorError` 5 变体；`PollResult { events, woken, stale, error }` | 已补全完整签名、代际检查与 GC 阻塞交互说明 |
| `kiso/net/tcp_async` | `listen`, `accept`, `connect`, `finish_connect`, `read`, `write`, `close`, `close_listener` | `AsyncError` 8 变体；`pending` / `eof` / `error` 互斥；全六平台均支持 | 已修正旧文档误标 Windows 为 unsupported 的错误 |
| `kiso/ffi` | Windows `kiso/ffi`、`kiso/ffi/linux`、`kiso/ffi/darwin` | 三平台按各自包路径区分加载、类型化调用、变参（Darwin）、聚合布局（Darwin）与原生内存缓冲区 | 已按五层能力边界重写并附真实平台示例 |
