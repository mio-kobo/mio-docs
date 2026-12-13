# Mio V2.2.0 文档与源码双向映射清单（全 86 文件）

> 共扫描 `86` 个文件（对应 `content/docs/v2.2/` 全部文档与元数据），源码基线：`mio-kobo/mio` `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`。

| # | 文档文件 | 涉及 API / 功能 | 对应源码 | 对应测试 | 问题等级 | 修改状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `development.mdx` | V2.2 基线/六平台矩阵/M19 边界 | `docs/parity/README.md`, `benchmarks/native-gc/m19c-acceptance.json` | `tests/bunko-matrix/`, `tests/runtime-abi/` | P0 | 已修复（基线/矩阵/M19/状态规范） |
| 2 | `getting-started.mdx` | V2.2 开发预览安装与构建流程 | `README.md`, `selfhost/cli/main.mio` | `examples/check.py` | P0 | 已重写（V2.2 源码构建与兼容说明） |
| 3 | `index.mdx` | V2.2 概览、语言/AOT/并发/FFI 导航 | `README.md`, `VERSION`, `CHANGELOG.md` | 全量原生 CI | P1 | 已保留并核验通过 |
| 4 | `internals/gc.mdx` | M19 分代 GC、LOS 与并发 GC 边界 | `bunko/kiso/aot/lower/generational.mio`, `bunko/kiso/runtime/gc/` | `benchmarks/native-gc/m19c-acceptance.json`, `tests/m19ef/` | P0 | 已修复（commit 链接与平台差异） |
| 5 | `internals/index.mdx` | Internals 入口 | `docs/runtime-abi.md` | `npm run check:links` | P2 | 已保留并核验 |
| 6 | `internals/memory-policy.mdx` | 内存预算、压力等级与 snapshot | `bunko/kiso/aot/lower/memory_policy.mio` | `benchmarks/native-gc/M19c.md` | P1 | 已修复（commit 链接） |
| 7 | `internals/meta.json` | Internals 导航标题 | `content/versions.json` | `npm run check:links` | P1 | 已修复（V2.1 -> V2.2） |
| 8 | `internals/mochi.mdx` | Mochi v16 字节码格式 | `internal/mochi/mochi.go`, `bunko/kiso/encoding/mochi/` | `bunko/kiso/encoding/mochi/decode_test.mio` | P2 | 已保留并核验通过 |
| 9 | `internals/native-aot.mdx` | 六平台 Native AOT、M18 历史链 | `selfhost/native-aot*`, `bunko/kiso/aot/` | `docs/parity/README.md`, `tests/runtime-abi/` | P1 | 已更新（V2.2 标题与矩阵链接） |
| 10 | `kiso/aot-arm64.mdx` | `kiso/kiso/aot/arm64` 标准库接口 | `bunko/kiso/kiso/aot/arm64/` | `bunko/kiso/kiso/aot/arm64/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 11 | `kiso/aot-lower-nativefs.mdx` | `kiso/kiso/aot/lower/nativefs` 标准库接口 | `bunko/kiso/kiso/aot/lower/nativefs/` | `bunko/kiso/kiso/aot/lower/nativefs/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 12 | `kiso/aot-lower-types.mdx` | `kiso/kiso/aot/lower/types` 标准库接口 | `bunko/kiso/kiso/aot/lower/types/` | `bunko/kiso/kiso/aot/lower/types/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 13 | `kiso/aot-lower.mdx` | `kiso/kiso/aot/lower` 标准库接口 | `bunko/kiso/kiso/aot/lower/` | `bunko/kiso/kiso/aot/lower/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 14 | `kiso/aot-macho.mdx` | `kiso/kiso/aot/macho` 标准库接口 | `bunko/kiso/kiso/aot/macho/` | `bunko/kiso/kiso/aot/macho/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 15 | `kiso/aot-sign.mdx` | `kiso/kiso/aot/sign` 标准库接口 | `bunko/kiso/kiso/aot/sign/` | `bunko/kiso/kiso/aot/sign/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 16 | `kiso/api.mdx` | `kiso/kiso/api` 标准库接口 | `bunko/kiso/kiso/api/` | `bunko/kiso/kiso/api/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 17 | `kiso/array.mdx` | `kiso/kiso/array` 标准库接口 | `bunko/kiso/kiso/array/` | `bunko/kiso/kiso/array/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 18 | `kiso/bytes.mdx` | `kiso/kiso/bytes` 标准库接口 | `bunko/kiso/kiso/bytes/` | `bunko/kiso/kiso/bytes/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 19 | `kiso/changes.mdx` | `kiso/kiso/changes` 标准库接口 | `bunko/kiso/kiso/changes/` | `bunko/kiso/kiso/changes/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 20 | `kiso/convert.mdx` | `kiso/kiso/convert` 标准库接口 | `bunko/kiso/kiso/convert/` | `bunko/kiso/kiso/convert/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 21 | `kiso/crypto-sha256.mdx` | `kiso/kiso/crypto/sha256` 标准库接口 | `bunko/kiso/kiso/crypto/sha256/` | `bunko/kiso/kiso/crypto/sha256/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 22 | `kiso/encoding-binary.mdx` | `kiso/kiso/encoding/binary` 标准库接口 | `bunko/kiso/kiso/encoding/binary/` | `bunko/kiso/kiso/encoding/binary/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 23 | `kiso/encoding-json.mdx` | `kiso/kiso/encoding/json` 标准库接口 | `bunko/kiso/kiso/encoding/json/` | `bunko/kiso/kiso/encoding/json/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 24 | `kiso/encoding-mochi.mdx` | `kiso/kiso/encoding/mochi` 标准库接口 | `bunko/kiso/kiso/encoding/mochi/` | `bunko/kiso/kiso/encoding/mochi/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 25 | `kiso/ffi.mdx` | `kiso/ffi`, `ffi/linux`, `ffi/darwin` | `bunko/kiso/ffi/`, `docs/ffi-abi.md`, `docs/darwin-ffi-abi.md` | `tests/ffi/` | P1 | 已完善（三平台接口与五层边界） |
| 26 | `kiso/fs.mdx` | `kiso/kiso/fs` 标准库接口 | `bunko/kiso/kiso/fs/` | `bunko/kiso/kiso/fs/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 27 | `kiso/index.mdx` | Bunko 标准库模块索引 | `bunko/kiso/` | `tests/bunko-matrix/bunko-test-matrix.md` | P0 | 已修复（V2.2 归属与模块拆分） |
| 28 | `kiso/io.mdx` | `kiso/kiso/io` 标准库接口 | `bunko/kiso/kiso/io/` | `bunko/kiso/kiso/io/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 29 | `kiso/math.mdx` | `kiso/kiso/math` 标准库接口 | `bunko/kiso/kiso/math/` | `bunko/kiso/kiso/math/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 30 | `kiso/meta.json` | Kiso 导航元数据 | `bunko/kiso/` | `npm run check:links` | P2 | 已核验有效 |
| 31 | `kiso/net-tcp-async.mdx` | `kiso/net/tcp_async` 六平台非阻塞 TCP | `bunko/kiso/net/tcp_async/tcp_async.mio` | `bunko/kiso/net/tcp_async/tcp_async_test.mio` | P0 | 已修复（全六平台支持与完整示例） |
| 32 | `kiso/net-tcp.mdx` | `kiso/kiso/net/tcp` 标准库接口 | `bunko/kiso/kiso/net/tcp/` | `bunko/kiso/kiso/net/tcp/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 33 | `kiso/os.mdx` | `kiso/kiso/os` 标准库接口 | `bunko/kiso/kiso/os/` | `bunko/kiso/kiso/os/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 34 | `kiso/path.mdx` | `kiso/kiso/path` 标准库接口 | `bunko/kiso/kiso/path/` | `bunko/kiso/kiso/path/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 35 | `kiso/reactor.mdx` | `kiso/reactor` (`epoll`/`kqueue`) | `bunko/kiso/reactor/reactor.mio`, `docs/async-networking.md` | `tests/reactor/` | P1 | 已完善（签名/生命周期/可检查示例） |
| 36 | `kiso/regexp.mdx` | `kiso/kiso/regexp` 标准库接口 | `bunko/kiso/kiso/regexp/` | `bunko/kiso/kiso/regexp/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 37 | `kiso/string.mdx` | `kiso/kiso/string` 标准库接口 | `bunko/kiso/kiso/string/` | `bunko/kiso/kiso/string/*_test.mio` | P2 | 已修复（基线 commit 链接） |
| 38 | `kiso/testing.mdx` | `kiso/kiso/testing` 标准库接口 | `bunko/kiso/kiso/testing/` | `bunko/kiso/kiso/testing/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 39 | `kiso/thread.mdx` | `kiso/thread`, `Channel<T>`, `yuzuru` | `bunko/kiso/thread/thread.mio`, `docs/concurrency.md` | `tests/threads/`, `benchmarks/threads/` | P0 | 已修复（Darwin ARM64 支持与字段） |
| 40 | `kiso/utf8.mdx` | `kiso/kiso/utf8` 标准库接口 | `bunko/kiso/kiso/utf8/` | `bunko/kiso/kiso/utf8/*_test.mio` | P2 | 已核验（与 V2.2 源码一致） |
| 41 | `learn/arrays.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 42 | `learn/closures-function-values.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 43 | `learn/comments.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 44 | `learn/condition.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 45 | `learn/constant-variable.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 46 | `learn/datatype.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 47 | `learn/enums-pattern-matching.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 48 | `learn/function.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 49 | `learn/generic-constraints.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 50 | `learn/generics.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 51 | `learn/grammer.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 52 | `learn/identifiers.mdx` | 标识符与 V06 保留关键字（19 个） | `internal/token/token.go`, `selfhost/lexer/` | `internal/typecheck/ownership_test.go` | P1 | 已修复（补充 `yuzuru`） |
| 53 | `learn/index.mdx` | V2.2 学习指南导航 | `internal/token/token.go` | `npm run check:links` | P1 | 已更新（V2.2 学习指南） |
| 54 | `learn/literals.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 55 | `learn/loop.mdx` | 可空类型与循环回边收窄规则 | `internal/typecheck/nullable.go` | `TestNullableLoopNarrowing` | P1 | 已更新（V2.2 循环回边规则） |
| 56 | `learn/map.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 57 | `learn/meta.json` | Learn 导航元数据 | `learn/` | `npm run check:links` | P2 | 已核验有效 |
| 58 | `learn/nullable-types.mdx` | 可空类型与循环回边收窄规则 | `internal/typecheck/nullable.go` | `TestNullableLoopNarrowing` | P1 | 已更新（V2.2 循环回边规则） |
| 59 | `learn/operators.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 60 | `learn/packages.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 61 | `learn/scope.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 62 | `learn/string.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 63 | `learn/structs.mdx` | 通用语言基础规则（V2.0/V2.1/V2.2 共通） | `internal/parser/`, `selfhost/parser/` | `internal/typecheck/` | P1 | 已统一版本说明 |
| 64 | `meta.json` | V2.2 根导航元数据 | `content/versions.json` | `npm run check:versions` | P1 | 已核验有效 |
| 65 | `migration.mdx` | V2.1 -> V2.2 迁移与破坏性变更 | `CHANGELOG.md`, `internal/token/token.go`, `selfhost/cli/main.mio` | `tests/formatter/`, `tests/threads/` | P1 | 已核验通过 |
| 66 | `reference/builtins.mdx` | 语言规范参考 | `internal/typecheck/`, `selfhost/typecheck/` | `selfhost/typecheck/` | P2 | 已核验与编译器一致 |
| 67 | `reference/c-abi.mdx` | `= c` 声明、`export` 导出与平台类型差异 | `docs/ffi-abi.md`, `docs/darwin-ffi-abi.md`, `docs/linux-dynamic-libraries.md` | `tests/ffi/`, `tests/shared/`, `tests/windows-dll/` | P0 | 已修复（三平台 `bool`/`[]uint8`/语法差异） |
| 68 | `reference/collections.mdx` | 语言规范参考 | `internal/typecheck/`, `selfhost/typecheck/` | `selfhost/typecheck/` | P2 | 已核验与编译器一致 |
| 69 | `reference/concurrency.mdx` | `yuzuru` 所有权转移与跨函数效应 | `internal/typecheck/ownership.go`, `selfhost/typecheck/ownership.mio` | `tests/threads/`, `ownership_test.go` | P1 | 已完善（状态流转与诊断码） |
| 70 | `reference/functions.mdx` | 语言规范参考 | `internal/typecheck/`, `selfhost/typecheck/` | `selfhost/typecheck/` | P2 | 已核验与编译器一致 |
| 71 | `reference/index.mdx` | 语言规范参考 | `internal/typecheck/`, `selfhost/typecheck/` | `selfhost/typecheck/` | P2 | 已核验与编译器一致 |
| 72 | `reference/meta.json` | Reference 导航元数据 | `reference/` | `npm run check:links` | P2 | 已核验有效 |
| 73 | `reference/modules.mdx` | 语言规范参考 | `internal/typecheck/`, `selfhost/typecheck/` | `selfhost/typecheck/` | P2 | 已核验与编译器一致 |
| 74 | `reference/syntax.mdx` | V06 语法、关键字与运算符优先级 | `internal/token/token.go`, `selfhost/parser/` | `selfhost/typecheck/` | P1 | 已修复（补充 `yuzuru` 与 `export`） |
| 75 | `reference/types.mdx` | 基础/派生类型与 `cptr`/`resource` | `internal/typecheck/type.go` | `selfhost/typecheck/` | P1 | 已更新（补充 `cptr` 与 `resource`） |
| 76 | `tooling/cli.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 77 | `tooling/distribution.mdx` | Core/Full 发行包与 V2.2.0 自举配置 | `scripts/distribution/bootstrap.py`, `selfhost/bunkopath/` | `scripts/ci/release_isolation.py` | P1 | 已更新（V2.2.0 自举配置说明） |
| 78 | `tooling/docker.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 79 | `tooling/editors.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 80 | `tooling/index.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 81 | `tooling/lsp.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 82 | `tooling/meta.json` | Tooling 导航标题 | `content/versions.json` | `npm run check:links` | P1 | 已修复（V2.1 -> V2.2） |
| 83 | `tooling/native-cli.mdx` | Native CLI 命令、六平台目标与共享库选项 | `selfhost/cli/main.mio`, `selfhost/usage/usage.mio` | `selfhost/cli/test.sh`, `tests/i18n/` | P0 | 已更新（V2.2 命令与交叉编译） |
| 84 | `tooling/selfhost.mdx` | 自托管前端、Pipeline 与 LSP 能力 | `selfhost/pipeline/`, `selfhost/lsp/rpc/` | `selfhost/test.sh`, `tests/lsp/` | P0 | 已修复（LSP 重命名/格式化与基线引用） |
| 85 | `tooling/troubleshooting.mdx` | 工具链文档 | `selfhost/`, `editors/` | `tests/` | P2 | 已核验并保留 |
| 86 | `tooling/verification.mdx` | V2.2 开发验证 vs V2.1 正式验证 | `docs/testing.md`, `docs/parity/README.md` | `scripts/distribution/bootstrap.py` | P0 | 已修复（区分 V2.2 与 V2.1 范围） |
