---
slug: /Operations
---

# 运维总览

## 日常检查

| 现象或任务 | 检查项 |
| --- | --- |
| 看板无法访问 | [检查 Dash 服务和日志](./logging.md)，从本机请求 `/api/version` |
| 节点离线 | [排查上报](./troubleshooting.md#节点不上线)，核对目标地址、证书和密钥 |
| 历史数据缺失 | 核对[采样与聚合保留期](./data-retention.md) |
| 写入延迟或磁盘占用增长 | 检查[性能与容量](./performance.md) |
| 更换主机或停用节点 | 按[节点生命周期](./node-lifecycle.md)处理上报配置和服务 |
| 对外开放看板 | 检查[服务权限和网络访问](./security-hardening.md) |

## 关键数据

[备份与恢复](./backup-restore.md)需要同时处理数据库和本机文件。默认安装目录为 `/opt/Ithiltir-dash/`。

| 位置 | 内容 |
| --- | --- |
| PostgreSQL | 节点、指标历史、告警、通知队列和系统设置 |
| `configs/config.local.yaml` | Dash 启动配置 |
| `configs/notify-config.key` | 通知凭据的加密密钥，必须与数据库备份分开保存 |
| `themes/` | 自定义主题和隐藏的全站 CSS 配置 |
| `install_id` | Dash 安装标识 |
| 节点本机 `report.yaml` | 上报目标和密钥 |

Redis 保存会话和前台缓存。丢失这些数据后，管理员需要重新登录，缓存会重新生成。
