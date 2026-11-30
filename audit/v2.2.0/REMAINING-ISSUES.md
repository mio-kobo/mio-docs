# Mio V2.2.0 文档与源码审计遗留问题

1. **英文 `CHANGELOG.md` 未完整收录早期 V2.2 特性**：`86d3e4a` 的英文 `CHANGELOG.md` 中 `## 2.2.0 — Unreleased` 仅列出了 7 条近期变更（`bootstrap.py --list`、循环回边收窄、Linux GC 阻塞进度、`join -22`、Darwin 16,384 控制块上限、非阻塞 TCP/Reactor 范围、`2.2.0` 自举配置），尚未回溯收录 `yuzuru`（V06）、六平台 AOT、共享库（`--shared`/`--kind=dylib`/`--emit=dll`）、`kiso/ffi*`、`mio fmt` 与 LSP 新能力；本次中文同步补丁严格与当前英文原文保持逐条对齐。
2. **原生 V2.2 CLI 示例端到端执行（`NOT_RUN`）**：`kiso/thread`、`kiso/ffi/linux`、`kiso/ffi/darwin` 示例需在对应平台使用原生 `Mio-2.2.0` CLI 编译执行验证，当前仅通过 `Mio-2.2.0` 源码与测试夹具核对签名，未在本机执行原生二进制运行。
3. **外部 GitHub 链接在线复核**：`mio-kobo/mio` 仓库在本会话环境无法通过在线网络检查，所有指向 `mio-kobo/mio` 的链接均通过本地 `86d3e4a` 仓库路径与 tag 存在性核验，建议在有外网权限的 CI 中运行 `CHECK_EXTERNAL=1 npm run check:links` 复核。
4. **`M19` 并发 GC 与 `windows-amd64` DLL 仍处于受限状态**：
   - `m19_release_gate` 在历史记录中仍为 `BLOCKED`（`M19b` `full-race` 超时、`M19ef` 仅限 Darwin 且默认未启用、`M19f` 三档调优未实现）。
   - `windows-amd64` `--emit=dll` 当前仅支持无状态 `int64` 函数（0–16 参数），后续扩展仍待官方确认。
5. **待维护者确认的设计决策（来自 `docs/stabilization-ledger.md`）**：结构体相等性语义、`thread.start` 闭包捕获规则与通道控制块回收策略仍在核心仓库中标记为待决策项，文档当前按 `86d3e4a` 实际保守行为描述。
