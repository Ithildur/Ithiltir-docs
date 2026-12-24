---
slug: /Install/Upgrade
---

# 升级

Dash 数据库只支持向前迁移。升级前先[备份数据](../operations/backup-restore.md)，核对当前版本到目标版本之间的变更。[Node 可单独升级](#node-升级)。

## 确认数据库版本 {/* #schema-version */}

新装空库可直接安装。升级已有实例时，在 Dash 使用的数据库中查询已应用的迁移版本。

```sql
SELECT max(version_id)
FROM goose_db_version
WHERE is_applied;
```

| 版本 | 升级方式 |
| --- | --- |
| 空库 | [安装 Dash](./dash-linux.md) 时创建 `0013` 基线，再应用后续迁移 |
| `0001–0012` | 停止 Dash，用新版包中的[旧库迁移工具](#legacy-migration)升到 `0013` |
| `0013+` | 受管安装执行 [Dash 更新命令](#dash-更新命令)。手工部署先停止旧进程，用新版 `dash migrate` 迁移后启动新版 Dash |

## 从 0.5.0 升级到 0.5.1 {/* #upgrade-051 */}

数据库版本保持 `0018`，无需升级 PostgreSQL、TimescaleDB 或 Ithiltir-node。受管安装使用 [Dash 更新命令](#dash-更新命令)。

自定义客户端升级前请核对[破坏性变更](https://github.com/Ithildur/Ithiltir/blob/0.5.1/docs/breaking-changes_CN.md)。重点检查静态上报成功响应、JSON 请求体、查询参数、主题错误响应、节点鉴权限流和 MTProto 验证码错误码。

## 从 0.4.2 升级到 0.5.0 {/* #upgrade-050 */}

`0.4.2` 使用数据库版本 `0017`，可直接执行常规更新。更新不会升级 PostgreSQL 主版本。PostgreSQL 16 和 17 均可继续使用。

迁移 `0018` 删除当前指标表的采集时间索引，并将网卡原始指标和在线率分钟数据的压缩窗口设为 1 天。后台任务会逐步压缩符合条件的历史分块，保留期不变。

应用 `0018` 后，最高支持 `0017` 或更早版本的 Dash 会拒绝启动。回退时需一起恢复升级前的数据库、密钥和对应版本的程序。

## 旧库迁移到 0013 {/* #legacy-migration */}

仅适用于 `0001`～`0012`。从 `0.2.7` 升级时，先核对[配置和磁盘空间](#从-027-升级)。`0.2.7` 及更早版本的 Dash 没有 `update` 子命令。旧版 `update_dash_linux.sh` 在替换文件时会删除通知密钥，请勿使用。

停止 Dash，分别备份数据库和已有的 `configs/notify-config.key`。将适合主机架构的新版安装包解压到独立目录，进入其中的 `Ithiltir-dash/`。以下命令均从该目录运行。`DASH_HOME` 必须指向原安装目录，`-config` 只指定配置文件，不能指定密钥目录。

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  ./tools/migrate-legacy \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```

工具完成迁移后停在 `0013`。跨越 `0011` 时，单独备份生成的 `$DASH_HOME/configs/notify-config.key`。服务器和磁盘原始指标的清理任务会等到新版 Dash 读取配置后再启用。默认保留 8 天，需要保留更久时先在原配置中设置 [`database.metrics_raw_retention_days`](../operations/data-retention.md)。

**受管安装**使用新版包中的更新命令下载目标版本、迁移并切换版本。确认更新成功后，启动之前手动停止的服务。

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  ./bin/dash update
```

**手工部署**使用新版包完成迁移，保留原配置和密钥，部署并启动同一包中的 Dash。

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  ./bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```

中断后重新查询数据库版本。低于 `0013` 时排除故障并重跑工具，达到 `0013` 后只需继续对应的新版步骤。受管更新提示需要恢复时，在新版包目录执行 `sudo env DASH_HOME=/opt/Ithiltir-dash ./bin/dash update recover`。

## 从 0.4.1 升级到 0.4.2

从 `0.4.1` 升级前，备份 PostgreSQL、`$DASH_HOME/themes/` 和原始主题包。迁移 `0017` 新增流量统计方向 `max_bucket_p95` 和月度快照列。迁移后不能只换回旧二进制。

受管更新执行迁移后自动启动新版 Dash。手工部署时先停止旧进程，保留原有 `DASH_HOME`，使用新二进制执行 `dash migrate -config <配置路径>`，再启动新版服务。已有流量统计方向保持不变。

主题包必须显式声明 `"format_version": 2` 和 `layout` 对象。旧包需将 `skin` 改为 `layout`，将 `admin.shell` 改为 `admin.navigation`。移除选择器中的 `[data-theme=…]`，把组件变量移到 `recipes.css`，按[主题制作指南](../guides/theme-authoring.md)用原 ID 重新打包上传。未迁移的已选主题标记为 `broken`，页面回退到默认主题。

读取主题清单、主题列表和上传响应的客户端需改读 `layout` 和 `layout.admin.navigation`。选择 `max_bucket_p95` 后，流量 API 省略 `selected_p95_direction`。旧月度快照的 `selected_p95_bytes_per_sec` 可能为 `null`。

## 从 0.4.0 升级到 0.4.1

正式版 `0.4.0` 与 `0.4.1` 使用相同的数据库结构，本次升级没有待执行的新迁移。

读取 `GET /api/front/metrics` 的客户端需改为遍历 `response.nodes`。此前响应体直接是节点数组，此变更也适用于分页请求。仅需一个节点时，可改用 `GET /api/front/metrics/{id}`。时间字段和访问规则见 [Dash HTTP API](../reference/dash-api.md)。

## 从 0.3.3 升级到 0.4.0

升级前备份 PostgreSQL，并单独保存 `$DASH_HOME/configs/notify-config.key`。受管 `dash update` 停止旧进程后应用 `0015` 和 `0016`，再启动新版本。`0016` 新增默认关闭的游客 VM 名称开关。`0015`新增 PVE 访问和节点 VM 图表设置，删除已无业务用途的租约、通知 `config` 占位列和固定全局账期列；已有通知密文、渠道设置、节点账期及历史保持不变。

应用 `0015` 后不能只换回 `0.3.3` 二进制。更新中断时执行 `dash update recover`；迁移开始后，恢复会继续完成新版本安装。

现有 HTTP Node 可继续上报。PVE 与 gRPC 配套 Node `0.3.0`；root helper 不随 Node 自更新替换，需按 [PVE 监控](./pve.md) 带 `--pve` 重装。PVE 游客访问默认关闭。

## 从 0.3.2 升级到 0.3.3

受管安装使用下方的 Dash 更新命令；更新器会自动执行迁移 `0014`。升级前备份 PostgreSQL、配置文件和通知配置密钥。Uptime 从迁移后开始积累，不会自动还原升级前的在线率。已有节点、CPU、内存及流量历史保持不变。

Uptime 默认对游客可见节点开放。如需关闭，在管理台系统设置中关闭游客 Uptime 开关。

### 0.3.3 预发布实例

早期预发布版的 `node_online` 使用 `online` 布尔列，正式版使用 `online_ms` 和 `observed_ms`。仍使用旧结构的实例必须先停止 Dash、备份并重建 Uptime 分钟表、小时聚合及其任务，再应用正式版 `0014` 并执行 `dash migrate`。该操作会重新开始 Uptime 历史，不重建节点及其他指标历史。

Goose 不会重跑已经执行的 `0014`。已使用时长结构的预发布实例可正常升级并保留 Uptime 历史；无需重建这些表。详细兼容性说明见[主仓库破坏性变更](https://github.com/Ithildur/Ithiltir/blob/0.3.3/docs/breaking-changes_CN.md)。

## 从 0.2.7 升级

升级前确认：

- `monitor_dash_pwd` 至少包含 8 个可见 ASCII 字符，且不含空白。
- `auth.jwt_signing_key` 至少为 32 字节，且不含首尾空白。
- `app.public_url` 使用 IP 字面量或 ASCII DNS 名称；国际化域名使用 IDNA/punycode。
- YAML 不含未知字段或显式非法时长。
- 数据库和 Redis 连接池数值符合当前约束。
- Redis 实际服务端为 `6.2.0+`，并允许配置账号执行 `PING` 和 `INFO server`。
- PostgreSQL 与 TimescaleDB 使用相同 PostgreSQL 主版本。

停止 Dash 后，备份 PostgreSQL、`configs/config.local.yaml`、`themes`、`install_id` 及已有的通知密钥。按[旧库迁移步骤](#legacy-migration)操作，迁移期间不得并行运行其他迁移命令。

迁移会暂停相关 TimescaleDB 后台任务，等待正在执行的任务结束，临时解压保留期内的磁盘指标分块并重建连续聚合。请预留额外磁盘空间。迁移完成后会恢复压缩策略，符合条件的分块随后重新压缩。

工具依次回填最近 16 天的 15 分钟聚合和最近 31 天的 1 小时聚合。耗时取决于数据量。已有原始数据分块不会重新切分，1 小时分块仅用于迁移后写入的数据。

## Dash 更新命令

```bash
/opt/Ithiltir-dash/bin/dash update --check
sudo /opt/Ithiltir-dash/bin/dash update --yes --lang zh
```

预发布通道和重新安装：

```bash
/opt/Ithiltir-dash/bin/dash update --check --test
sudo /opt/Ithiltir-dash/bin/dash update --yes --test --lang zh
sudo /opt/Ithiltir-dash/bin/dash update reinstall --yes --test --lang zh
```

`--test` 只选择最新 prerelease。默认只选择最新 release。当前 prerelease 高于最新 release 时，默认 release 更新会停止，调用方应明确选择 `--test`。

`reinstall` 允许在版本号相同时重新应用所选通道的最新包，不允许用较旧目标覆盖当前版本。

`update_dash_linux.sh` 继续接受旧参数，但不再实现更新事务，只把参数转交给 `dash update`。

## 管理台更新

管理台“系统 / Dash 更新”支持 `release` 和 `prerelease` 通道：

- `manual`：只在页面内手工检查和更新。
- `notify`：每 6 小时检查一次，有可用更新时通过已启用渠道发送通知。
- `auto`：每 6 小时检查一次并自动更新，任务进入终态后发送结果通知。

管理台控制器要求 Linux/systemd 和 `systemd-run`。它会把不可变执行计划持久化后，通过 transient unit 启动包内 `dash update execute`。手工 `dash update` 可以在显式 `--service-manager=none` 模式下运行。

管理台发起手工更新时，会把目标版本保存在当前浏览器 session，并显示不可关闭的更新遮罩。遮罩每 10 秒请求一次本机 `/api/version`，单次请求超时 5 秒。Dash 切换或重启期间请求失败会显示重连状态；检测到已安装版本大于等于目标版本后，用户确认才会重新加载页面。迁移耗时本身不会触发失败状态，只有后台任务明确返回 `failed` 时才显示失败并允许关闭遮罩查看任务详情。

## 事务和恢复

更新器会：

1. 解析目标 release，并固定目标版本、当前版本和安装修订号。
2. 下载并检查归档边界：单一根目录、仅普通文件和目录、压缩不超过 1 GiB、解压不超过 4 GiB、条目不超过 20000，并校验 release manifest。
3. 校验候选 Dash 报告的 Dash/Node 版本，以及七个内置 Node/runner 资产的 SHA-256。
4. 取得 root 所有的跨进程锁，并再次核对安装修订号。
5. 暂存到安装目录旁的同一文件系统，写入持久化事务和启动阻断文件。
6. 原子切换 `current`，执行 `dash migrate`，再启动服务。systemd 服务必须连续 5 秒保持 `active/running`，且 `NRestarts` 不增加。

迁移开始前失败时，更新器恢复旧 release 和原运行状态。迁移开始后不再恢复旧二进制，只保留候选版本并要求向前恢复。

管理台状态显示 `failure_code=recovery_required` 或本机存在未完成事务时，以 root 执行：

```bash
sudo /opt/Ithiltir-dash/bin/dash update recover
```

恢复命令会根据持久化阶段决定迁移前回滚或迁移后向前完成。不得手工删除 `$DASH_HOME/runtime/dash-update/transaction.env`、`update.block` 或管理台返回的 `recovery_path`。

## 数据库 schema

`goose_db_version` 是唯一 schema 版本来源：

- Dash 正常启动要求数据库版本与二进制内置迁移完全一致。
- `dash migrate` 初始化空库或从 `0013` 及以上版本向前迁移。
- `dash migrate` 拒绝较新 schema。
- schema 前移后不支持启动旧 Dash 二进制，也不支持降级安装。

手工替换 `bin/dash` 或把新归档覆盖到现有目录会破坏 release 和恢复不变量，不属于受支持的升级路径。非 systemd 手工安装使用：

```bash
sudo /opt/Ithiltir-dash/bin/dash update --service-manager=none
```

该模式更新文件和数据库，不负责启动长期运行的 Dash 进程。

## 0.3 数据迁移结果

- 通知渠道完整配置会被 AES-256-GCM 加密；明文逻辑列改为 `{}`。
- 原来继承全局账期的节点会保存迁移前的实际有效账期。新节点默认使用从 1 号开始的自然月。
- 流量用量累计和五分钟流量明细的处理进度写入 PostgreSQL。升级时，系统从升级前 30 分钟开始生成五分钟流量明细；更早的数据不会自动补算。
- 已有流量月度累计的 `covered_from` 按旧版完整账期语义初始化；该值不是由历史原始采样重新证明的覆盖范围。
- 通知 `failed_permanent` 任务迁移为 `blocked`，并恢复低频探测。
- 告警开放事件会从 PostgreSQL 恢复；告警待定状态和冷却状态不会恢复。
- 前台缓存使用 `ithiltir:dash:front:v2:*` namespace。旧 v1、未带 namespace 的 v2、告警运行态和 MTProto 登录态 key 会被忽略，不自动删除；管理员 session 继续使用兼容前缀 `auth:jwt:*`。

迁移后的存量非法通知渠道会保留在管理台中，只能删除后重建。存量非法告警规则会被标记为无效，并以 `rule_invalid` 关闭仍开放的事件。

## Node 升级

Dash 发布包携带 Node 资产。管理台触发升级时：

1. Dash 根据节点最后上报的平台选择对应资产。
2. `POST /api/admin/nodes/{id}/upgrade` 写入易失升级任务。
3. Node 下一次 `POST /api/node/metrics` 响应取得 update manifest。
4. 支持的托管安装布局下载、校验、切换并重启 Node。

manifest 的 `url` 可能包含短期有效的 `upgrade_token`，用于访问受保护的 `/deploy/*` 资产。Node 必须按原样使用返回的 URL。

支持范围：

- Windows：必须由 runner 托管。
- Linux/macOS：必须使用 `/var/lib/ithiltir-node/releases/<version>` 和 `/var/lib/ithiltir-node/current` 安装布局。

:::warning 自动下发版本要求

Dash 管理台自动下发更新要求当前 Node 版本为 `0.2.3` 或更高。低于该版本时，需要重新执行安装命令或手工替换二进制。

:::

安装布局外直接运行的二进制会忽略 update manifest。

## Linux/macOS Node 重新安装

不能使用托管自更新时，可以重新执行安装命令。安装器会先暂存并执行候选二进制，再停止现有服务或受管路径中的手工进程，强制替换目标 release、上报配置和服务资产，并原子切换 `current`。

重新安装同一版本会替换该 release，不提供安装器回滚。版本升级及恢复语义属于 Node 自更新路径。

## 版本通道

版本必须是严格 SemVer：

```text
MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]
```

不使用 `v` 前缀。普通发布不能携带预发布段；预发布构建可以携带 `-rc.1`、`-alpha.1` 等。
