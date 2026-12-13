# Mio V2.2.0 六平台内部实现矩阵（Commit `86d3e4a7`）

依据 `selfhost/cli/main.mio`、`selfhost/pipeline/*.mio`、`bunko/kiso/aot/*`、`bunko/kiso/runtime/abi/abi.mio` 与 `docs/runtime-abi.md` 整理：

| 内部维度 | `darwin-arm64`（主） | `linux-amd64`（主） | `linux-arm64`（次） | `darwin-amd64`（次） | `windows-amd64`（次） | `windows-arm64`（次） |
| --- | --- | --- | --- | --- | --- | --- |
| **Pipeline 入口** | `pipeline/compiler.mio` (`build_signed_source_linked`) | `pipeline/linux.mio` (`build_linux_source_linked`) | `pipeline/linux.mio` (`build_linux_arm64_source`) | `pipeline/linux.mio` (`build_darwin_amd64_source`) | `pipeline/windows.mio` (`build_windows_source_with_options`) | `pipeline/linux.mio` (`build_windows_arm64_source`) |
| **Lowering 后端** | `kiso/aot/lower` (ARM64) | `kiso/aot/lowerlinux` (x86-64) | `kiso/aot/lower` (`abi=1`, `linuxabi.mio`) | `kiso/aot/lowerlinux` (`darwinabi.mio`) | `kiso/aot/lowerwin` (标量子集) / `lowerwinrt` | `kiso/aot/lower` (`abi=2`, `winabi.mio`) |
| **二进制封装** | `kiso/aot/macho` + `kiso/aot/sign` (ad-hoc) | `kiso/aot/elf` (静态 ELF64) | `kiso/aot/linuxarm64` -> `elf.executable_aarch64` | `kiso/aot/machox64` (Mach-O x86-64) | `kiso/aot/pe` (PE32+ AMD64) | `kiso/aot/winarm64` -> `pe.executable_machine` (PE32+ ARM64) |
| **对象布局 Profile** | `generational-v1` (16B 对齐) | `x64-marksweep-v1` (8B 对齐) | 共享 `lower` 分代/16B 对齐 | 共享 `lowerlinux` 8B 对齐 | 标量子集（无堆）/ `x64-marksweep-v1` | 共享 `lower` 分代/16B 对齐 |
| **GC 机制** | 分代 STW (Young/Old + LOS)；并发 Old 仅实验未启用 | 单代 STW Mark-Sweep (8 GiB 预留, 32 MiB 初始阈值) | 共享 `lower` 分代 STW | 共享 `lowerlinux` 单代 Mark-Sweep | `lowerwin` 无 GC；`lowerwinrt` 单代 Mark-Sweep | 共享 `lower` 分代 STW |
| **内存策略与快照** | 支持 `--observe`、`memory.autocap`、4 级压力、LOS | 无 M19c 自适应策略与快照 | 共享 `lower` 内存原语（不支持 `--observe` CLI） | 无 | 无 | 共享 `lower` 内存原语（不支持 `--observe` CLI） |
| **多 Mutator / 线程** | Tested：`pthread` + Epoch + 分配锁（`worker_roots.mio`） | Tested：裸 `clone` + `FS` TLS + 64 槽栈池 + 24-56B 缓存 | Unsupported | Unsupported | Unsupported | Unsupported |
| **共享库与原生链接** | Tested：`--kind=dylib --export` (`macho/dylib.mio`) | Tested：`--shared` + `elfrel` + `elfdyn` (`--linker native`) | Unsupported | Unsupported | Tested：`--emit=dll`（仅无状态 `int64`） | Unsupported |
| **C ABI (`= c`)** | Tested（标量原型） | Tested（标量、`[]uint8`、`mio_ffi_indirect`；互斥线程） | Partial / 未独立验证 | Unsupported | Tested（静态 IAT + `"mio.dynamic.dll"`） | Unsupported（Lowering 拒绝） |
| **状态分级** | Tested（V2.2 未正式发版） | Tested（V2.2 未正式发版） | Tested | Tested | Tested | Tested |
