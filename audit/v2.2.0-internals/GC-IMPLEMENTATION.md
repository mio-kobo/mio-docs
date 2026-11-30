# Mio V2.2.0 GC 实现与验收状态审计（Commit `86d3e4a7`）

## 1. 平台 GC 策略总览

| 目标平台 | 实际默认 GC 实现 | 代际与 LOS | 多 Mutator 支持 | 验收状态 |
| --- | --- | --- | --- | --- |
| `darwin-arm64` | 非移动式精确分代 STW（`generational-v1`） | Young / Old（年龄 2..8），Remembered Set，128 KiB LOS | 协作式 Epoch + 分配锁（`kiso/thread`） | M19c 单线程独立 `PASS`；`m19_release_gate` 仍为 `BLOCKED` |
| `linux-arm64` | 复用 `kiso/aot/lower` ARM64 Lowering | 共享 `lower.mio` 分代/LOS 运行时（通过 `linuxabi.mio` 系统调用） | Unsupported（线程未接入） | Tested（单线程原生可执行验证） |
| `windows-arm64` | 复用 `kiso/aot/lower` ARM64 Lowering | 共享 `lower.mio` 分代/LOS 运行时（通过 `winabi.mio` Win32 适配） | Unsupported | Tested（单线程原生可执行验证） |
| `linux-amd64` | 非移动式精确单代 Mark-Sweep（`x64-marksweep-v1`） | 单代，66 槽空闲链表（16..512B 精确 bin + 大块链表），无独立 LOS | STW Safepoint + 64 槽栈池 + 24–56B 线程缓存 | Tested（含多线程原生测试） |
| `darwin-amd64` | 复用 `lowerlinux` x86-64 Lowering（通过 `darwinabi.mio`） | 单代 Mark-Sweep，无 LOS | Unsupported（`compile_parts` 拒绝） | Tested（单线程原生可执行验证） |
| `windows-amd64` | 默认 `lowerwin` 无堆标量子集；扩展 `lowerwinrt` 为 `x64-marksweep-v1` | 单代 Mark-Sweep，无 LOS | Unsupported | Tested |

## 2. Darwin ARM64 分代 GC 细节（`kiso/aot/lower/generational.mio`）

### 2.1 分代与晋升

- **对象注册（`gen_register`）**：新分配对象通过 Side Metadata（`side(header) = end + header - origin`）插入 `gen_YoungHead`（元数据偏移 `1048`）链表。
- **Minor GC（`gen_minor`）**：
  - 扫描 Shadow Frame 根链（`x24`）及 Remembered Set（`gen_RememberedHead`，偏移 `1056`）。
  - 存活年轻对象年龄 +1；当年龄达到 `promotion_threshold`（偏移 `1072`，动态自适应范围为 `2..8`：`minimum_promotion_age = 2`, `maximum_promotion_age = 8`）时，原址标记为 Old（bit 35，非移动晋升），并加入 `gen_RememberedHead` 以便后续跨代追踪。
  - 死亡普通对象归入 **39 级空闲链表**（`free_class_count = 39`：0..30 为 16B 步长精确类，31 为 496..1023B，32..38 为 1 KiB 起 2 的幂次分箱），每次最多扫描 8 块并支持 ≥32B 余量切分。
- **Major GC（`gen_major`）**：
  - 策略（`runtime_collect`）：每 8 次 Minor GC 且存在 Old 对象时触发一次 Major；或在分配耗尽重试路径触发。
  - 清扫整个 Arena 并合并相邻死亡块（`runtime_sweep_merge`），尾部死亡块直接回退 bump 指针；随后调用 `gen_rebuild` 重建 Young 链与 Remembered Set。

### 2.2 写屏障（`emit_gen_remember`）

- 触发点：数组元素写入（`emit_set_index`）、`array.push`/`append_all`、Map 插入/覆盖、捕获 Cell 赋值（`OpSetLocal`）、Upvalue 赋值（`OpSetUpvalue`）。
- 逻辑：检查 `owner` 对象头是否属于 Old 代且尚未在 Remembered Set 中（bit 40），若是则将其头插入 `gen_RememberedHead`。

### 2.3 Large Object Space（`kiso/aot/lower/large_objects.mio`）

- **阈值**：`align16(payload + 16) >= 131072`（`gc.default_los_threshold = 128 KiB`）。
- **映射布局**：独立 `mmap` 映射，长度按 Darwin **16 KiB（`16384`）页对齐**；前缀 32 字节依次为 `+0 all_next`、`+8 mapping_bytes`、`+16 young_next`、`+24 remembered_next`，`+32` 为对象头，`+48` 为 Payload。Side Metadata 位于 `header - 16`。
- **回收**：共享 Young/Old 生命周期；死亡后清除 type，普通 GC 调用 `los_prune` **每次最多同步 `munmap` 8 个死亡映射**，分配压力重试路径调用 `los_prune_pressure` 做有界全量释放。

## 3. 实验性并发 Old GC（`M19ef`）真实状态

源码中包含 Darwin ARM64 `M19ef` 并发 Old Mark、SATB 写屏障与 Concurrent Sweep 实现：
- `bunko/kiso/runtime/gc/`：`protocol.mio`（状态机与不变量检查）、`old_mark.mio`、`old_satb.mio`、`old_sweep.mio`、`work_queue.mio`。
- `bunko/kiso/aot/lower/`：`old_satb.mio`、`old_sweep.mio`、`old_pause.mio`、`old_roots.mio`、`stw_bridge.mio`（仅在内部入口 `compile_with_old_mark_proto` / `compile_with_concurrent_old` 开启 `old_mark_proto_enabled` / `old_sweep_enabled` 标签时注入）。
- `tests/m19ef/`：独立开发见证测试集。

**必须明确的边界：**
1. `M19ef` 仅限 Darwin ARM64，**默认完全关闭**；普通 `mio build` / `mio run` 不会启用并发 Old GC。
2. `benchmarks/native-gc/m19c-acceptance.json` 记录 `M19c` 独立功能 `PASS`，但 **`m19_release_gate` 为 `BLOCKED`**（因 `full-race` 30m 超时导致历史 `M19b` 为 `NOT_ACCEPTED`）。
3. `tests/m19ef/README.md` 明确记录 `M19e` 为 `NOT_ACCEPTED`，Hosted CI 中标记为 `NOT_RUN`。
4. **M19d**（基于快照的接纳控制）、**M19e**（并发 Old GC 总验收）、**M19f**（`High / Balanced / Low` 三档自动调优与分配速率预测校准）均**未完成/未默认启用**。
