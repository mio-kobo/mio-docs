# Mio V2.2.0 六平台功能支持矩阵

> 源码基线：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`（未发布开发预览）。
> 状态分级：`Implemented`（源码实现）、`Tested`（仓库/原生 CI 有对应测试）、`Verified`（正式 Release 归档验收，当前仅适用于 `v2.1.x`）、`Experimental`（实验性）、`Partial`（部分支持）、`Unsupported`（编译期或运行期 fail-closed 拒绝）、`Planned`（规划未实现）。

| 能力域 | `darwin-arm64`（主） | `linux-amd64`（主） | `linux-arm64`（次） | `darwin-amd64`（次） | `windows-amd64`（次） | `windows-arm64`（次） | 源码 / 证据依据 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Native AOT / 产物格式** | Tested（Mach-O） | Tested（静态/动态 ELF64） | Tested（静态 ELF64） | Tested（Mach-O） | Tested（PE32+） | Tested（PE32+） | `docs/parity/README.md`, `selfhost/native-aot*` |
| **Native CLI / 自举固定点** | Tested | Tested | Tested | Tested | Tested | Tested | `docs/parity/README.md`, `selfhost/cli/main.mio` |
| **Runtime ABI (RA-1)** | Tested（`generational-v1`） | Tested（`x64-marksweep-v1`） | Tested | Tested | Tested（`x64-marksweep-v1`） | Tested | `docs/runtime-abi.md`, `tests/runtime-abi/` |
| **GC 实现** | Tested（非移动分代 STW + 128 KiB LOS；`M19c` 单项 PASS，`m19_release_gate` BLOCKED；`M19ef` 并发 GC 为 Experimental 且默认未启用） | Tested（空闲链表标记清除；多线程模式含 24–56 B 每线程分配缓存） | Tested（标记清除） | Tested | Tested（标记清除） | Tested | `benchmarks/native-gc/m19c-acceptance.json`, `bunko/kiso/runtime/` |
| **阻塞 TCP（`kiso/net/tcp`）** | Tested | Tested | Tested | Tested | Tested（Winsock） | Tested | `docs/parity/README.md`, `bunko/kiso/net/tcp/` |
| **非阻塞 TCP（`kiso/net/tcp_async`）** | Tested | Tested | Tested | Tested | Tested | Tested | `docs/parity/README.md`, `docs/async-networking.md`, `bunko/kiso/net/tcp_async/` |
| **Reactor（`kiso/reactor`）** | Tested（`kqueue` + `EVFILT_USER`） | Tested（`epoll` + `eventfd`） | Tested（`epoll` + `eventfd`） | Tested（`kqueue` + `EVFILT_USER`） | Unsupported（`open` 返回 `Unsupported`） | Unsupported（`open` 返回 `Unsupported`） | `docs/async-networking.md`, `bunko/kiso/reactor/` |
| **原生线程（`kiso/thread`）** | Tested（`pthread` 桥接） | Tested（无 libc `clone` + 64 槽 1 MiB 栈池） | Unsupported | Unsupported | Unsupported | Unsupported | `CHANGELOG.md`, `docs/concurrency.md`, `bunko/kiso/thread/` |
| **Channel（`Channel<T>` MPMC）** | Tested（每进程累计 16,384 控制块上限，耗尽返回 `-12`） | Tested（`futex` 阻塞唤醒；`yuzuru` 零拷贝） | Unsupported | Unsupported | Unsupported | Unsupported | `CHANGELOG.md`, `bunko/kiso/thread/thread.mio` |
| **语言级 C ABI（`= c`）** | Tested（固定标量原型，含 `bool`） | Tested（标量、`bool`、`[]uint8`、`mio_ffi_indirect`） | Partial / 未独立覆盖 | Unsupported | Tested（静态 IAT 与 `mio.dynamic.dll`，拒绝裸 `bool`） | Unsupported | `docs/ffi-abi.md`, `docs/darwin-ffi-abi.md`, `docs/linux-dynamic-libraries.md` |
| **共享库生成** | Tested（`--kind dylib --export`，`@rpath` + ad-hoc 签名） | Tested（`--shared`，含 `--linker native` 纯 Mio `elfdyn`） | Unsupported | Unsupported | Experimental / Tested（`--emit=dll`，仅无状态 `int64`） | Unsupported | `docs/darwin-ffi-abi.md`, `docs/linux-amd64-shared-libraries.md`, `docs/windows-dll.md` |
| **运行时 FFI（`kiso/ffi*`）** | Tested（`kiso/ffi/darwin`，含变参 `variadic` 与 LP64 聚合布局） | Tested（`kiso/ffi/linux`，`glibc 2.34+`，不可与线程混用） | Unsupported | Unsupported | Tested（`kiso/ffi` + `mio_native_ffi.dll`） | Unsupported | `bunko/kiso/ffi/` |
