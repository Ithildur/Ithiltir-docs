---
slug: /Config
---

# 配置总览

## Dash 启动配置

在 [Dash 配置文件](./dash.md)或[环境变量](./environment.md)中设置监听地址、公开 URL、数据库、Redis、JWT 签名密钥、日志、时区和可信代理。修改后重启 Dash。

更改 `app.public_url` 后，管理台生成的部署命令会使用新地址。已安装的节点仍向旧地址上报，需逐台更新上报目标。

## 运行时设置

在管理台或管理 API 修改以下设置，无需重启 Dash。

| 设置 | 可调整的内容 |
| --- | --- |
| [访问控制](./access.md) | 访客可查看的节点、统计和在线率 |
| [流量统计](./traffic.md) | 计费模式、统计方向、账期和 P95 |
| [告警规则](./alerts.md) | 触发条件、适用节点和分组 |
| [通知渠道](./notifications.md) | 通知目标和发送方式 |
| [主题](./themes.md) | 站点品牌、全站主题和自定义 CSS |

Dash 将设置和当前主题 ID 写入 PostgreSQL。自定义主题包和全站 CSS 存放在 `$DASH_HOME/themes/`。

## 节点配置

节点安装脚本或 [Node CLI](../reference/node-cli.md) 将上报地址、密钥和 Dash 安装标识写入节点本机的 `report.yaml`。文件示例见[批量接入](../installation/node-rollout.md)，请求字段见[节点上报协议](../reference/node-protocol.md)。
