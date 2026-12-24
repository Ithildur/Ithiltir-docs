---
slug: /Install/DashLinux
---

# 安装 Dash

生产部署使用 Linux 发布包。`install_dash_linux.sh` 只用于全新主机的首次安装；重装、修复、回滚和版本更新使用 `dash update`。

## 发布包内容

包含 `0013` 基线的 Linux 发布包目录如下。

```text
Ithiltir-dash/
  release.env
  bin/dash
  tools/migrate-legacy
  configs/config.example.yaml
  dist/index.html
  deploy/
  install_dash_linux.sh
  update_dash_linux.sh
```

`release.env` 记录 Dash 版本、内置 Node 版本、目标平台和内置 Node/runner 资产的 SHA-256。发布包不包含本机 `config.local.yaml`。

`tools/migrate-legacy` 仅供[旧库升级](./upgrade.md#legacy-migration)使用。`0.4.2` 及更早的安装包不含此工具。

## 安装

安装最新版可用[快速开始](../get-started/quick-start.md)中的下载命令。要安装指定版本，将 `VERSION` 设为[发布标签](https://github.com/Ithildur/Ithiltir/releases)，按主机架构选择 `amd64` 或 `arm64`。

```bash
VERSION=0.5.1
ARCH=amd64
curl -fL -o "Ithiltir_dash_linux_${ARCH}.tar.gz" \
  "https://github.com/Ithildur/Ithiltir/releases/download/${VERSION}/Ithiltir_dash_linux_${ARCH}.tar.gz"
```

解压后进入安装目录。

```bash
tar -xzf "Ithiltir_dash_linux_${ARCH}.tar.gz"
cd Ithiltir-dash
```

在使用 systemd 的主机上安装服务。

```bash
sudo bash install_dash_linux.sh --lang zh --service-manager=systemd
```

没有 systemd 的主机必须显式选择手工模式：

```bash
sudo bash install_dash_linux.sh --lang zh --service-manager=none
```

`auto` 只在 systemd 正在运行时选择 systemd。`none` 只安装文件和 `run_dash.sh`，不会注册服务、启动 Dash 或设置开机自启。

安装器要求 `pgrep`。在 Alpine、手工模式或软件源缺少所需版本时，请先[手动安装依赖](./requirements.md#preinstall)。

安装器将数据库账号和数据库名自动转为小写。若输入 PostgreSQL 保留关键字（如 `User`），会提示重新输入该项。创建角色和数据库前会完成两项检查。

常规 systemd 安装器默认使用本机 Redis，并检查本机是否达到推荐版本 `8.2.3+`。选择源码安装时默认使用 `8.2.5`。使用远程 Redis 需自行部署服务，在 `configs/config.local.yaml` 中设置 `redis.addr`，按需填写 `redis.password`。Dash 运行时要求该端点为 Redis `6.2.0` 或以上。

## 安装结果

安装器先校验包内 Dash 二进制，再创建不可变 release 并原子切换 `current`：

```text
/opt/Ithiltir-dash/
  releases/<version>/
  current -> releases/<version>
  bin/dash -> ../current/bin/dash
  dist -> current/dist
  deploy -> current/deploy
  configs/
    config.example.yaml
    config.local.yaml
    notify-config.key
  runtime/
  logs/
  themes/
  install_id
  run_dash.sh
```

`configs`、`runtime`、`logs`、`themes` 和 `install_id` 位于 release 之外。旧平铺路径是兼容别名，不是独立副本。

systemd 模式还会写入 `/etc/systemd/system/dash.service`。配置和敏感文件仅允许运行用户或 root 读取。

## 安装配置

| 项 | 约束 |
| --- | --- |
| `app.listen` | Dash 监听地址，例如 `:8080` |
| `app.public_url` | 根路径 HTTP(S) URL；生产环境应使用 HTTPS 域名 |
| `app.node_offline_threshold` | 首次安装默认 `17s`；必须大于 0 |
| `database.*` | PostgreSQL 16+ 和匹配主版本的 TimescaleDB |
| `redis.*` | Redis 6.2.0+；账号必须允许 `PING` 和 `INFO server` |
| `monitor_dash_pwd` | 至少 8 个可见 ASCII 字符，不得包含空白 |
| `auth.jwt_signing_key` | 至少 32 字节，不得有首尾空白 |

安装器在执行 `dash migrate` 后启动服务。迁移会生成 `$DASH_HOME/configs/notify-config.key`；该文件必须与 PostgreSQL 备份分开保存。

版本更新不会改写已有的 `app.node_offline_threshold` 显式配置值。

首次安装会写入 `database.metrics_raw_retention_days: 8`。安装流程中的保留时长选项只设置 `database.retention_days`，用于控制网卡原始指标和服务检查的保留期。

## 服务管理

```bash
systemctl status dash.service
journalctl -u dash.service -f
systemctl restart dash.service
```

手工模式：

```bash
sudo /opt/Ithiltir-dash/run_dash.sh
```

## 生命周期边界

首次安装成功后不得重复运行安装器。数据库已达到 `0013` 的受管安装使用以下命令更新。

```bash
sudo /opt/Ithiltir-dash/bin/dash update
```

安装器和更新器不得并发运行。升级、重新安装和恢复见 [升级与迁移](./upgrade.md)。

## 手工迁移

以下命令适用于空库或 `0013` 及以上的数据库。`0001`～`0012` 请先按[旧库升级步骤](./upgrade.md#legacy-migration)操作。

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```
