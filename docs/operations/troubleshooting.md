---
slug: /Operations/Troubleshooting
---

# 排错

## Dash 无法启动

```bash
journalctl -u dash.service -n 200 --no-pager
```

| 日志指向 | 检查项 |
| --- | --- |
| 配置加载 | 文件路径、`app.listen` 和 `app.public_url`。公开地址不能带路径前缀 |
| 认证 | `auth.jwt_signing_key` 和服务环境变量 `monitor_dash_pwd` 是否符合[格式要求](../configuration/security.md) |
| PostgreSQL | 数据库连接、TimescaleDB 扩展、`goose_db_version` 与二进制的版本是否匹配 |
| 通知凭据 | `notify-config.key` 是否存在、权限是否正确、是否与数据库密文匹配 |
| Redis | 连接地址、版本（至少 6.2.0）及 `PING`、`INFO server` 权限 |

先[查询数据库版本](../installation/upgrade.md#schema-version)。若日志包含 `requires tools/migrate-legacy first`，按[旧库升级步骤](../installation/upgrade.md#legacy-migration)操作。`0013` 及以上的数据库落后于二进制时，执行以下迁移。若数据库版本高于二进制，改用匹配的 Dash 版本。

```bash
env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml \
  -debug
```

单独检查 Redis：

```bash
env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash check-redis \
  --addr 127.0.0.1:6379
```

Redis 使用密码时，将密码写入不带换行符、仅所有者可读的临时文件，并增加 `--password-file <path>`。该命令不会读取 Dash 配置文件。

## Dash 更新要求恢复

查看更新状态和日志：

```bash
sudo /opt/Ithiltir-dash/bin/dash update --check
ls -la /opt/Ithiltir-dash/runtime/dash-update
```

错误包含 `recovery_required` 或存在未完成事务时执行：

```bash
sudo /opt/Ithiltir-dash/bin/dash update recover
```

迁移开始前，恢复可以回到原 release；迁移开始后只会激活候选 release 并向前完成。不得手工删除 `transaction.env` 或 `update.block`。

## 页面打开但 API 失败

检查反向代理：

```bash
curl -i https://dash.example.com/api/version
curl -i https://dash.example.com/theme/runtime.json
curl -I https://dash.example.com/deploy/linux/install.sh
```

如果 `/` 正常但 `/api` 返回 404，反向代理很可能只转发了 SPA，没有转发后端路径。

默认主题未启用自定义 CSS 时，`/theme/runtime.json` 返回 `204` 属于正常结果。若自定义样式遮挡操作入口，使用[主题恢复模式](../configuration/themes.md#恢复主题)。

## 节点不上线

节点侧服务状态：

```bash
systemctl status ithiltir-node.service
journalctl -u ithiltir-node.service -n 200 --no-pager
```

检查 target 配置：

```bash
/var/lib/ithiltir-node/current/ithiltir-node report list
```

检查 Dash 上报接口可达性：

```bash
curl -i https://dash.example.com/api/node/identity -H 'X-Node-Secret: <secret>' -d '{}'
```

若身份请求失败，核对节点密钥、`app.public_url` 的可达性和代理对 `/api/node/*` 的转发。TLS 报错时检查证书和系统时间。身份请求成功后，确认 `report list` 中的目标路径是 `/api/node/metrics`。

## `/metrics` 返回 503

本地模式在首次采样前返回 `503`。等待一个采集周期后重试。

```bash
./node local 127.0.0.1 9100 --debug
curl http://127.0.0.1:9100/metrics
curl http://127.0.0.1:9100/static
```

## 历史指标看不到

检查：

- 是否已登录。
- `history_guest_access_mode` 是否为 `by_node`。
- 节点 `is_guest_visible` 是否为 true。
- 节点是否已经有历史数据。

## 流量日统计返回 409

`/api/statistics/traffic/daily` 要求：

```text
usage_mode=billing
```

否则返回：

```json
{ "code": "traffic_daily_requires_billing", "message": "daily traffic requires billing mode" }
```

流量手工重建同样要求 Billing 模式。Lite 模式返回 `traffic_rebuild_requires_billing`。重建状态只在当前 Dash 进程中保存，重启后恢复为 `idle`。

## P95 是 null

只有 `p95_status=available` 时 P95 字段才有值。常见状态：

- `disabled`：节点未启用 P95。
- `lite_mode`：全局流量模式不是 `billing`。
- `insufficient_samples`：样本不足。
- `snapshot_without_p95`：月度快照没有 P95。

## Windows 节点不更新

确认服务启动的是 runner：

```powershell
Get-Service ithiltir-node
```

直接运行 `ithiltir-node.exe push` 不会应用更新。runner 才会设置 `ITHILTIR_NODE_RUNNER=1` 并替换二进制。

## 通知渠道无法编辑

存量渠道无法按当前严格 schema 解码时，渠道列表仍会返回该项，但 `config` 为 `null`。该渠道只能删除后重新创建。若所有通知渠道都导致 Dash 启动失败，先确认恢复了与 PostgreSQL 备份匹配的 `configs/notify-config.key`；不要生成新密钥覆盖旧文件。
