# Mio V2.2.0 Learn · 并发编程示例

本目录包含 `content/docs/v2.2/learn/` 第 01–04 篇并发教程对应的完整 `.mio` 示例源码（基于 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`）。

## 示例清单

| 文件 | 对应教程 | 运行平台要求 |
| --- | --- | --- |
| `01_hello_thread.mio` | `concurrency-basics.mdx` | `linux-amd64`、`darwin-arm64`（原生 CLI） |
| `01_parallel_sum.mio` | `concurrency-basics.mdx` | `linux-amd64`、`darwin-arm64`（原生 CLI） |
| `02_channel_spsc.mio` | `concurrency-channel.mdx` | `linux-amd64`、`darwin-arm64`（原生 CLI） |
| `02_channel_mpmc.mio` | `concurrency-channel.mdx` | `linux-amd64`、`darwin-arm64`（原生 CLI） |
| `03_yuzuru_ownership.mio` | `concurrency-ownership.mdx` | 全平台（纯语言特性，可在 Go 参考 VM 与原生 CLI 运行） |
| `04_worker_pool.mio` | `concurrency-worker-pool.mdx` | `linux-amd64`、`darwin-arm64`（原生 CLI） |

## 运行方式

```sh
# 仅使用 yuzuru 所有权转移的示例可在参考 CLI 或原生 CLI 运行
mio run examples/learn/concurrency/03_yuzuru_ownership.mio

# 使用 kiso/thread 的示例需使用 Mio-2.2.0 原生 CLI 在 linux-amd64 或 darwin-arm64 上运行
mio run examples/learn/concurrency/01_hello_thread.mio
mio run examples/learn/concurrency/04_worker_pool.mio
```
