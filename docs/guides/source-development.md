---
slug: /Guides/SourceDevelopment
---

# 源码开发环境

使用 Go 1.27.3+，前端使用 Bun 1.3.11。开发基线为 PostgreSQL 18，CI 同时测试 16 和 17。安装与 PostgreSQL 主版本匹配的 TimescaleDB。默认还需要 Redis 6.2.0+，本地调试可用 `--no-redis`。

## Dash 源码运行

在 Dash 仓库根目录复制配置模板，设置管理员密码。密码至少 8 个可见 ASCII 字符，不能包含空白。

```bash
cp configs/config.example.yaml config.local.yaml
export monitor_dash_pwd='<password>'
```

编辑 `config.local.yaml`，核对 `app.listen`、`app.public_url`、数据库连接和 `redis.addr`。公开地址必须是根路径 URL。`auth.jwt_signing_key` 至少 32 字节，首尾不得有空白。完整字段见 [Dash 配置](../configuration/dash.md)。

在仓库根目录执行迁移，再启动 Dash。

```bash
go run ./cmd/dash migrate -config config.local.yaml
go run ./cmd/dash -debug
```

本地不运行 Redis 时，改用以下启动命令。

```bash
go run ./cmd/dash -debug --no-redis
```

`--no-redis` 下管理员会话和前台缓存存在进程内存，重启即失效。告警 pending/cooldown 和 MTProto 登录态无论是否使用 Redis 都属于进程内存；开放告警事件和通知 outbox 保存在 PostgreSQL。

## 前端开发

```bash
cd web
bun install --frozen-lockfile
FRONT_TEST_API=http://127.0.0.1:8080 bun run dev
```

Vite 开发服务器只代理 `/api` 和 `/theme`。前端代码仍使用同源相对路径。

## 节点手工运行

本地模式：

```bash
./node local 0.0.0.0 9100
```

Push 模式：

```bash
./node report install https://dash.example.com/api/node/metrics '<node-secret>'
./node push 3
```

指定网卡：

```bash
./node push 3 --net eth0,eth1
```

严格 HTTPS：

```bash
./node report install https://dash.example.com/api/node/metrics '<node-secret>' --require-https
./node push 3 --require-https
```

## 手工构建

[构建指南](./build.md)列出了 Dash 发布包和 Ithiltir-node 的构建命令。手工部署时需自行配置服务、日志轮转、反向代理、TLS 和备份。
