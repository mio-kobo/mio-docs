# Mio V2.2.0 编译器架构审计（Commit `86d3e4a7`）

## 1. 双实现边界：Go 参考工具链 vs 纯 Mio 自托管工具链

Mio V2.2.0（`VERSION = 2.2.0`，`go.mod = go 1.22.2`）同时维护两套编译器实现，二者职责与边界如下：

| 组件 | Go 参考实现（`cmd/`, `internal/`） | 纯 Mio 自托管实现（`selfhost/`, `bunko/kiso/`） | V2.2.0 定位 |
| --- | --- | --- | --- |
| CLI 入口 | `cmd/mio/main.go`（`Mio 2.2.0-dev`） | `selfhost/cli/main.mio`（`mio v2.2.0-dev`） | 正式发行与 Native CLI 使用纯 Mio；Go CLI 保留参考与测试 |
| 词法/语法分析 | `internal/lexer/`, `internal/parser/` | `selfhost/lexer/`, `selfhost/parser/` | 差分测试保持一致（`lexer_diff_test.go`, `parser_diff_test.go`） |
| 名称解析 | `internal/resolver/` | `selfhost/resolver/` | 差分测试保持一致（`resolver_diff_test.go`） |
| 类型/可空/控制流 | `internal/typecheck/`（`checker.go`, `nullable.go`） | `selfhost/typecheck/`（`checker.mio`, `flow.mio`, `type.mio`, `generic.mio`） | 差分测试保持一致（`typecheck_diff_test.go`） |
| 所有权分析（`yuzuru`） | `internal/typecheck/ownership.go` | `selfhost/typecheck/ownership.mio`（`check_ownership`） | 孪生实现，错误码一致（`ownership_diff_test.go`） |
| Mochi 代码生成 | `internal/compiler/compiler.go` + `internal/mochi/` | `selfhost/codegen/compiler.mio` + `encoder.mio` | `selfhost/codegen` 支持 `typed` 模式输出 v16 |
| 字节码执行（VM） | `internal/vm/vm.go` | 无（Native CLI 不内嵌 VM） | Go VM 仅用于参考、差分测试与 `cmd/mio-wasm` |
| Web Playground | `cmd/mio-wasm/main.go` + `internal/playground/` | 无 | 仍基于 Go 前端 + Go VM 编译为 `js/wasm` |
| Native AOT 后端 | 历史 `internal/aot/`（仅保留测试与参考） | `bunko/kiso/aot/*` + `selfhost/pipeline/*` | 纯 Mio 实现六平台机器码生成、镜像封装与原生链接 |
| 测试与 LSP | `internal/tester/`, `internal/lsp/` | `selfhost/testrunner/`, `selfhost/lsp/rpc/` | 纯 Mio CLI 内置原生测试运行器与 LSP |

> **关键结论**：纯 Mio Native CLI 已完整打通 `.mio → 前端 → Mochi 内存缓冲 → Native Lowering → 目标可执行文件/共享库`，但仓库中的 Go 参考前端、Go VM 与 `cmd/mio-wasm` 仍然由 Go 实现；且 V2.2.0 受信任自举链仍依赖不可变种子 `bootstrap-v2.1.0-seed.1`（`mio-v2.1.0-darwin-arm64`）。

## 2. 纯 Mio 源码前端与编译管线

### 2.1 前端加载与分析阶段（`selfhost/frontend/compiler.mio`）

1. **包发现与依赖递归（`load_package`）**：
   - 解析项目根、入口路径与 Bunko 标准库（`--bunko-root` / `MIO_BUNKO` / 内嵌 `selfhost/resources`）。
   - 支持内存覆盖层（`SourceOverlay`，供 LSP 未保存缓冲区及测试分发器 `mio_test_dispatch_test.mio` 使用）。
   - 按字典序（`insert_sorted`）加载包内 `.mio` 源码（`*_test.mio` 仅在 `test_entry` 匹配时纳入），检测循环导入（`E_IMPORT_CYCLE`）。
2. **词法与语法解析（`selfhost/lexer/`, `selfhost/parser/`）**：
   - `parser.parse_with_progress` 生成扁平化 `AST`（`ast.mio`），归一化相对导入路径，校验 `= c` 声明与测试函数签名（`E0601`）。
