---
slug: /Architect
---

# 系统架构

Ithiltir Dash 以单实例运行。同一进程提供 Web 界面、HTTP API、主题资源和节点下载服务，并在后台处理告警、通知和流量统计。

[标准生产部署](../installation/all-in-one.md)在同一台主机运行 Dash、PostgreSQL（含 TimescaleDB）和 Redis，由本机反向代理提供 HTTPS 入口。

## 组件职责 {/* #运行边界 */}

| 组件 | 责任 |
| --- | --- |
| `cmd/dash` | 进程入口、配置加载、依赖装配、迁移入口和关闭流程 |
| HTTP 服务 | 挂载 `/api`、`/theme`、`/deploy` 和 SPA |
| PostgreSQL + TimescaleDB | 持久化指标历史、节点 Uptime、流量事实、节点元数据、告警规则、告警通知 outbox 和系统设置 |
| Redis | 默认保存管理员会话和可丢弃的前台缓存 |
| 进程内内存 | 节点鉴权索引、告警 pending/cooldown、MTProto 登录握手、易失 Node 更新请求和流量重建状态；`--no-redis` 时还承接会话和前台缓存 |
| Ithiltir-node | 上报指标和静态主机信息；Windows runner 启动时接收更新 manifest |
| Dash 更新器 | 原生 `dash update` 执行格式 v1 发布包事务；任务、日志和恢复状态写入 `$DASH_HOME/runtime/dash-update` |
| Linux SMART 缓存 timer | root 侧 `smartctl` helper 写入 `/run/ithiltir-node/smart.json`；Ithiltir-node 只读缓存 |
| Linux 连接数缓存 timer | systemd 下 root 侧 `/proc` netns helper 每秒写入 `/run/ithiltir-node/connections.json`；低权限 Node 读取缓存 |
| Web UI | 读取看板数据并提交管理操作 |

## HTTP 路径 {/* #http-面 */}

| 前缀 | 作用 |
| --- | --- |
| `/api/auth` | 登录、续期、登出、会话撤销 |
| `/api/version` | Dash 版本和打包携带的节点版本 |
| `/api/front` | 看板读取 |
| `/api/metrics` | 历史指标和在线率查询 |
| `/api/statistics` | 统计访问策略和流量统计查询 |
| `/api/node` | 节点上报和节点身份读取 |
| `/api/virt` | 按宿主可见性授权的 VM 快照和历史查询 |
| `/api/admin` | 管理台写操作 |
| `/theme` | 当前主题 CSS、主题 manifest 和预览图 |
| `/deploy` | 安装脚本和节点发布资产 |
| `/` | SPA |

## 数据流

1. Node 向 `/api/node/metrics` 上报指标，向 `/api/node/static` 发送主机信息。指标上报成功时，Dash 可随响应返回更新清单。
2. Dash 将历史采样和节点当前状态写入 PostgreSQL。前台缓存与会话默认保存在 Redis。
3. 告警服务根据最新快照评估规则，将事件和待发送的通知一起写入 PostgreSQL。
4. 后台任务投递通知并汇总流量。

节点 IP 来自已通过鉴权的请求。Dash 取 `X-Forwarded-For` 中的第一个 IP，缺少该请求头时使用 `RemoteAddr`。无法解析的值会被忽略。该字段仅用于展示和运维。

## 状态和保留策略

### 进程与存储

