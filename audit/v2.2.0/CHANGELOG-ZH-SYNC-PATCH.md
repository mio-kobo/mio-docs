# `docs/CHANGELOG.zh-CN.md` 同步补丁建议（只读参考）

> **说明：** 根据“只读 `mio` 核心仓库、不直接修改核心仓库”的原则，本文件提供针对 `mio/docs/CHANGELOG.zh-CN.md` 的建议同步补丁。英文原文来自 `mio` 仓库 `Mio-2.2.0` 基线提交 `86d3e4a759b8190a0584c420d26557b45acb395f` 的 `CHANGELOG.md` 第 7–15 行。

## 对应英文原文（`CHANGELOG.md` 第 7–15 行）

```markdown
## 2.2.0 — Unreleased

- Release preparation can list bootstrap profiles with `bootstrap.py --list`. Core and Full release archives target macOS ARM64, Linux AMD64 and Windows AMD64.

- Both frontends reject use of a nullable value when its earlier non-null proof can be invalidated on a loop backedge. A direct non-null loop guard still narrows the value in the body.
- On Linux AMD64, the native collector can run while another thread blocks in TCP connect, accept, read, write or Reactor poll. References used by the pending system call remain rooted until the thread rejoins the running mutators.
- On macOS ARM64 and Linux AMD64, an invalid, stale, concurrently claimed or self-join handle returns `-22`. Use `thread.join_checked` to distinguish a join error from a worker that returned `-22`.
- On macOS ARM64, the process can allocate 16,384 Channel control blocks over its lifetime. `thread.channel_new_checked` returns `channel == mu` and `error == -12` after exhaustion. Previously created channels remain usable. A destroyed Channel's control block stays reserved until process exit.
- Nonblocking TCP is available on the six native AOT targets. Reactor uses epoll on Linux and kqueue on macOS. Windows Reactor and native threads and Channels outside macOS ARM64 and Linux AMD64 remain unsupported. [Networking and target details](docs/async-networking.md)
- The stable workflow has an explicit 2.2.0 profile for the pinned native v2.1 seed. Stable artifacts require the tagged branch tip, native fixed points and release attestation. [Stable distribution checks](docs/testing.md#stable-distribution-and-trusted-bootstrap-seeds)
```

## 建议替换的中文内容（`docs/CHANGELOG.zh-CN.md` 第 7–9 行）

```markdown
## 2.2.0 — 未发布

- 发行预检可用 `bootstrap.py --list` 列出自举配置。正式 Core 和 Full 发行归档面向 macOS ARM64、Linux AMD64 与 Windows AMD64。
- 两个前端都会在循环回边可能使先前的非空证明失效时，拒绝继续使用该可空值；直接写在循环条件上的非空守卫仍可在循环体内收窄类型。
- 在 Linux AMD64 上，当某个线程阻塞在 TCP `connect`、`accept`、`read`、`write` 或 Reactor `poll` 时，原生垃圾回收器仍可推进收集；挂起系统调用所引用的对象会保持为根，直到该线程重新加入运行中的 Mutator。
- 在 macOS ARM64 与 Linux AMD64 上，对无效、过期、已被并发认领或自身句柄调用 `join` 会返回 `-22`。请使用 `thread.join_checked` 区分真正的 `join` 错误与工作线程正常返回 `-22` 的情况。
- 在 macOS ARM64 上，单进程生命周期内最多可分配 16,384 个 Channel 控制块。耗尽后 `thread.channel_new_checked` 会返回 `channel == mu` 且 `error == -12`；此前已创建的通道仍可继续使用，已销毁通道的控制块会保留至进程退出。
- 非阻塞 TCP 已覆盖全部六个 Native AOT 目标。Reactor 在 Linux 上使用 `epoll`，在 macOS 上使用 `kqueue`。Windows 暂不支持 Reactor，macOS ARM64 与 Linux AMD64 之外的目标暂不支持原生线程与 Channel。详见[网络与目标平台说明](async-networking.md)。
- 稳定版发行工作流已为 `2.2.0` 登记固定的原生 v2.1 自举 Seed 配置。正式稳定产物要求精确对应打标分支顶端、原生固定点与发布签名证明。详见[稳定版分发检查](testing.md#stable-distribution-and-trusted-bootstrap-seeds)。
```

> 注：英文 `CHANGELOG.md` 自身仅记录了上述 7 条条目；`Mio-2.2.0` 分支此前已合入的 `yuzuru`（V06）、六平台 AOT、共享库（`--shared`/`--kind=dylib`/`--emit=dll`）、`kiso/ffi*` 与 `mio fmt` 等特性尚未全部回溯补入英文 `CHANGELOG.md`。
