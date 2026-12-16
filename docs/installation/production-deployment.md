---
slug: /Install/ProductionDeployment
---

# 生产部署检查清单

## Dash 安装

在[单机部署](./all-in-one.md)的主机上检查服务和最近的启动日志。`dash.service` 应为 `active (running)`，版本接口应返回 Dash 和内置 Node 的版本号。

```bash
systemctl status dash.service
journalctl -u dash.service -n 100 --no-pager
curl -fsS http://127.0.0.1:8080/api/version
```

## 必填配置

核对 [`/opt/Ithiltir-dash/configs/config.local.yaml`](../configuration/dash.md) 和 systemd 服务环境。

| 检查项 | 预期值 |
| --- | --- |
| `app.listen` | 本机回环地址，如 `127.0.0.1:8080` |
| `app.public_url` | 公开的 HTTPS 根地址，如 `https://dash.example.com` |
| `http.trusted_proxies` | 仅包含本机反向代理使用的地址 |
| `database.*` | PostgreSQL 16+，TimescaleDB 与 PostgreSQL 主版本匹配 |
| `redis.addr` | Redis 6.2.0+，账号能执行 `PING` 和 `INFO server` |
| `auth.jwt_signing_key` | 至少 32 字节，首尾无空白 |
| `monitor_dash_pwd` | 服务环境变量，至少 8 个可见 ASCII 字符，无空白 |

## 数据库迁移

先[确认数据库版本](./upgrade.md#schema-version)。`0001`～`0012` 需先运行旧库迁移工具。空库和 `0013` 及以上版本由安装器或更新器自动迁移。手工部署、恢复备份或更换数据库连接后，在启动新版 Dash 前执行迁移。

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```

迁移失败时，先排查数据库连接、权限和扩展，迁移成功后再启动新版本。

## 反向代理

从外部网络检查[反向代理](./reverse-proxy.md)。首页、版本接口、主题和节点安装脚本应在同一域名下可用。

```bash
curl -I https://dash.example.com/
curl -fsS https://dash.example.com/api/version
curl -i https://dash.example.com/theme/runtime.json
curl -I https://dash.example.com/deploy/linux/install.sh
```

使用默认主题且未启用自定义 CSS 时，主题接口返回 `204`。

## 节点接入

[接入节点](./node-rollout.md)后，在使用 systemd 的 Linux 节点上检查服务，并核对上报域名和路径 `/api/node/metrics`。

```bash
systemctl status ithiltir-node.service
journalctl -u ithiltir-node.service -n 100 --no-pager
/var/lib/ithiltir-node/current/ithiltir-node report list
```

## 上线验证

1. 打开 `/login` 登录管理台，确认节点在线。
2. 查看该节点的历史曲线和流量统计。
3. 触发测试告警，确认[通知渠道](../configuration/notifications.md)收到消息。

## 备份

[备份 PostgreSQL 和 Dash 文件](../operations/backup-restore.md)，包括配置、主题目录和安装标识。将 `configs/notify-config.key` 与数据库备份分开保存。节点主机另存 `report.yaml`。

## 升级前检查

核对[版本说明](../release-notes.md)中的迁移要求和内置 Node 版本，完成备份后再[升级 Dash](./upgrade.md)。
