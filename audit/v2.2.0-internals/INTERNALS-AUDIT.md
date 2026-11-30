# Mio V2.2.0 Internals 专项审计报告（`INTERNALS-AUDIT.md`）

**文档基线**：`mio-kobo/mio-docs` 分支 `dev` (`e378e436d46a089218a5e815efc2d907649a15a5`) -> 审计重构分支 `docs/v2.2.0-internals-alignment`  
**源码基线**：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`

## 1. 核心偏差汇总（旧版文档 vs 真实源码）

| 审计页面 | 旧版文档关键偏差 | `Mio-2.2.0` (`86d3e4a7`) 真实源码实现 | 严重程度 |
| --- | --- | --- | --- |
| `internals/index.mdx` | 仍以 V2.1 为主叙事；架构图停留在“Go 前端 vs 自举后端”过渡态，未准确界定 Go 工具链与 Pure Mio 管线的边界 | Pure Mio 源码前端（词法/语法/类型/所有权/`codegen`）与 Native 管线已打通至 6 平台输出，但 Go 仍负责参考 VM、差异测试与 WebAssembly Playground (`cmd/mio-wasm`)；自举种子仍为 `bootstrap-v2.1.0-seed.1` | 高 |
| `internals/mochi.mdx` | 1) 声称 Go 解码器最高仅支持 Mochi v14（实际为 V2.0.0 历史行为）；2) 缺少 v15/v16 操作码与布局规则；3) 将 Mochi 描述为偏重独立 VM 执行格式 | Go `internal/mochi/mochi.go` 与 Pure Mio `bunko/kiso/encoding/mochi/decode.mio` 均已升级支持 **v1..v16**（`VersionV16 = 16`）；`selfhost/codegen/compiler.mio` (`typed=hai`) 在内存中生成 v16 交接给 Native Lowering；新增 `OpTypeConstraint = 66` (v15) 与 `OpCallTyped = 67` (v16) | 极高 |
| `internals/native-aot.mdx` | 沿用 V2.0 M18 三代自举流程图作为主架构，未体现 V2.2 六平台后端、共享库链接（Mach-O dylib / Linux `elfdyn` / Windows DLL）及平台 Runtime 差异 | ARM64 三平台共享 `lower/lower.mio`，x86-64 Linux/Darwin 共享 `lowerlinux/`，`windows-amd64` 独立使用 `lowerwin/`；各平台链接机制与 Runtime Profile（`generational-v1` vs `x64-marksweep-v1`）存在根本差异 | 极高 |
| `internals/gc.mdx` | 混用不同阶段状态，未严格区分 `generational-v1` 与 `x64-marksweep-v1` 架构差异，也未明确披露 M19 各子阶段的真实门禁与实验边界 | `M19c` 仅在 Darwin ARM64 单线程 `PASS`，`m19_release_gate = BLOCKED`；`M19b` 与 `M19e`（`old_satb` / `old_sweep`）均为 `NOT_ACCEPTED` 且受 Seed 门控、非默认开启；Linux/Windows x86-64 运行单代 `x64-marksweep-v1` | 极高 |
| `internals/memory-policy.mdx` | 缺乏源码级公式与常量溯源，未清晰隔离 Virtual Reservation、Committed Memory、Managed Heap Usage 与 RSS 四类指标，且未按平台拆解 | Darwin ARM64 采用 `autocap`、`HardCap`、`Goal`、16 KiB 页提交/`PROT_NONE`、`los_prune`（8 个/次）与 `CNTVCT_EL0` 节流四级压力状态机；`linux-amd64` 实为 8 GiB 预留（源码注释误写 1 GiB）+ 32 MiB 初始阈值；`memory.snapshot` 非线程安全 | 高 |
| `tooling/selfhost.mdx`（交叉页面） | 第 42 行仍称“旧 Go 解码器最高支持 v14，因此两类工具不能混用任意新版中间文件” | 与 `internal/mochi/mochi.go` (`VersionV16 = 16`) 直接矛盾（仅 V2.0.0 旧版发行二进制止步于 v14） | 中 |

## 2. 本次重构范围与完成策略

1. **完整重写 `content/docs/v2.2/internals/` 5 个核心页面及 `meta.json`**：
   - 使用统一状态标签体系：`Implemented`、`Tested`、`Verified`、`Experimental`、`Partial`、`Unsupported`、`Planned`。
   - 补齐至少 10 张架构、数据结构、内存布局与收集流程图（Mermaid），所有实验性并发 Old GC（M19ef）图表显式标注 `Experimental / NOT_ACCEPTED`。
   - 为所有关键结构体偏移、常量、计算公式与限制附上 `Mio-2.2.0` (`86d3e4a7`) 精确源码路径。
2. **交叉验证页面处理**：
   - 修复 `tooling/selfhost.mdx` 中“Go 解码器最高支持 v14”的直接技术矛盾，明确区分 V2.0.0 历史发布版与 V2.2.0 源码中的 `internal/mochi` (v16)。
   - 经核查 `development.mdx`、`tooling/native-cli.mdx`、`tooling/verification.mdx`、`reference/c-abi.mdx`、`kiso/thread.mdx`、`kiso/reactor.mdx`、`kiso/ffi.mdx` 无其它阻塞性矛盾，保持原样避免越界改写。
3. **专项审计文档交付**：
   - 已产出 `COMPILER-ARCHITECTURE.md`、`MOCHI-FORMAT-AUDIT.md`、`RUNTIME-ARCHITECTURE.md`、`GC-IMPLEMENTATION.md`、`PLATFORM-IMPLEMENTATION-MATRIX.md`、`SOURCE-MAPPING.md`、`INTERNALS-AUDIT.md`，后续验证阶段补齐 `VALIDATION-REPORT.md` 与 `REMAINING-ISSUES.md`。
