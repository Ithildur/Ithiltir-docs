---
slug: /Install
---

# 安装部署总览

只监控一台主机可以直接运行 [Node 本地模式](../components/node/local.md)。集中监控时先安装一个 Dash 实例，再从管理台获取每台节点的部署命令。

## 选择部署路径

| 目标 | 步骤 |
| --- | --- |
| 首次接入 Linux 节点 | [快速开始](../get-started/quick-start.md) |
| 在同一台主机部署 Dash、PostgreSQL、TimescaleDB 和 Redis | [单机生产部署](./all-in-one.md) · [上线检查](./production-deployment.md) |
| 安装指定版本或手工管理服务 | [运行要求](./requirements.md) · [安装 Dash](./dash-linux.md) |
| 更新已有实例 | [升级 Dash](./upgrade.md) |
| 本地开发 | [从源码运行](../guides/source-development.md) |

## 网络路径

将 `app.public_url` 设为 HTTPS 根地址，如 `https://dash.example.com`。用 [Nginx 或 Caddy](./reverse-proxy.md) 将 `/`、`/api`、`/theme` 和 `/deploy` 同源转发到 Dash。不支持 `/dash` 这样的路径前缀。

节点从 `/deploy` 下载安装脚本和二进制文件，向 `/api/node/metrics` 上报指标，向 `/api/node/static` 发送主机信息。节点主动连接 Dash，无需向 Dash 开放入站端口。

## 接入节点

按系统选择 [Linux](./node-linux.md)、[macOS](./node-macos.md) 或 [Windows](./node-windows.md) 安装脚本。[批量接入](./node-rollout.md)时每台主机使用独立密钥。采集 Proxmox VE 虚拟机信息还需配置 [PVE 监控](./pve.md)。