- 默认启动依赖 PostgreSQL、匹配主版本的 TimescaleDB 和 Redis `6.2.0+`。Dash 使用 `PING` 和 `INFO server` 校验实际 Redis 端点；推荐 Redis `8.2.3+`。
- `--no-redis` 会把 Redis 承载的会话和前台缓存改用进程内内存，并跳过 Redis 配置和版本校验。
- `app.timezone` 在启动时编译。空值使用本地时区；非空值必须是有效 IANA 时区名，否则配置加载失败，错误中会包含配置值。
- 管理台更新控制器要求 Linux/systemd；手工 `dash update` 也支持显式 `--service-manager=none`。任务和事务写入 `$DASH_HOME/runtime/dash-update`，不写入 PostgreSQL。
- 管理台发起手工更新后，浏览器 session 保存目标版本。根级运行时阻止继续操作旧界面，并轮询本机 `/api/version`，直到后台任务明确失败或已安装版本达到目标；成功后由用户确认重新加载文档。
- 节点鉴权、待下发 Node 更新请求、告警 pending/cooldown、MTProto 登录握手和流量重建任务使用进程内内存，不走 Redis。
- 开放告警事件会从 PostgreSQL 恢复；pending 和 cooldown 在重启后重置。
- 流量用量累计和五分钟流量明细的处理进度保存在 PostgreSQL；手工重建任务状态不持久化。

### 硬件与系统指标

- SMART、thermal 和完整 RAID 详情属于运行时状态。SMART 缓存新鲜度、helper 可用性、设备健康结果、完整 thermal 传感器 payload 以及完整 RAID 阵列/成员 payload 保存在当前快照或热点缓存，不写入 PostgreSQL 历史指标行。确认是物理盘的 SMART 温度会归约写入 `disk_physical_metrics.temp_c`，用于按设备查询历史；虚拟盘和 RAID 设备会被忽略。同一套后端判定会生成 `disk.temperature_devices`，供前端进入硬盘温度历史。thermal 会归约写入 `cpu_temp_c` 作为主机历史；完整 thermal 详情拆成独立前台字段缓存，读取前台节点视图时再组合进 JSON。
- TCP/UDP 连接数是持久化数值指标。systemd 下完整主机/netns 连接数来自 root 侧每秒缓存；OpenRC、缓存缺失或 helper 无法编译时，Node 使用自带统计，可能缺失容器连接数据。
- Linux PSI pressure 指标是固定数值时序数据。PSI 的 `avg10`、`avg60`、`avg300` 和 `total` 会作为可空列保存到 `server_metrics` 和 `server_current_metrics`；缺失列表示不可用，不表示 0 压力。Dashboard 持久化会忽略采集原因/状态字符串。PSI 当前不接入告警评估。

### 告警与通知

- 告警评估读取进程内最新上报快照或 PostgreSQL 当前投影，不读取前台 Redis 缓存。内置离线、RAID、SMART 健康失败和 NVMe 关键告警规则来自快照新鲜度和上报磁盘状态。
- 告警服务启动后 1 分钟内不会新开告警事件。
- 快照缺失、非法、过期或缺少可选运行字段时，已有非离线 firing 告警保持开放；只有新鲜样本明确证明条件消失时才按恢复关闭。取消挂载或使规则无效会关闭对应事件。
- 告警通知写入 PostgreSQL outbox，并由单进程 worker 投递，不使用运行时租约。首次加载通知目标失败且没有 last-good 快照时，状态转换延后重试；已有 last-good 快照时继续按该快照提交事件和 outbox。远端发送失败不回滚告警事件。

### 历史采样与聚合

- 服务器、磁盘 I/O、磁盘容量和物理盘温度的原始采样使用 1 小时时间分块，并在 1 天后无损压缩。`database.metrics_raw_retention_days` 控制原始采样的保留期，默认值为 8 天。15 分钟聚合保留 16 天，1 小时聚合保留 32 天。
- 历史曲线根据查询范围使用原始采样或聚合数据，并包含最新的实时采样。`server_online_30m` 仅统计已经结束的 30 分钟时段。
- 网卡原始指标和服务检查继续由 `database.retention_days` 控制，默认保留 45 天。五分钟流量明细由 `database.traffic_retention_days` 控制。`traffic_5m` 保持可写，并通过滚动策略删除旧数据；历史 P95 计费值保存在月度快照中。

### 流量统计

