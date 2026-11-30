# Mio V2.2.0 Learn · 异步 TCP 与 Reactor 示例

本目录包含 `content/docs/v2.2/learn/` 第 05–08 篇异步网络教程对应的完整 `.mio` 示例源码（基于 `Mio-2.2.0` 提交 `86d3e4a759b8190a0584c420d26557b45acb395f`）。

## 示例清单

| 文件 | 对应教程 | 运行平台要求 |
| --- | --- | --- |
| `05_reactor_basics.mio` | `async-tcp-basics.mdx` | Linux (`epoll`)、macOS (`kqueue`) |
| `06_echo_server.mio` | `async-tcp-server.mdx` | Linux (`epoll`)、macOS (`kqueue`) |
| `07_tcp_client.mio` | `async-tcp-client.mdx` | Linux (`epoll`)、macOS (`kqueue`) |
| `08_concurrent_tcp_server.mio` | `concurrent-tcp-server.mdx` | `linux-amd64`、`darwin-arm64`（同时支持 `kiso/thread` 与 `kiso/reactor`） |

## 运行与测试

```sh
# 1. 启动异步 Echo Server（需使用 Mio-2.2.0 原生 CLI）
mio run examples/learn/async-tcp/06_echo_server.mio

# 2. 使用 nc 或异步 Client 测试（另一终端）
nc 127.0.0.1 18082
mio run examples/learn/async-tcp/07_tcp_client.mio
```
