---
slug: /Operations/BackupRestore
---

# 备份和恢复

升级或迁移前，分别备份 PostgreSQL 和 Dash 文件。更新器不备份数据库。

## 备份数据库和文件 {/* #必备备份 */}

将 `ithiltir` 换成实际数据库名。配置归档包含整个 `themes/` 目录，包括保存全站 CSS 的 `.overrides.json`。

```bash
stamp=$(date +%Y%m%d%H%M%S)
pg_dump -Fc -d ithiltir -f "ithiltir-$stamp.dump"
tar -C /opt/Ithiltir-dash -czf "ithiltir-config-$stamp.tar.gz" \
  configs/config.local.yaml themes install_id
```

将 `/opt/Ithiltir-dash/configs/notify-config.key` 与数据库备份分开保存。没有匹配的密钥，无法恢复 Telegram、SMTP 或 Webhook 凭据。

在每台节点上备份对应的上报配置文件。

```text
/var/lib/ithiltir-node/report.yaml
%ProgramData%\Ithiltir-node\report.yaml
```

## 可选备份

Redis 可选。Redis 丢失会影响在线会话和前台缓存，但持久化配置、开放告警事件、通知 outbox 和流量物化进度在 PostgreSQL。

如果业务要求会话在 Redis 故障后继续有效，可以按 Redis 自身机制备份 RDB/AOF。

## 恢复 Dash

1. 安装同版本或兼容版本发布包。
2. 停止服务：

```bash
systemctl stop dash.service
```

3. 在空目录解压配置归档，把匹配的 `notify-config.key` 放在该目录中。若备份早于 `0011` 且尚未生成密钥，跳过下方两条涉及密钥文件的命令。恢复文件并设置权限。

```bash
cp configs/config.local.yaml /opt/Ithiltir-dash/configs/config.local.yaml
cp notify-config.key /opt/Ithiltir-dash/configs/notify-config.key
cp -a themes/. /opt/Ithiltir-dash/themes/
cp install_id /opt/Ithiltir-dash/install_id
chmod 0600 /opt/Ithiltir-dash/configs/config.local.yaml
chmod 0600 /opt/Ithiltir-dash/configs/notify-config.key
```

4. 将 `ithiltir` 和 `YYYYMMDDhhmmss` 替换为目标数据库名和备份时间戳。`--clean` 会先删除即将恢复的数据库对象。

```bash
pg_restore -d ithiltir --clean --if-exists ithiltir-YYYYMMDDhhmmss.dump
```

5. [确认恢复后的数据库版本](../installation/upgrade.md#schema-version)。`0001`～`0012` 先按[旧库迁移步骤](../installation/upgrade.md#legacy-migration)升到 `0013` 并备份新生成的密钥。使用新版 Dash 完成剩余迁移。

```bash
env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```

6. 启动服务：

```bash
systemctl start dash.service
```

## 恢复节点

Linux：

```bash
systemctl stop ithiltir-node.service
cp report.yaml /var/lib/ithiltir-node/report.yaml
chmod 0600 /var/lib/ithiltir-node/report.yaml
systemctl start ithiltir-node.service
```

Windows：

```powershell
Stop-Service ithiltir-node
Copy-Item .\report.yaml "$env:ProgramData\Ithiltir-node\report.yaml" -Force
Start-Service ithiltir-node
```

## 升级前备份

升级前保存数据库和文件备份，并核对[目标版本的迁移要求](../installation/upgrade.md)。Dash 启动时要求数据库结构与二进制版本一致。
