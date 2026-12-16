---
slug: /Config/Access
---

# 访问控制

## 管理员

管理员在 `/login` 使用[管理员密码](./security.md)登录。直接调用 `POST /api/auth/login` 时，提交 `password` 和 `persistence`。后者可选 `session` 或 `persistent`。

访问 `/api/admin/*` 必须携带 `Authorization: Bearer <access_token>`。刷新和登出请求需要 refresh cookie（`SameSite=Strict`）和 `X-CSRF-Token`。

## 匿名访客

访客只能查看 `is_guest_visible=true` 的节点。历史指标、流量统计、在线率和虚拟机快照各有独立开关。

| 设置 | 作用 | 允许值 |
| --- | --- | --- |
| `history_guest_access_mode` | 历史指标匿名访问 | `disabled`、`by_node` |
| 流量设置 `guest_access_mode` | 流量统计匿名访问 | `disabled`、`by_node` |
| `uptime_guest_visible` | 卡片 Uptime 和小时明细匿名访问 | `true`、`false`，默认 `true` |
| `pve_guest_visible` | 当前 VM 快照匿名访问 | `true`、`false`，默认 `false` |
| `pve_guest_names_visible` | 游客快照显示 VM 名称 | `true`、`false`，默认 `false` |

`GET /api/statistics/access` 将流量设置映射为响应字段 `traffic_guest_access_mode`。

### Uptime 设置

管理台系统设置提供游客 Uptime 开关，以及黄色警告和红色错误的 SLA 阈值。按每日在线率判断：低于 `uptime_warning_sla` 为黄色，低于 `uptime_error_sla` 为红色；达到警告阈值为绿色，无观测数据为灰色。小时明细使用同一组阈值。

默认阈值分别为 `99` 和 `95`，单位是百分数，允许小数，必须满足 `0 <= error < warning <= 100`。设置写入 PostgreSQL，保存后生效，不需要重启。游客开关和颜色阈值均不影响后台采样。

## Bearer 可选端点

这些端点允许匿名请求，也允许 Bearer：

- `/api/front/*`
- `/api/metrics/*`
- `/api/statistics/*`
- `GET /api/virt/{id}`

缺失、格式错误、过期、已撤销或无法通过校验的 Bearer token 会被当作匿名请求处理。客户端不能仅凭 HTTP 200 判断自己拿到了管理员视图。

## 站点品牌

`logo_url` 接受同源绝对路径、base64 SVG/PNG/JPEG/GIF/WebP/ICO data URL，或不含用户信息的外部 HTTPS URL。新写入的外部 HTTP URL、非法 data URL 和其他媒体类型会被拒绝。

旧版本保存的外部 HTTP Logo 会继续读取，但 HTTPS 页面可能按 mixed content 规则拦截并回退到内置 Logo。`PATCH /api/admin/system/settings` 只校验本次提交的字段，因此修改其他设置不会被存量 HTTP Logo 阻断。

## 节点鉴权

调用 `/api/node/identity`、`/api/node/metrics`、`/api/node/static` 和 `/api/node/virt` 时，必须携带 `X-Node-Secret: <node-secret>`。创建节点后，可在管理台获取该节点的[上报密钥](./security.md#节点-secret)。

## 可见性规则

| 数据 | 匿名默认 | 可放开方式 |
| --- | --- | --- |
| 品牌信息 `/api/front/brand` | 可见 | 不需要配置 |
| 前台节点列表和指标 | 只显示游客可见节点 | 节点 `is_guest_visible=true` |
| 旧版样本在线率 `/api/metrics/online`（已废弃） | 只显示游客可见节点 | 节点 `is_guest_visible=true` |
| Uptime `/api/metrics/uptime` 和 `/day` | 只显示游客可见节点 | `uptime_guest_visible=true` + 节点可见 |
| 历史指标 `/api/metrics/history` | 禁止 | `history_guest_access_mode=by_node` + 节点可见 |
| 流量统计 `/api/statistics/traffic/*` | 禁止 | 流量设置 `guest_access_mode=by_node` + 节点可见 |
| 当前 VM 快照 `/api/virt/{id}` | 禁止 | `pve_guest_visible=true` + 宿主节点可见 |
| VM 历史 | 禁止 | 仅管理员 |

`GET /api/statistics/access` 返回 `pve_guest_visible`。游客读取快照时，开关关闭返回 `403 forbidden`；开关开启但宿主隐藏、不存在或已删除时返回 `404 not_found`。游客快照始终省略 IP。历史和 capabilities 接口仅管理员可用。设置见 [PVE 监控](../installation/pve.md)。
