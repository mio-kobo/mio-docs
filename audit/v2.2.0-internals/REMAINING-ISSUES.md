# 遗留问题与未确认项清单（`REMAINING-ISSUES.md`）

**源码基线**：`mio-kobo/mio` 分支 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`

## 1. 源码本身存在的不一致或未决项（只记录，未修改 `mio` 源码）

1. **`lowerlinux/gc.mio` 虚拟预留注释与指令不一致**：
   - 源码 `bunko/kiso/aot/lowerlinux/gc.mio` 第 26 行注释写为 `1 GiB`，但实际生成的机器指令 `mov_ri(code, rsi, 8589934592)` 预留了 **`8 GiB`**（`8589934592` B）虚拟地址空间。
   - 处理方式：文档（`internals/memory-policy.mdx`、`internals/native-aot.mdx`、`RUNTIME-ARCHITECTURE.md`）均以实际指令 `8 GiB` 为准，并显式标注源码注释笔误。
2. **M19 总发布门禁处于阻塞状态**：
   - `benchmarks/native-gc/m19c-acceptance.json` 中 `M19c`（Darwin ARM64 单线程）为 `PASS`，但 `m19_release_gate` 为 `BLOCKED`；`M19b`（`full-race` 30 分钟超时）与 `M19e`（`tests/m19ef` Seed 门控并发 Old GC，Hosted CI `NOT_RUN`）均为 `NOT_ACCEPTED`；`M19d` 与 `M19f` 尚未实现。
3. **自举种子仍停留在 V2.1.0**：
   - `.github/workflows/` 与 `tools/native-ci/` 中的冷启动种子仍为 `bootstrap-v2.1.0-seed.1`（`mio-v2.1.0-darwin-arm64`），尚无 V2.2.0 正式发布级自举固定点归档。

## 2. 跨页面与后续工作观察

1. **`kiso/encoding-mochi.mdx` 与历史页面保留**：
   - `content/docs/v2.2/kiso/encoding-mochi.mdx` 明确写为“V2.0 的 Go Mochi Decoder 以 v14 为上限”，与历史发行二进制事实一致，本次未做不必要改写。
   - `content/docs/v2.2/tooling/verification.mdx` 中的 `Mochi v14` 表格条目属于历史 V2.0 验证记录引用，保留原样。
2. **未在浏览器端执行运行时 Mermaid 视觉截图回归**：
   - 已通过 `astro build`、`check:export` 与 `check:links`，但未启动 headless 浏览器对 Mermaid 渲染后的 SVG 排版进行逐页截图比对（记为 `NOT_RUN`）。
3. **未包含的检查**：
   - `npm run types:check`、`npm run check:examples`、`npm run check:playground`、`npm run check:tutorial` 未执行（`NOT_RUN`，本次修改均位于 `internals/` 与 `tooling/selfhost.mdx` 文字说明及 `audit/`）。
