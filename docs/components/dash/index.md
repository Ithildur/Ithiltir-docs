---
slug: /Dash
---

# Dash 概览

一个 Ithiltir Dash 进程提供看板、管理台、[HTTP API](../../reference/dash-api.md) 和[节点安装资源](./deploy.md)。

## 入口

| 路径 | 说明 |
| --- | --- |
| `/` | Web UI |
| `/login` | 管理员登录页 |
| `/api` | HTTP API |
| `/theme` | [主题资源](../../configuration/themes.md) |
| `/deploy` | 节点安装脚本和节点二进制 |

## 节点 Uptime

卡片底部的 45 个日条表示最近 45 个自然日，包含今天。日期按 Dash 的 `app.timezone` 划分；悬停或聚焦后使用方向键、Home、End 选择日期，可查看当天 24 个小时的在线率。小时明细加载完成后显示，Esc 关闭弹层。

在线率统计节点上报所覆盖的在线时长，与卡片标题下的主机启动后运行时间不同。今天和当前小时只计算已结束的分钟，日统计每 60 秒刷新。无观测数据的时段显示灰色；黄色和红色阈值在系统设置中调整。

默认向游客可见节点展示 Uptime，可以在系统设置中关闭。设置方法见 [访问控制](../../configuration/access.md)，统计和保留规则见 [数据保留和存储](../../operations/data-retention.md)。

## 运行形态

[安装 Dash](../../installation/dash-linux.md) 需要 PostgreSQL 16+、TimescaleDB 和 Redis。启用 [`--no-redis`](../../reference/dash-cli.md) 后，会话和前台缓存随进程重启而丢失。各类状态的存储位置见[系统架构](../../overview/architecture.md)。
