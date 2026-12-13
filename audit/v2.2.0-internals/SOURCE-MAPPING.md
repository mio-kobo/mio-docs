# Mio V2.2.0 源码映射表（`SOURCE-MAPPING.md`）

**源码基线**：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`

本文档将 `content/docs/v2.2/internals/` 五个核心页面中的每项关键技术结论映射至真实源码路径、核心符号/函数、测试或验收文件及证据状态。

## 1. `internals/index.mdx` — V2.2 内部架构总览

| 文档结论 | 源码路径 | 关键符号/函数 | 测试文件 | 证据状态 |
| --- | --- | --- | --- | --- |
| 仓库主版本号为 `2.2.0`；Pure Mio CLI 输出 `mio v2.2.0-dev (pure Mio Native AOT; development candidate)`；Go CLI 输出 `2.2.0-dev` | `VERSION`, `go.mod`, `selfhost/cli/main.mio`, `cmd/mio/main.go` | `version_banner()`, `version` | `selfhost/cli/main_test.mio` | `Verified` |
| Pure Mio 源码前端完整实现词法、语法、符号解析、类型/控制流/可空性/所有权分析及 Mochi v16 生成 | `selfhost/frontend/compiler.mio`, `selfhost/lexer/`, `selfhost/parser/`, `selfhost/resolver/`, `selfhost/typecheck/`, `selfhost/codegen/compiler.mio` | `load_package()`, `compile_state()`, `analyze_source_with_progress()`, `check_ownership()`, `compile_native_modules()` | `selfhost/typecheck/*_test.mio`, `selfhost/codegen/*_test.mio` | `Verified` |
| Go 工具链仍承担参考 VM、差异测试与 WebAssembly Playground 编译目标（非全工具链去 Go） | `cmd/mio/main.go`, `cmd/mio-wasm/main.go`, `internal/vm/vm.go`, `internal/compiler/` | `main()`, `vm.New()`, `compiler.New()` | `internal/vm/vm_test.go`, `internal/compiler/compiler_test.go` | `Verified` |
| 信任自举种子仍为 `bootstrap-v2.1.0-seed.1`（`mio-v2.1.0-darwin-arm64`） | `.github/workflows/`, `tools/native-ci/` | `bootstrap-v2.1.0-seed.1` | `tools/native-ci/` | `Verified` |
| Native 管线将内存中的 Mochi v16 布局经解码与 Lowering 编译为六平台 Mach-O / ELF / PE32+ 可执行文件或动态库 | `selfhost/pipeline/compiler.mio`, `bunko/kiso/encoding/mochi/decode.mio`, `bunko/kiso/aot/` | `compile_native_to_file()`, `decode_program()`, `lower_program()` | `selfhost/pipeline/*_test.mio` | `Verified` |
| Kiso 标准库与 Runtime 边界：`bunko/kiso/runtime/` 提供 ABI/目标/布局定义，各平台 `lower*` 目录生成实际 Runtime 机器码 | `bunko/kiso/runtime/abi/abi.mio`, `bunko/kiso/runtime/target/target.mio`, `bunko/kiso/runtime/gc/layout.mio` | `Profile 1 (generational-v1)`, `Profile 2 (x64-marksweep-v1)` | `docs/runtime-abi.md` | `Verified` |

## 2. `internals/mochi.mdx` — Mochi 字节码格式与版本兼容性

| 文档结论 | 源码路径 | 关键符号/函数 | 测试文件 | 证据状态 |
| --- | --- | --- | --- | --- |
| Magic Header 为 `"MOCHI"`（5 字节），大端序，无填充/校验和/尾部冗余字节 | `internal/mochi/mochi.go`, `internal/mochi/validate.go`, `bunko/kiso/encoding/mochi/decode.mio` | `Magic = "MOCHI"`, `Decode()`, `decode_program()` | `internal/mochi/mochi_test.go` | `Verified` |
| Go 编码/解码/校验器与 Pure Mio 解码器/反汇编器均支持 **v1..v16**（`Version = 16`） | `internal/mochi/mochi.go`, `bunko/kiso/encoding/mochi/decode.mio`, `selfhost/disasm/disasm.mio` | `VersionV16 = 16`, `teisu VERSION: int64 = 16` | `internal/mochi/mochi_test.go`, `bunko/kiso/encoding/mochi/*_test.mio` | `Verified` |
| WebAssembly Playground (`cmd/mio-wasm`) 复用 Go `internal/mochi`（支持 v16），但缺失 V2.2 宿主模块与 `yuzuru` V06 运行时 | `cmd/mio-wasm/main.go`, `internal/mochi/mochi.go` | `compileAndRun()`, `runMioSource()` | `cmd/mio-wasm/` | `Verified` |
| `encode_layout` 默认输出 v14，而 `compile_native_modules` (`typed=hai`) 显式调用 `encode_layout_version(..., 16)` | `selfhost/codegen/encoder.mio`, `selfhost/codegen/compiler.mio` | `encode_layout()`, `encode_layout_version()`, `compile_native_modules()` | `selfhost/codegen/*_test.mio` | `Verified` |
| 操作码共 `1..67`：v15 新增 `OpTypeConstraint = 66`（1B 描述符 `1..17`），v16 新增 `OpCallTyped = 67`（2B 参数计数 + 1B 返回标志 `0/1`） | `internal/code/code.go`, `selfhost/codegen/opcode.mio`, `internal/mochi/validate.go` | `OpTypeConstraint`, `OpCallTyped`, `Lookup()` | `internal/code/code_test.go`, `internal/mochi/mochi_test.go` | `Verified` |
| 文件与段硬上限：单文件 64 MiB，常量/全局变量/函数/槽位上限 65,536，字符串/指令流上限 16 MiB | `internal/mochi/mochi.go`, `bunko/kiso/encoding/mochi/decode.mio` | `MaxFileBytes`, `MaxTableEntries`, `MaxStreamBytes` | `internal/mochi/validate_test.go` | `Verified` |

## 3. `internals/native-aot.mdx` — Native AOT 六平台编译架构

| 文档结论 | 源码路径 | 关键符号/函数 | 测试文件 | 证据状态 |
| --- | --- | --- | --- | --- |
| ARM64 三平台共享 `bunko/kiso/aot/lower/lower.mio`，通过 `abi` 参数区分 Darwin(0) / Linux(1) / Windows(2) | `bunko/kiso/aot/lower/lower.mio`, `bunko/kiso/aot/lower/linuxabi.mio`, `bunko/kiso/aot/lower/winabi.mio` | `lower_program_abi()`, `abi_linux()`, `abi_windows()` | `bunko/kiso/aot/lower/*_test.mio` | `Verified` |
| `darwin-arm64` 生成 Mach-O 与 ad-hoc 代码签名，支持 `--kind=dylib` | `bunko/kiso/aot/macho/`, `bunko/kiso/aot/macho/dylib.mio`, `bunko/kiso/aot/sign/` | `emit_macho()`, `emit_dylib()`, `codesign()` | `selfhost/pipeline/*_test.mio` | `Verified` |
| `linux-arm64` 与 `windows-arm64` 分别通过 `linuxarm64` -> `elf.executable_aarch64` 和 `winarm64` -> `pe.executable_machine(43620)` 打包 | `bunko/kiso/aot/linuxarm64/`, `bunko/kiso/aot/elf/`, `bunko/kiso/aot/winarm64/`, `bunko/kiso/aot/pe/` | `executable_aarch64()`, `executable_machine()` | `bunko/kiso/aot/elf/*_test.mio`, `bunko/kiso/aot/pe/*_test.mio` | `Verified` |
| `linux-amd64` 与 `darwin-amd64` 共享 `lowerlinux/`；`linux-amd64` 支持纯 Mio `ET_DYN` `--shared --linker native` 与 `clone` 多线程；`darwin-amd64` 显式拒绝线程（`UNSUPPORTED_THREADS_TARGET`） | `bunko/kiso/aot/lowerlinux/lowerlinux.mio`, `bunko/kiso/aot/elfdyn/`, `bunko/kiso/aot/machox64/`, `selfhost/pipeline/shared_linux.mio` | `compile_linux_amd64()`, `compile_darwin_amd64()`, `UNSUPPORTED_THREADS_TARGET` | `bunko/kiso/aot/lowerlinux/*_test.mio`, `selfhost/pipeline/*_test.mio` | `Verified` |
| `windows-amd64` 使用独立 `lowerwin/lowerwin.mio`（标量级 exe + `--emit=dll` 无状态 `int64` DLL），`lowerwinrt/gc.mio` 存放 `x64-marksweep-v1` 辅助逻辑 | `bunko/kiso/aot/lowerwin/lowerwin.mio`, `bunko/kiso/aot/lowerwinrt/gc.mio`, `bunko/kiso/aot/pe/` | `compile_windows_amd64()`, `compile_dynamic()` | `bunko/kiso/aot/lowerwin/*_test.mio` | `Verified` |

## 4. `internals/gc.mdx` — Runtime 与垃圾回收机制

| 文档结论 | 源码路径 | 关键符号/函数 | 测试文件 | 证据状态 |
| --- | --- | --- | --- | --- |
| RA-1 定义两套隔离 Runtime Profile：`generational-v1` (ARM64) 与 `x64-marksweep-v1` (x86-64) | `bunko/kiso/runtime/abi/abi.mio`, `docs/runtime-abi.md` | `generational-v1`, `x64-marksweep-v1` | `docs/runtime-abi.md` | `Verified` |
| ARM64 `generational-v1`：16B 对象头、16B 对齐、`type_id 100..107`、Shadow Frame 根（`x24`）、分配点 Safepoint、LOS 阈值 `131072` B、晋升年龄 `2..8`、写屏障 + Remembered Set | `bunko/kiso/aot/lower/generational.mio`, `bunko/kiso/aot/lower/large_objects.mio`, `bunko/kiso/runtime/gc/layout.mio` | `emit_gc_helpers()`, `emit_write_barrier()`, `emit_los_alloc()` | `benchmarks/native-gc/M19c.md`, `benchmarks/native-gc/m19c-acceptance.json` | `Verified` |
| x86-64 `x64-marksweep-v1`：16B 对象头（`[0] kind \| total_bytes << 8`, `[8] mark`）、8B 对齐、内联帧描述符（`jmp over; count; rbp-offsets`）、函数入口与回边 Safepoint、无 LOS、单代 Mark-Sweep + 66 级空闲链表 | `bunko/kiso/aot/lowerlinux/gc.mio`, `bunko/kiso/aot/lowerwinrt/gc.mio` | `emit_gc_runtime()`, `emit_safepoint_check()`, `emit_sweep()` | `bunko/kiso/aot/lowerlinux/*_test.mio` | `Verified` |
| `lowerlinux/gc.mio` 实际预留 `8589934592` B（8 GiB 虚拟地址空间，源码注释误写为 `1 GiB`）+ `536870912` B（512 MiB）标记栈，初始 GC 阈值 `33554432` B（32 MiB） | `bunko/kiso/aot/lowerlinux/gc.mio` | `mov_ri(code, rsi, 8589934592)` (L26), `536870912`, `33554432` | `bunko/kiso/aot/lowerlinux/*_test.mio` | `Verified`（源码注释存在 1 GiB/8 GiB 笔误，文档已按实际机器指令标注） |
| `linux-amd64` 线程实现基于 raw `clone`（`clone_flags = 4001536`）、`arch_prctl(ARCH_SET_FS)` TLS、1 MiB 栈 + 4 KiB 保护页、`stack_pool_max = 64`、每线程 24..56 B 块缓存（64 块填充）及 `futex` 休眠，与 `= c` 互斥 | `bunko/kiso/aot/lowerlinux/mutators.mio` | `clone_flags`, `stack_pool_max`, `rec_cache`, `futex_wait()` | `bunko/kiso/aot/lowerlinux/*_test.mio` | `Verified` |
| `darwin-arm64` 线程实现基于 `pthread`、`worker_roots.mio`、`worker_alloc_lock` 与有界 Epoch 回收保留上限（`retain_limit = 16`） | `bunko/kiso/aot/lower/worker_roots.mio`, `bunko/kiso/aot/lower/generational.mio` | `worker_roots`, `worker_alloc_lock`, `retain_limit` | `benchmarks/native-gc/M19c.md` | `Verified` |
| M19 真实状态：`M19c`（Darwin ARM64 单线程）于 2026-10-26 `PASS`；`m19_release_gate = BLOCKED`；`M19b` (`full-race` 30m 超时) 与 `M19e` (`tests/m19ef` Seed 门控、Darwin 独占、CI `NOT_RUN`、非默认开启) 均 `NOT_ACCEPTED` | `benchmarks/native-gc/M19c.md`, `benchmarks/native-gc/m19c-acceptance.json`, `tests/m19ef/README.md`, `bunko/kiso/aot/lower/old_satb.mio`, `bunko/kiso/aot/lower/old_sweep.mio` | `m19_release_gate`, `old_satb`, `old_sweep` | `benchmarks/native-gc/m19c-acceptance.json`, `tests/m19ef/README.md` | `Verified` |

## 5. `internals/memory-policy.mdx` — 内存策略与压力观测

| 文档结论 | 源码路径 | 关键符号/函数 | 测试文件 | 证据状态 |
| --- | --- | --- | --- | --- |
| Darwin ARM64 堆常量：`default_heap = 134217728` (128 MiB)、`max_heap = 1073741824` (1 GiB)、`metadata = 3072`、页大小 `16384` (16 KiB)、初始提交前缀 `min(capacity, 1 MiB)`、尾部 `PROT_NONE` | `bunko/kiso/aot/lower/memory_runtime.mio`, `bunko/kiso/aot/lower/memory_policy.mio` | `runtime_default_heap_bytes`, `runtime_max_heap_bytes`, `runtime_metadata_bytes` | `benchmarks/native-gc/M19c.md` | `Verified` |
| 内存预算与侧元数据公式：`side(header) = end + header - origin`（LOS 为 `header - 16`）；`autocap = min(req, (hw_memsize - 256MiB)/12, (rlimit - 64KiB)/6)`（回退 16 MiB）；`HardCap = 3 * round_page(object_capacity) + 64 KiB` | `bunko/kiso/aot/lower/memory_runtime.mio`, `bunko/kiso/aot/lower/memory_policy.mio` | `compute_autocap()`, `compute_hard_cap()` | `benchmarks/native-gc/M19c.md` | `Verified` |
| 动态 GC 目标公式：`Goal = min(object_limit, max(1 MiB, 2*occupied + req_span + min(rate/20, object_limit/4)))` | `bunko/kiso/aot/lower/memory_policy.mio` | `compute_gc_goal()` | `benchmarks/native-gc/M19c.md` | `Verified` |
| LOS 回收节流：普通 GC 每次最多 `munmap` 归还 `8` 个死亡大对象（`los_prune`）；空闲链表共 `39` 个尺寸分级 | `bunko/kiso/aot/lower/large_objects.mio`, `bunko/kiso/aot/lower/generational.mio` | `los_prune`, `free_class_count = 39` | `benchmarks/native-gc/M19c.md` | `Verified` |
| 内存压力状态机：四级（`Normal=0 / Elevated=1 / High=2 / Critical=3`，阈值 70%/85%/95%），立即升级 + 3 次采样恢复，`CNTVCT_EL0` 按 1/16 秒节流查询 `kern.memorystatus_vm_pressure_level` | `bunko/kiso/aot/lower/memory_policy.mio` | `pressure_level`, `pressure_reasons (1/2/4/8/16)` | `benchmarks/native-gc/M19c.md` | `Verified` |
| `memory.snapshot` 为 8 个非原子 `uint64` 字，仅用于单线程/诊断观测，不保证多线程原子一致性 | `bunko/kiso/aot/lower/memory_runtime.mio` | `memory.snapshot` | `benchmarks/native-gc/M19c.md` | `Verified` |