3. **名称解析（`selfhost/resolver/`）**：
   - `resolver.resolve_package_with_progress` 构建符号表、作用域链、节点绑定表（`NodeTable`）与闭包捕获列表（`captures`）。
4. **静态类型、控制流与所有权检查（`selfhost/typecheck/`）**：
   - `typecheck.check_package_with_progress` 执行类型推导、泛型检查（`generic.mio`）、常量折叠（`constant.mio`）、可空/控制流检查（`flow.mio`）。
   - 若无类型错误，调用 `check_ownership(env)`（`ownership.mio`）验证 `yuzuru` 显式所有权转移规则（如 `E0702` use-after-move）。
5. **Mochi 代码生成（`selfhost/codegen/compiler.mio`）**：
   - `codegen.compile_native_modules(resolved, checked, natives, qualified)` 以 `typed = hai` 模式编译：
     - 为泛型函数实例化单态化模板（`request_instance` / `compile_instances`）。
     - 为字段读取插入 `OP_TYPE_CONSTRAINT (66)`，为间接调用插入 `OP_CALL_TYPED (67)`。
     - 将 `mio/fs/runtime`、`mio/sys/socket`、`mio/os/runtime`、`mio/thread/runtime`、`mio/testing/runtime` 绑定为 `$mma::...` 布局签名。
     - 调用 `encode_layout_version(result_layout, 16)` 在内存中产出 Mochi v16 字节序列。

### 2.2 编译总管线图

```mermaid
flowchart TD
    Src[".mio 源码 + Bunko 标准库"] --> FE["selfhost/frontend/compiler.mio<br/>load_package"]
    FE --> Lex["selfhost/lexer & parser<br/>词法 / 语法 / AST"]
    Lex --> Res["selfhost/resolver<br/>符号 / 作用域 / Captures"]
    Res --> TC["selfhost/typecheck<br/>类型 / 流分析 / yuzuru 所有权"]
    TC --> CG["selfhost/codegen/compiler.mio<br/>单态化 + OP_TYPE_CONSTRAINT/CALL_TYPED"]
    CG -->|"Mochi v16 内存缓冲 (默认)<br/>或 --emit=mochi 落盘"| Pipe{"selfhost/pipeline & cli<br/>目标路由"}
    Pipe -->|"darwin-arm64 / linux-arm64 / windows-arm64"| ARM["kiso/aot/lower<br/>ARM64 Lowering + 分代/ABI适配"]
    Pipe -->|"linux-amd64 / darwin-amd64"| X64L["kiso/aot/lowerlinux<br/>x86-64 Lowering + Mark-Sweep"]
    Pipe -->|"windows-amd64"| X64W["kiso/aot/lowerwin<br/>Win64 Lowering (exe / dll)"]
    ARM --> BinA["macho / dylib / linuxarm64 / winarm64"]
    X64L --> BinL["elf / elfrel + elfdyn / machox64"]
    X64W --> BinW["pe (exe / dll)"]
```

## 3. CLI 命令路由（`selfhost/cli/main.mio`）

- `check`：仅执行 `frontend.analyze_source` 与非 C 目标的 `c_declaration_error` 校验。
- `build`：默认生成目标平台原生二进制；`--emit=mochi` 仅调用 `frontend.compile_source_target` 输出 `.mochi`；`--shared`（仅 `linux-amd64`）、`--kind=dylib`（仅 `darwin-arm64`）、`--emit=dll`（仅 `windows-amd64`）路由至对应共享库管线。
- `run`：在 `temporary_root()/mio-run-<pid>` 构建宿主原生镜像并 `os.spawn` 执行后清理。
- `exec`：读取外部 `.mochi` 文件（最高 v16），经对应目标后端编译为临时原生可执行文件后运行。
- `disasm`：调用 `selfhost/disasm/disasm.mio` 反汇编 `.mochi`。
- `test` / `fmt` / `lsp`：分别路由至 `selfhost/testrunner`、`selfhost/fmtcmd`、`selfhost/lsp/rpc`。
