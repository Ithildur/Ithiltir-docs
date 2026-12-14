---
slug: /About
---

# 关于 Ithiltir

Ithiltir 用于监控 Linux、macOS 和 Windows 主机。Ithiltir-node 在每台主机上采集指标，可直接提供本地页面，也可以将数据上报给 Ithiltir Dash。

## 组件

- **单机监控**。以[本地模式](../components/node/local.md)启动 Node，访问 `http://127.0.0.1:9100/` 查看本机指标，无需部署数据库或 Dash。
- **集中监控**。[安装 Dash 并接入节点](../get-started/quick-start.md)，在同一个看板搜索主机、按分组筛选、查看历史曲线和[在线率](../components/dash/index.md)。节点主动上报，Dash 无需连接节点。

## 支持能力

- [监控 Proxmox VE](../installation/pve.md) 宿主机和虚拟机。
- 为节点离线、RAID 故障和 SMART 异常设置[告警](../configuration/alerts.md)和[通知](../configuration/notifications.md)。
- 按月统计[流量用量和 P95 带宽](../configuration/traffic.md)。
- 设置[访客权限](../configuration/access.md)，自定义[站点品牌和主题](../configuration/themes.md)。

## 部署模型

Dash 以单实例运行。PostgreSQL 和 TimescaleDB 保存配置与历史指标，Redis 默认保存会话和前台缓存。部署前可查阅[运行要求](../installation/requirements.md)和[系统架构](./architecture.md)。
