# Mio V2.2.0 Runtime 架构审计（Commit `86d3e4a7`）

## 1. Runtime ABI RA-1 与双对象布局体系

根据 `docs/runtime-abi.md` 与 `bunko/kiso/runtime/abi/abi.mio`（`contract_revision = 1`），所有原生目标必须保证相同的语言语义与精确根追踪，但**各目标二进制不共享堆**，因此源码中存在两套实际运行的布局配置文件（Profile）：

| 维度 | `generational-v1`（`profile_generational_v1 = 1`） | `x64-marksweep-v1`（`profile_x64_marksweep_v1 = 2`） |
| --- | --- | --- |
| 适用后端 | `kiso/aot/lower`（`darwin-arm64`、`linux-arm64`、`windows-arm64`） | `kiso/aot/lowerlinux`（`linux-amd64`、`darwin-amd64`）、`kiso/aot/lowerwinrt`（`windows-amd64` 扩展运行时） |
| 对象头大小 | 16 字节（两字：type_id \| GC 状态字节，Payload 长度） | 16 字节（`[0] kind \| total_bytes << 8`，`[8] mark word`） |
| 对齐与粒度 | 16 字节对齐 / 16 字节粒度 | 8 字节对齐 / 8 字节粒度 |
| 类型标识 | `type_id` `100..107`（100 struct, 101 array desc, 102 storage, 103 closure, 104 env, 105 cell, 106 box, 107 enum） | `kind` 字节（1 struct, 2 enum, 3 array, 4/5 backing, 6 string, 7 closure, 8 env, 9/10 cell, 11 box, 12/13/14 map, 0=free） |
| 精确根机制 | Shadow Frame 链（寄存器 `x24` 指向栈上 `{prev, count, roots...}`） | 内联帧描述符（调用/轮询点后 `jmp over; count; rbp-relative offsets...`） |
| 安全点（Safepoint） | 分配点（`runtime_alloc`；`--gc-stress` 下每次分配收集） | 函数入口与循环回边（`emit_poll`） |
| 堆虚拟地址保留 | `metadata_bytes (3072) + capacity * 2`（最大 1 GiB 对象区 + 1 GiB Side Metadata） | `lowerlinux`：`8 GiB`（`8589934592`）堆 + `512 MiB`（`536870912`）Mark Stack |
| 常量字符串 | 标记位 `id * 2 + 1`（跳过标记） | 代码段静态对象（`kind = 6`，位于堆外，跳过标记） |

> 注：`lowerwin/lowerwin.mio`（Windows AMD64 默认 exe/dll 路径）当前为无堆标量子集，不初始化 GC 堆；完整堆与 `kiso/aot/lowerwinrt` 用于扩展运行时路径。

## 2. 栈帧、根追踪与 Safepoint 机制

### 2.1 ARM64 后端（`kiso/aot/lower/lower.mio`）

- **寄存器约定**：`x19` 为操作数栈区基址，`x20` 为当前操作数栈字节偏移，`x21` 为局部变量区基址（其下方 `2048` 字节为捕获 Cell 槽），`x22` 为调用深度计数（上限 `1024`），`x23` 为元数据区基址，`x24` 为 Shadow Frame 链表头，`x25` 为闭包环境指针，`x28` 为常量字符串表基址。
- **Shadow Frame 结构**：每次可能触发 GC 的分配/调用前通过 `emit_shadow_push` 在原生栈上分配 `{ prev_x24 (+0), root_count (+8), root_0 (+16), ... }` 并更新 `x24`。仅将类型分析确认为堆引用的全局、Cell、Upvalue、局部与操作数槽写入 Shadow Frame，标量永不入根表。

### 2.2 x86-64 后端（`kiso/aot/lowerlinux/gc.mio`, `lowerwinrt/gc.mio`）

- **帧链扫描**：函数使用标准 `rbp` 帧链。每个 `call` 或 `emit_poll` 后紧跟 `jmp over; count; rbp_offset_0; ...; over:`。
- **GC 触发**：`rt.gc` 从 `[rsp]` 读取返回地址（即紧随其后的 `jmp` 指令位置），加 5 字节定位内联描述符并沿 `rbp` 链回溯所有活跃帧，结合 `rt.globals_map` 标记全部精确根。

## 3. 多 Mutator 与 TLS 协调机制

1. **`linux-amd64`（`kiso/aot/lowerlinux/mutators.mio`）**：
   - 仅当程序引用 `mio/thread/runtime` 时启用 `mutators` 标签路径（未引用线程的程序字节码完全不变）。
   - 使用原始 Linux `clone`（无 libc）创建线程，每个线程分配 **1 MiB** 栈（含 4 KiB `PROT_NONE` 保护页），并在 `join` 时通过 **64 槽栈池（`stack_pool_max = 64`）** 复用映射。
   - **TLS 与 Mutator 记录**：`arch_prctl(ARCH_SET_FS)` 将 `FS:[0]` 指向 128/256 字节 Mutator 记录，内含 `state`（`0=Running, 1=Parked, 2=Blocked, 3=Collecting`）、发布帧 `rec_rbp`/`rec_ret`、内核清零 `rec_tid` 与 **每线程 5 档小对象分配缓存（24/32/40/48/56 字节，每批从共享堆锁切分 64 块）**。
   - **STW 协议**：任一线程在 `emit_poll` 发现 `mut_want != 0` 或 `mut_stop != 0` 时，通过 `lock cmpxchg` 抢占 `mut_stop`，等待其余线程离开状态 0，完成全局/全线程 Mark-Sweep 后清空所有线程缓存并 `FUTEX_WAKE_PRIVATE` 唤醒停靠线程。
   - **阻塞区域**：`rt.blk_enter` / `rt.blk_leave` 在 socket/reactor 阻塞前发布栈链与 `rec_pin0`/`rec_pin1` 并切入状态 2。
   - **C ABI 互斥**：因使用裸 `clone` 与 `FS` TLS，不可与动态链接 `= c` 共存（`compile_parts` 显式报错 `E_CABI`）。

2. **`darwin-arm64`（`kiso/aot/lower/worker_roots.mio` + `kiso/runtime/os/darwin/thread.mio`）**：
   - 使用 `libSystem` 的 `pthread` 与 `pthread_key` 寄存器原生线程桥接。
   - 采用基于 `worker_alloc_lock` 快速路径与有界 Epoch 保留（`retain_limit = 16`）的协作式停顿（Cooperative Epoch），仅在引用 `mio/thread/runtime::start/join` 时启用。