- 用量累计和五分钟流量明细的处理进度分别保存在 PostgreSQL 中。用量累计在 `lite` 和 `billing` 模式下维护月度统计；五分钟流量明细仅在 `billing` 模式下生成。
- 从 `lite` 切换到 `billing` 时，系统从切换前 30 分钟开始生成五分钟流量明细。更早的数据只能在网卡原始指标仍处于保留期内时按节点重建。
- 历史五分钟流量明细由单个进程内任务按节点重建，每次处理 6 小时。任务仅在 `billing` 模式下运行；切换到 `lite` 后，任务完成当前时间段并停止。重建状态不会跨 Dash 重启保留。
- 账期由每个节点显式持有。全局设置只提供统计方向默认值；节点 `traffic_direction_mode=default` 时继承该方向。账期变更会局部失效并修复该节点的月度派生数据，不阻塞其他节点。
- 流量方向模式只改变选中的计费视图；原始入站和出站计数仍分开保存。

### 访客权限

- 历史指标默认不对游客公开。`history_guest_access_mode=by_node` 时，只对游客可见节点开放。
- 流量统计是否对游客公开由流量设置控制，并仍受节点可见性限制。

## Uptime 数据流

节点在线统计由 PostgreSQL/TimescaleDB 定时任务维护。分钟任务按已结束分钟，将原始上报覆盖的在线时长写入 `node_online`；小时连续聚合 `node_online_1h` 汇总在线和观测时长。两者均保留 46 天。

HTTP 查询主要读取小时聚合，并包含尚未物化的分钟数据。看板展示最近 45 个自然日，日统计独立每 60 秒刷新；小时明细在选择日期后按需读取，浏览器按节点缓存最多 45 天的明细，缓存有效期 60 秒。

首次上报前、删除后和缺失采样窗口不生成新观测。缺失分钟保持未知，不自动补历史。游客 Uptime 开关不影响数据库任务，也不继承历史曲线访问设置。详见 [数据保留和存储](../operations/data-retention.md)。

## 鉴权边界

| 区域 | 鉴权 |
| --- | --- |
| `/api/auth/login` | 管理员密码 |
| `/api/auth/refresh`、`/api/auth/logout` | refresh cookie + `X-CSRF-Token` |
| `/api/front/*`、`/api/metrics/*`、`/api/statistics/*` | Bearer 可选；匿名请求按系统可见性设置过滤 |
| `/api/node/*` | `X-Node-Secret` |
| `/api/admin/*` | `Authorization: Bearer <access_token>` |
| `/deploy/*` 打包资产 | `X-Node-Secret` 或旧 Node 升级临时 token；安装脚本模板仍公开 |

## 前端和反向代理

生产环境通过[反向代理](../installation/reverse-proxy.md)把 `/api`、`/theme`、`/deploy` 转给 Dash 后端，`/` 保持为 Dash SPA。跨域后端地址需要同时配置 CORS、cookie 和 CSRF 策略。`app.public_url` 必须是根路径 URL，不支持 `/dash` 这类路径前缀。

## gRPC 与 PVE

HTTP 与 gRPC 共用 `nodeingest.Receiver` 处理鉴权、验证和宿主指标写入。`nodesession.Hub` 管理进程内查询会话；断开时取消待完成查询，不重放。会话心跳不刷新宿主在线状态。

PVE root helper 在内存中保存各 VM 的观测结果，通过 Unix socket 提供给非特权 Node。Node 独立上报到 `/api/node/virt`；Dash 在 Redis 或 `--no-redis` 内存中缓存最新快照 10 分钟，重复或更旧报告不续期。

管理员通过 Node 查询会话按需读取 PVE RRD 历史。两个 PVE 游客开关分别控制当前快照和 VM 名称的可见性。Dash 在 PostgreSQL 中保存开关和节点图表阈值。VM 数据不写入 PostgreSQL，也不参与宿主机计费和 Uptime。

采样和部署配置见 [PVE 监控](../installation/pve.md)。

## 通知存储与投递

通知配置以密文保存于 `config_sealed`；告警全局设置由迁移初始化，读取不修改配置。通知 worker 每 3 秒处理到期任务，按渠道及触发/恢复类型合并 Telegram 和邮件，Webhook 和探针逐条发送。恢复通知等待对应触发通知完成。
