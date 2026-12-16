---
slug: /Install/Requirements
---

# 运行要求

## Dash

| 项目 | 要求 |
| --- | --- |
| 操作系统 | 发布包当前面向 Linux amd64 和 Linux arm64 |
| 数据库 | 新装默认 PostgreSQL 18，最低支持 16，兼容 17 |
| 时序扩展 | 为相同 PostgreSQL 主版本构建的 TimescaleDB |
| 缓存 | Redis 6.2.0+；推荐 8.2.3+ |
| 内存 | 推荐至少 2 GiB；不足 4 GiB 时建议启用交换空间 |
| 磁盘 | 推荐 SSD/NVMe，最小 40 GB 起步 |
| 时间同步 | 必须启用 NTP/chrony/systemd-timesyncd |

自动安装缺失的数据库依赖时，安装器使用 PostgreSQL `18.7` 和 TimescaleDB `2.29.3`。已有 PostgreSQL 16 或 17 时，沿用原主版本并使用为该主版本构建的 TimescaleDB。更新 Dash 只迁移应用表结构，详见[升级](./upgrade.md#schema-version)。

## Linux 安装脚本支持范围

Dash 发布包里的 `install_dash_linux.sh` 支持：

- Debian 12+
- Ubuntu 22+
- RHEL / Rocky / Alma / Oracle / CentOS 8+
- Fedora 33+
- Arch / Manjaro

安装脚本的服务管理器支持 `systemd` 和显式 `none`。自动检测只在 systemd 确实运行时选择 systemd；非 systemd 主机必须传 `--service-manager=none`，该模式只安装文件和手工启动脚本。

| 系统族 | 包管理器 | 脚本行为 |
| --- | --- | --- |
| Debian / Ubuntu | `apt-get` | 安装基础工具，配置 PGDG 和 TimescaleDB 软件源，按需安装 PostgreSQL、TimescaleDB 和 Redis |
| RHEL / Rocky / Alma / Oracle / CentOS / Fedora | `dnf` / `yum` | 配置 PostgreSQL 软件源，按需安装 PostgreSQL、TimescaleDB 和 Redis |
| Arch / Manjaro | `pacman` | 使用系统仓库安装 PostgreSQL、TimescaleDB、Redis |
| Alpine | `apk` | 仅支持手工模式，需预装依赖 |

### 手动安装依赖 {/* #preinstall */}

自动安装取决于发行版和架构对应的软件源。仓库缺少所需版本时，先手动安装缺失的依赖。离线环境和 `--service-manager=none` 模式需预装全部依赖。

1. 在本机安装 PostgreSQL 16、17 或 18 和[匹配的 TimescaleDB](https://www.tigerdata.com/docs/get-started/choose-your-path/install-timescaledb)。将 `timescaledb` 加入 `postgresql.conf` 的 `shared_preload_libraries`，重启 PostgreSQL。
2. 安装并启动 Redis，然后[安装 Dash](./dash-linux.md)。预装依赖后仍可用 systemd 管理 Dash。

## Redis

Dash 运行时支持 Redis `6.2.0+`，推荐 `8.2.3+`。启动会对实际配置端点执行 `PING` 和 `INFO server`，因此 Redis ACL 用户必须允许这两个命令。低于最低版本、服务不可达或无法读取版本时 Dash 停止启动；低于推荐版本时只记录 warning。

常规 systemd 安装器默认使用本机 Redis，并检查本机是否达到推荐版本 `8.2.3+`。选择源码安装时默认使用 `8.2.5`。使用远程 Redis 需自行部署服务，在 `configs/config.local.yaml` 中设置 `redis.addr`，按需填写 `redis.password`。Dash 运行时要求该端点为 Redis `6.2.0` 或以上。

Redis 默认保存：

- 管理会话。
- 前台热点快照。

`dash --no-redis` 可以启动，但会话和前台缓存改为进程内存，重启后丢失。告警 pending/cooldown 和 MTProto 登录握手在两种模式下都属于进程内状态。

## 数据库保留策略

默认保留：

- 常规指标原始采样：8 天；15 分钟聚合：16 天；1 小时聚合：32 天。
- 网卡原始指标和服务检查：45 天。
- 五分钟流量明细：`max(database.retention_days, 45)`。

需要保留 P95 计费历史时，`database.traffic_retention_days` 建议设置为 `90` 或更高。

## Ithiltir-node

| 平台 | 架构 | 服务管理 |
| --- | --- | --- |
| Linux | amd64、arm64 | systemd、Alpine/OpenRC、显式 `none` |
| macOS | arm64 | LaunchDaemon |
| Windows | amd64、arm64 | Windows Service + runner |

节点需要能访问 Dash 的 `app.public_url`。Push 模式使用 HTTP(S) 向 Dash 上报，不需要 Dash 主动连接节点。

Linux Node 脚本需要 root/sudo、`pgrep`、`curl` 或 `wget`。Alpine/OpenRC 还需要预先安装 `bash`、`ca-certificates`、`coreutils`，并由 `supervise-daemon` 管理进程。其他 OpenRC 发行版仅尽力兼容。检测到 LVM/LVM-thin 时会启用 thinpool 缓存采集。

## 构建环境

只有 Dash 源码构建或自定义打包需要：

- Go 1.27.3+
- Bun 1.3.11
- Git
- tar 或 zip
- GoReleaser；节点构建脚本会在缺失时安装 `v2.17.1`

文档站构建需要 Node.js 24（`>=24 <25`）。
