---
slug: /Reference/DashAPI
title: Dash HTTP API
---

# Dash HTTP API

Base path:

```text
/api
```

Error format:

```json
{ "code": "<string>", "message": "<string>" }
```

## Request Conventions

- All `/api` responses, including authentication and routing errors, carry `Cache-Control: no-store`. The API body limit is 24 MiB, with smaller limits on some endpoints; size limits apply when a body is read.
- Method names are case-sensitive. Dash implements GET, HEAD, POST, PUT, PATCH, and DELETE. Other methods, including OPTIONS and lowercase `get`, return `501 not_implemented`. Implemented methods return `404 not_found` for unknown paths or `405 method_not_allowed` with `Allow` when an existing endpoint does not accept the method. GET APIs do not imply HEAD.
- `/api/version/` and admin module roots listed below also accept their forms without a trailing slash, without redirects. Node-ID PATCH and DELETE paths also accept trailing slashes; other endpoints do not automatically gain aliases.
- JSON requests require a valid `application/json` media type; valid parameters are allowed. Invalid media types or parameters return `415 unsupported_media_type`.
- JSON field names are case-sensitive. Unknown fields are ignored unless an endpoint specifies stricter validation. Duplicate object keys and invalid UTF-8 are rejected. Clients must not depend on response whitespace, object-key order, or HTML-character escaping.
- Endpoints that require a JSON object reject an empty body or top-level `null` with `400 invalid_request` by default. Login returns `400 invalid_json` and VM snapshot uploads return `400 invalid_virt`. Dash checks path and query parameter types and numeric ranges before decoding JSON.
- Send each declared query parameter only once. Use decimal integers without surrounding spaces and omit unused optional integers. Duplicate parameters or malformed query strings return `400 invalid_request`, or `400 invalid_query` for VM history.
- Node metrics must finish persistence within 5 seconds of server receipt. Authentication, body reading, and node-lock waits consume that budget. Expired reports return `503 service_unavailable` without persisting metrics.

## Authentication

| Method | Use |
| --- | --- |
| Admin password | `POST /api/auth/login` |
| refresh cookie + `X-CSRF-Token` | `POST /api/auth/refresh`, `POST /api/auth/logout` |
| `Authorization: Bearer <access_token>` | Admin APIs and optionally authenticated reads |
| `X-Node-Secret` | Node reporting, node identity reads, and deploy asset downloads |
| `upgrade_token` query | Temporary deploy asset download grant issued only for legacy Node upgrades |

## Public and Optional Auth

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/version/` | None | Dash and bundled node version |
| `GET` | `/api/front/brand` | Optional Bearer | Brand info |
| `GET` | `/api/front/metrics` | Optional Bearer | Current front metrics |
| `GET` | `/api/front/metrics/{id}` | Optional Bearer | Current metrics for one node |
| `GET` | `/api/front/groups` | Optional Bearer | Front groups |
| `GET` | `/api/metrics/online` | Optional Bearer | Deprecated sample-based online rate |
| `GET` | `/api/metrics/uptime` | Optional Bearer | Uptime for the latest 45 calendar days |
| `GET` | `/api/metrics/uptime/day` | Optional Bearer | 24 hourly rates for one calendar day |
| `GET` | `/api/metrics/history` | Optional Bearer | History metrics |
| `GET` | `/api/statistics/access` | Optional Bearer | Anonymous access settings |
| `GET` | `/api/statistics/traffic/settings` | Optional Bearer | Traffic settings |
| `GET` | `/api/statistics/traffic/ifaces` | Optional Bearer | Node interface list |
| `GET` | `/api/statistics/traffic/summary` | Optional Bearer | Current billing cycle traffic |
| `GET` | `/api/statistics/traffic/daily` | Optional Bearer | Daily traffic, requires billing mode |
| `GET` | `/api/statistics/traffic/monthly` | Optional Bearer | Monthly traffic |

Optional Bearer endpoints treat invalid Bearer tokens as anonymous requests.

`GET /api/statistics/traffic/ifaces?server_id=<id>` returns interface names previously reported by the node. Results are ordered by latest sample time, with actively reporting interfaces first; equal timestamps are ordered by interface name. Historical interfaces remain listed for querying older traffic data.

## Node Uptime

Dashboard cards use `/api/metrics/uptime` for daily uptime and request `/api/metrics/uptime/day` when a day is expanded. Both endpoints use observed durations.

`GET /api/metrics/online` is **deprecated**. Supply `server_id` and `range` (`24h` or `7d`). This endpoint calculates rates from sample counts and returns the `Deprecation: @1797292800` header. Guests can query guest-visible nodes. New clients should use the uptime endpoints above.

- `GET /api/metrics/uptime` (also with a trailing slash) returns `{enabled, timezone, generated_at, warning_sla, error_sla, nodes}`. Each node has a string `server_id` and 45 `days`, oldest first including today. Each day has `date` (`YYYY-MM-DD`), `percent` (0–100 or `null`), and `observed_ms` (observed milliseconds). Dates follow `app.timezone`, or the server's local timezone when unset. All dates are present even when no observations exist.
- Authenticated callers receive all non-deleted nodes. Guests receive only guest-visible nodes when `uptime_guest_visible` is enabled; otherwise the daily endpoint returns `200` with `enabled: false` and an empty node list. SLA thresholds come from system settings and do not affect sampling.
- `GET /api/metrics/uptime/day?server_id=<id>&date=YYYY-MM-DD` (also `/day/`) returns `{date, hours, observed_ms}`. Both arrays have 24 entries indexed by local clock hour. Missing or future hours have a `null` percentage and zero observed milliseconds. On a daylight-saving transition, a skipped hour is unknown and repeated clock hours combine their durations. Disabled guest access returns `403 forbidden`; hidden, deleted, and absent nodes return `404 not_found` to guests. Invalid IDs or dates outside the same 45-day window return `400 invalid_request`; database failures return `503 service_unavailable`.
- Percentages are `100 × online milliseconds / observed milliseconds`, weighted by duration. A report covers the interval from its server receive time until `app.node_offline_threshold` later; overlapping intervals count once. The first current-metrics row starts the node's observation window. Only completed minutes are included, normally finalized six seconds after each minute boundary; current-day and current-hour values can lag by about one minute plus that delay. Missing minutes are unknown and excluded from the denominator. A percentage is not proof of complete coverage; `observed_ms` reports how much was observed.
- The dashboard refreshes daily uptime every 60 seconds. Disabling guest access hides uptime; logging out discards authenticated uptime state.

## Auth Sessions

`POST /api/auth/login` request bodies must include `password` and `persistence`. `persistence` allows `session` or `persistent`. Successful responses include `access_token`, `expires_at`, and `csrf_token`, and set refresh/CSRF cookies. Malformed login JSON returns `400 invalid_json`, invalid `persistence` returns `400 invalid_persistence`, and login rate limiting returns `429 rate_limited`.

| Method | Path | Auth | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Admin password | `200` |
| `POST` | `/api/auth/refresh` | refresh cookie + `X-CSRF-Token` | `200` |
| `POST` | `/api/auth/logout` | refresh cookie + `X-CSRF-Token` | `204` |
| `GET` | `/api/auth/sessions` | Bearer | `200` |
| `DELETE` | `/api/auth/sessions/current` | Bearer | `204` |
| `DELETE` | `/api/auth/sessions` | Bearer | `204` |
| `DELETE` | `/api/auth/sessions/{sid}` | Bearer | `204` |

`GET /api/auth/sessions` returns `{ "sessions": [...] }` for the bearer token user. Each item includes `id`, `expires_at`, `session_only`, and `current`.

## Node Endpoints

| Method | Path | Auth | Body | Success |
| --- | --- | --- | --- | --- |
| `POST` | `/api/node/identity` | `X-Node-Secret` | `{}` | `200` |
| `POST` | `/api/node/metrics` | `X-Node-Secret` | `NodeReport` | `200` |
| `POST` | `/api/node/static` | `X-Node-Secret` | `Static` | `200` with the JSON object `{}` |
| `POST` | `/api/node/virt` | `X-Node-Secret` | VM snapshot | `204` |

Dash checks the node secret before decoding the body. All node HTTP endpoints share a limit of 600 failed initial checks per minute per IPv4 /24 or IPv6 /40 subnet. Further failures return `429 rate_limited`. Valid secrets still work. Dash rechecks the secret before writing metrics or VM snapshots. A failed recheck returns `401 unauthorized`, skips the write and does not count toward the limit.

Successful `/api/node/metrics` response:

```json
{
  "ok": true,
  "update": null
}
```

Or:

```json
{
  "ok": true,
  "update": {
    "id": "release-id",
    "version": "1.2.3",
    "url": "https://dash.example.com/deploy/windows/node_windows_amd64.exe?upgrade_token=...",
    "sha256": "...",
    "size": 12345678
  }
}
```

`url` may include a short-lived `upgrade_token` so legacy Nodes can download the exact update asset without sending `X-Node-Secret`. Clients must use the returned URL unchanged.

Pending upgrade tasks are volatile and clear when Node reports the exact target version or a higher SemVer precedence. Different build metadata at the same SemVer precedence is treated as a distinct Node binary and can still be delivered.

## Admin: Groups

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `GET` | `/api/admin/groups/` | None | `200` |
| `GET` | `/api/admin/groups/map` | None | `200` |
| `POST` | `/api/admin/groups/` | `{ "name": "...", "remark": "..." }` | `204` |
| `PATCH` | `/api/admin/groups/{id}` | `{ "name": "...", "remark": "..." }` | `204` |
| `DELETE` | `/api/admin/groups/{id}` | None | `204` |

Group `name` is trimmed, contains 1–64 Unicode characters, and cannot contain control characters. `remark` is trimmed, limited to 255 Unicode characters, and cannot contain control characters.

## Admin: Nodes

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `GET` | `/api/admin/nodes/` | None | `200` |
| `GET` | `/api/admin/nodes/deploy` | None | `200` |
| `POST` | `/api/admin/nodes/` | None | `204` |
| `PUT` | `/api/admin/nodes/display-order` | Node ID order | `204` |
| `PATCH` | `/api/admin/nodes/traffic-p95` | `{ "ids": [1, 2], "enabled": true }` | `204` |
| `PATCH` | `/api/admin/nodes/{id}` | Node patch | `204` |
| `POST` | `/api/admin/nodes/{id}/upgrade` | None | `204` |
| `GET` | `/api/admin/nodes/traffic/rebuild` | None | `200` |
| `POST` | `/api/admin/nodes/{id}/traffic/rebuild` | None | `202` |
| `DELETE` | `/api/admin/nodes/{id}` | None | `204` |

Node patch fields:

```json
{
  "name": "node-a",
  "is_guest_visible": true,
  "traffic_p95_enabled": true,
  "traffic_cycle_mode": "calendar_month",
  "traffic_billing_start_day": 1,
  "traffic_billing_anchor_date": "",
  "traffic_billing_timezone": "Asia/Shanghai",
  "traffic_direction_mode": "default",
  "display_order": 1,
  "tags": ["prod", "hk"],
  "secret": "new-secret",
  "group_ids": [1, 2]
}
```

Node names are trimmed, contain 1–64 Unicode characters, and cannot contain control characters. `tags` allows at most 32 items; each trimmed item is limited to 64 Unicode characters and cannot contain control characters. Empty and duplicate values are removed.

When reading stored tags, Dash logs a warning and drops invalid or excess items. Unparseable stored JSON becomes an empty tag list without dropping the node's other metrics from the frontend projection.

After trimming, `secret` must contain 8–128 Unicode characters. Invalid values return `400 invalid_secret`; a value owned by another node returns `409 duplicate_secret`.

Node billing cycle fields are atomic. If any cycle field is submitted, the request must include `traffic_cycle_mode` and every field required by that mode. Stored modes are `calendar_month`, `whmcs_compatible`, and `clamp_to_month_end`. Legacy `default` is accepted only without other cycle fields and is stored as an explicit calendar month.

`traffic_direction_mode` allows `default`, `out`, `both`, `max`, and `max_bucket_p95`. `default` inherits the global direction mode; other values override that node.

`/api/admin/nodes/traffic-p95` accepts `ids` and `enabled`. `enabled` is required. `ids` must be a non-empty positive integer array, cannot contain duplicates, and can contain at most 10000 items. The command validates all node IDs first, then updates them in one transaction. Success returns `204`; any missing or deleted node returns `404 not_found`, and no node is updated.

`GET /api/admin/nodes/traffic/rebuild` returns the latest process-local rebuild task state. Before any task exists it returns `status=idle`; running responses include `server_id`, `running=true`, and `started_at`; finished responses may return `completed` or `failed` until replaced by the next task. This state is not durable across process restarts. Failed states expose stable `code` and `error` values, not internal error strings.

`POST /api/admin/nodes/{id}/traffic/rebuild` is Billing-only. It rewrites 5-minute facts in 6-hour chunks and invalidates overlapping snapshots. Lite mode returns `409 traffic_rebuild_requires_billing`; a running task returns `409 traffic_rebuild_running`; unavailable execution returns `503 traffic_rebuild_unavailable`. Switching to Lite lets the current chunk finish, then stops the job.

`GET /api/admin/nodes/` field `version.supports_auto_update` shows whether the current node version meets the Dash admin console automatic update delivery requirement. The minimum version is `0.2.3`.

`POST /api/admin/nodes/{id}/upgrade` requires `version.supports_auto_update=true`. Current node versions below `0.2.3` return `409 node_upgrade_unsupported`; unavailable bundled versions, platforms, or assets return `409`; failure to prepare the legacy temporary download grant returns `503 node_upgrade_grant_error`.

## Admin: Traffic Settings

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `PATCH` | `/api/statistics/traffic/settings` | Partial fields | `204` |

Fields are documented in [Traffic Accounting and Billing Cycles](../configuration/traffic.md).

Only `guest_access_mode`, `usage_mode`, and `direction_mode` are writable. Sending a global billing-cycle field returns `400 billing_cycle_is_per_node`.

## Traffic Queries

- `GET /api/statistics/traffic/daily` requires `usage_mode=billing`; otherwise it returns `409 traffic_daily_requires_billing`. `period` allows `current` or `previous`; omitted means `current`.
- `GET /api/statistics/traffic/monthly` supports `months` in `1..24` and `period=current|previous`.
- Traffic queries use each node's explicit billing cycle. Only `traffic_direction_mode=default` inherits the global direction.
- Traffic summary, daily, and monthly responses keep raw `in_*` and `out_*` fields. The active accounting view is exposed through `selected_bytes`, `selected_p95_bytes_per_sec`, `selected_peak_bytes_per_sec`, and selected direction fields.
- In `max_bucket_p95` mode, Dash omits `selected_p95_direction`. Older monthly snapshots can have inbound and outbound P95 values but return `null` for `selected_p95_bytes_per_sec` even with `p95_status=available`.
- Clients use `data_complete`, `coverage_ratio`, `gap_count`, and `reset_count`. The deprecated `partial` field has been removed.

## Current Node Metrics

`GET /api/front/metrics` returns `{ "sent_at": "...", "nodes": [...] }` for both full and paginated reads. An empty result or page has `nodes: []`. The top-level `sent_at` is the UTC time in RFC 3339 format when Dash prepares the response. Subtract a node's `observation.received_at` from this timestamp to calculate how long ago Dash received its last report.

`GET /api/front/metrics/{id}` returns one node object with the same fields as an entry in `nodes`. Both endpoints restrict anonymous reads to guest-visible nodes. The single-node endpoint returns `404 not_found` if the node does not exist, was deleted, has no report yet, or is hidden from the requesting guest. An ID outside the positive int64 range returns `400 invalid_id`.

`GET /api/front/metrics` node objects can include `node.tags`, `disk.smart`, `disk.temperature_devices[]`, top-level `thermal`, and top-level `pressure`. The snapshot carries the reported PSI values in `pressure`. Only SMART and thermal are attached from separate caches when `received_at` matches.

## History Metrics

`GET /api/metrics/history` supports temperature metrics:

| Metric | Source | Device parameter |
| --- | --- | --- |
| `cpu.temp_c` | Maximum CPU thermal sensor temperature | Not required |
| `disk.temp_c` | SMART physical disk temperature history | Optional; omitting it aggregates physical-disk rows |

For `disk.temp_c`, `device` can match physical disk `name`, `ref`, or `path`.

Disk temperature history is written only for backend-confirmed physical disks. Virtual disks and RAID devices are not persisted as `disk.temp_c`.

`GET /api/metrics/history` also supports PSI average metrics:

- `pressure.cpu.some_avg10`, `pressure.cpu.some_avg60`, `pressure.cpu.some_avg300`
- `pressure.memory.some_avg10`, `pressure.memory.some_avg60`, `pressure.memory.some_avg300`
- `pressure.memory.full_avg10`, `pressure.memory.full_avg60`, `pressure.memory.full_avg300`
- `pressure.io.some_avg10`, `pressure.io.some_avg60`, `pressure.io.some_avg300`
- `pressure.io.full_avg10`, `pressure.io.full_avg60`, `pressure.io.full_avg300`

History ranges select a fixed data source while HTTP parameters, response fields, point counts, and ordering remain unchanged:

| `range` | Source | Point interval |
| --- | --- | --- |
| `30m`, `1h`, `12h`, `24h` | Raw samples | 3 seconds, 6 seconds, 60 seconds, 120 seconds |
| `1w` | 15-minute aggregate | 15 minutes |
| `15d` | Weighted re-aggregation of 15-minute data | 30 minutes |
| `30d` | One-hour aggregate | One hour |

Temperature and exposed PSI averages use the same aggregate model as other regular metrics. Aggregate queries include the latest raw samples. Exact sample points remain available during the configured raw retention period, which defaults to eight days. Fifteen-minute and one-hour aggregate results remain available for 16 and 32 days, respectively.

## Admin: Alerts

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/admin/alerts/rules/` | List rules |
| `POST` | `/api/admin/alerts/rules/` | Create rule |
| `PATCH` | `/api/admin/alerts/rules/{id}` | Update rule |
| `DELETE` | `/api/admin/alerts/rules/{id}` | Delete rule |
| `GET` | `/api/admin/alerts/mounts/` | List mounts |
| `PUT` | `/api/admin/alerts/mounts/` | Set mounts |
| `GET` | `/api/admin/alerts/settings/` | Read global settings |
| `PUT` | `/api/admin/alerts/settings/` | Replace global settings |
| `GET` | `/api/admin/alerts/events/` | List alert records |
| `GET` | `/api/admin/alerts/events/summary` | List open alert summaries |
| `GET` | `/api/admin/alerts/events/servers` | List alert-record filter nodes |
| `GET` | `/api/admin/alerts/channels/` | List channels |
| `POST` | `/api/admin/alerts/channels/` | Create channel |
| `GET` | `/api/admin/alerts/channels/{id}` | Read channel |
| `PUT` | `/api/admin/alerts/channels/{id}` | Replace channel |
| `PUT` | `/api/admin/alerts/channels/{id}/enabled` | Toggle enabled |
| `POST` | `/api/admin/alerts/channels/{id}/test` | Send test notification |
| `DELETE` | `/api/admin/alerts/channels/{id}` | Delete channel |
| `POST` | `/api/admin/alerts/channels/telegram/mtproto/code` | Start MTProto login and send a code |
| `POST` | `/api/admin/alerts/channels/telegram/mtproto/verify` | Verify the login code |
| `POST` | `/api/admin/alerts/channels/telegram/mtproto/password` | Submit the two-step verification password |
| `POST` | `/api/admin/alerts/channels/telegram/mtproto/ping` | Check the stored MTProto session |

`GET /api/admin/alerts/events/` supports `server_id`, `status=open|closed|all`, `metric`, `from`, `to`, `cursor`, and `limit`. `from` and `to` use RFC3339. `limit` defaults to 200 and is capped at 500. The default status is `open`.

Alert record responses include `items`, `next_cursor`, and `has_more`. Each item includes node, rule, metric, status, first trigger time, last trigger time, close time, current value, effective threshold, and close reason.

Channel reads include delivery health, retry/probe times, and pending/blocked counts. Invalid stored channels remain visible with `config=null` and can only be deleted. MTProto login-state failures return `503 login_state_error`; concurrent revision changes return `409 channel_changed`.

## Admin: System

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/admin/system/settings/` | Read system settings |
| `PUT` | `/api/admin/system/settings/` | Replace system settings |
| `PATCH` | `/api/admin/system/settings/` | Partial update |
| `GET` | `/api/admin/system/dash-update/status` | Read Dash updater status |
| `GET` | `/api/admin/system/dash-update/check` | Check Dash updates |
| `POST` | `/api/admin/system/dash-update/run` | Start a Dash update task |
| `GET` | `/api/admin/system/dash-update/release-notes` | Read Release Notes HTML |
| `GET` | `/api/admin/system/themes/` | List themes |
| `POST` | `/api/admin/system/themes/upload` | Upload theme zip |
| `POST` | `/api/admin/system/themes/{id}/apply` | Apply theme |
| `DELETE` | `/api/admin/system/themes/{id}` | Delete theme |
| `GET` | `/api/admin/system/theme-css` | Read administrator CSS |
| `PUT` | `/api/admin/system/theme-css` | Replace administrator CSS |

Upload a ZIP in the multipart `file` field. The ZIP limit is 20 MiB, the request limit is 21 MiB and the read/write window is five minutes. Success returns `201` with package details. Both list and upload responses include `format_version: 2` and the resolved [`layout`](./theme-package.md). Invalid packages return `400 invalid_theme_package`.

The administrator CSS endpoints use `{"enabled":false,"css":""}`. Both fields are required. CSS is limited to 128 KiB and must contain non-whitespace text when enabled. Updates return `204` on success or `400 invalid_fields` for invalid values.

System settings include `history_guest_access_mode`, `dash_update_channel`, `dash_update_mode`, `logo_url`, `page_title`, `topbar_text`, `pve_guest_visible`, `pve_guest_names_visible`, `uptime_guest_visible`, `uptime_warning_sla`, and `uptime_error_sla`. `PATCH` accepts partial updates. `PUT` requires the first six fields.

`uptime_guest_visible` defaults to `true`. Warning and error thresholds default to `99` and `95`, allow decimals, and must satisfy `0 <= error < warning <= 100`. Omitted or null uptime fields retain their previous values in both PATCH and PUT. Invalid thresholds return `400 invalid_fields` and roll back the whole update. These settings control access and presentation without changing sampling.

New `logo_url` values accept same-origin absolute paths, supported base64 image data URLs, or external HTTPS URLs. Stored external HTTP logos remain readable; a `PATCH` for other fields does not revalidate an omitted logo.

`dash_update_channel` allows `release` or `prerelease`. `dash_update_mode` allows `manual`, `notify`, or `auto`.

`GET /api/admin/system/dash-update/check` returns the target version and opaque `install_revision`. `POST /run` accepts `action=update|reinstall`, `channel`, `lang`, and the immutable plan fields from the check response. A stale plan finishes with `failure_code=install_changed` and never selects another target.

Update jobs and transactions persist under `$DASH_HOME/runtime/dash-update`. `failure_code=recovery_required` requires root to run `dash update recover`.

## Public theme resources

These paths start at the site root and support `GET` and `HEAD`. The browser loads the layout and styles together through `/theme/runtime.json` with caching disabled.

| Path | Response |
| --- | --- |
| `/theme/runtime.json` | Active `manifest` and `css`, with `custom_css` when administrator CSS is enabled |
| `/theme/active.json` | Resolved manifest, or `404 not_found` for the default |
| `/theme/active.css` | Package CSS, empty for the default |
| `/theme/preview/{id}.png` | Preview image |
| `/theme/assets/{id}.{sha256}.{filename}` | Package image cached by digest for one year |

With the default theme, including fallback, the runtime endpoint returns `204`. If administrator CSS is enabled, it returns `200` with a null `manifest`, an empty `css` string and `custom_css`. Storage read failures return `503 theme_unavailable`. Both JSON endpoints include `code` and `message` in GET error responses.

## PVE Access

`GET /api/admin/system/settings` returns `pve_guest_visible` and `pve_guest_names_visible`. Both default to `false`. Omitting either field or setting it to `null` in PATCH or PUT preserves its current value.

`GET /api/virt/{id}` returns the current VM snapshot.

- Administrators use a valid Bearer token and are not restricted by the guest switch.
- Guests need `pve_guest_visible` and a guest-visible host. Guest responses omit IP addresses and IP observation metadata. VM names require `pve_guest_names_visible` as well. Disabled guest access returns `403 forbidden`. With access enabled, hidden, missing, or deleted hosts return `404 not_found`.
- Access-setting or visibility lookup failures return `503 virt_unavailable`. Responses use `Cache-Control: no-store`.

`GET /api/virt/{id}/vms/{vmid}/history` requires a valid administrator Bearer token. Anonymous requests return `401 unauthorized` regardless of the guest settings.

## Virtual machine snapshots

- `POST /api/node/virt` authenticates with `X-Node-Secret`; the key determines the owning host. Its JSON body limit is 4 MiB. Success returns `204` without an update manifest.
- `GET /api/virt/{id}` returns `{ "snapshot": ..., "received_at": ..., "stale": false }` plus the chart settings below. Without a snapshot, the first two fields are `null` and `stale` is `true`.
- The `pve` boolean in `GET /api/admin/nodes/deploy` indicates whether the package contains verified PVE helpers matching the Node version. When true, the admin console offers a PVE deployment option that copies the Linux command with `--pve`; `scripts` still contains only `linux`, `macos`, and `windows`. See [PVE Monitoring](../installation/pve.md) for installation.

The report and returned snapshot have the same shape:

```json
{
  "schema": 1,
  "provider": "pve",
  "host": "pve-a",
  "collected_at": "2026-09-28T10:00:00Z",
  "last_success_at": "2026-09-28T10:00:00Z",
  "ttl_seconds": 90,
  "status": "ok",
  "vms": [{"id": 100, "name": "guest", "status": "running", "template": false, "collected_at": "2026-09-28T10:00:00Z", "ttl_seconds": 90, "cpus": 2, "cpu_ratio": 0.25}]
}
```

`status` is `ok` or `error`. On success, `last_success_at` is the latest successful inventory read time and may precede the snapshot assembly time, `collected_at`; `vms: []` means a successful empty inventory. Failures require `error` and may retain the last successful inventory and time; without an earlier sample, `vms: null` is allowed.

### VM Fields

Required fields are `id`, `name`, `status`, and `template`. The following fields are optional; missing values mean unknown:

| Field | Meaning |
| --- | --- |
| `qmp_status` | QEMU state, including paused states |
| `cpus`, `cpu_ratio` | vCPU count and CPU usage ratio; the ratio uses consecutive `/proc` process counter deltas divided by elapsed time and vCPU count. The first sample is unknown |
| `memory_bytes`, `memory_limit_bytes` | Memory usage and limit; usage is cgroup usage minus file cache, or guest total minus free memory when balloon data is available |
| `disk_capacity_bytes` | PVE `maxdisk` from a low-frequency query, not guest filesystem usage |
| `disk_read_bytes`, `disk_write_bytes`, `net_in_bytes`, `net_out_bytes` | Cumulative disk and network bytes |
| `uptime_seconds` | Uptime in seconds |
| `net_rate_limits_mbps`, `ips` | NIC rate limits and IPs, described below |

The inventory includes stopped VMs and excludes templates. Dynamic metrics and IPs require QMP status `running`.

Optional `collected_at` and `ttl_seconds` record the VM's observation time and lifetime (90 seconds in the helper), independently of the enclosing snapshot. Missing observation metadata means live metrics are unknown. On expiry, the helper and Dash omit CPU, memory usage, disk/network counters, and uptime, and set the state to `unknown`. The original observation time and configuration remain; IP freshness is evaluated separately.

### NIC Rate Limits and IPs

`net_rate_limits_mbps` maps NIC names (such as `net0`) to JSON numbers in Mbps (1 Mbps = 1,000,000 bit/s), rounded to two decimal places. PVE `rate` is converted from MiB/s: `12.5` becomes `104.86`. Each value applies separately to that NIC's receive and transmit directions. Zero means no configured limit; an absent field means NIC configuration was not collected.

The helper reads the current configuration in `/etc/pve/qemu-server/<vmid>.conf`, ignoring pending changes and saved snapshots. Invalid rate values are logged and omit this field; basic metrics reporting continues.

Optional `ips` contains up to 1024 unique IPv4/IPv6 addresses, including private addresses and excluding loopback, link-local, unspecified, multicast, and invalid addresses. IPs come from the running VM's Guest Agent. See [PVE Monitoring](../installation/pve.md) for collection intervals and backoff.

`ips_collected_at` and `ips_ttl_seconds` describe IP freshness independently of snapshot `stale`. The helper uses a 900-second TTL. Failed queries may reuse an unexpired sample with its original time; expired samples and samples known to predate the VM's current boot are omitted. A successful empty query may have a timestamp and TTL without `ips`.

These two fields may be omitted, leaving IP freshness unknown. When provided, the timestamp must be nonzero and no later than the enclosing snapshot's `collected_at`, but may be later than the VM's `collected_at`. TTL must be 1–3600 seconds.

### Report Limits and Caching

Limits: 4096 unique VM IDs; 255-byte names and host names; 64-byte state strings; 1024-byte errors. Counters must be nonnegative signed 64-bit integers; `ttl_seconds` must be 1–3600 seconds; collection time may be at most 5 minutes ahead of the server.

Invalid JSON or data returns `400 invalid_virt`. Oversized bodies return `413 body_too_large`. Invalid secrets return `401 unauthorized`. Only failed initial authentication checks are rate limited. Snapshot update failures return `503 virt_unavailable`.

Dash caches the latest snapshot per host in Redis, or in process memory with `--no-redis`, for 10 minutes from receipt. Duplicate or older reports return `204` without replacing the snapshot or refreshing its receipt time. Reports collected more than 10 minutes ago also return `204` and are not cached.

`stale` uses the successful sample time, receipt time, and reported `ttl_seconds`; it can become `true` before cache removal. Cache expiry or a memory-mode restart returns an empty snapshot. Restarting Dash does not extend Redis cache expiry. Redis read/write failures return `503 virt_unavailable` without an in-memory fallback.

VM data does not create nodes, refresh host uptime, or enter host history or traffic statistics. LXC, HA configuration, and VM controls are unsupported.

### VM Chart Settings

The snapshot read endpoint also returns `vm_cpu_threshold` (integer, default 80), `vm_memory_threshold` (integer, default 90), and `vm_memory_enabled` (boolean, default false), including when no snapshot exists. `GET /api/admin/nodes` returns these persisted node settings plus optional `os`, `platform`, and `kernel_version` for platform identification. `PATCH /api/admin/nodes/{id}` accepts the three settings; omitted or null fields remain unchanged. Thresholds must be integers from 1 to 100; out-of-range values return `400 invalid_vm_threshold`, and invalid field types return `400 invalid_request`.

These settings annotate VM history charts without sending notifications; the admin console enables the settings entry only for PVE nodes. CPU thresholds are percentages. Memory annotations must be enabled and use each point's `memory_limit_bytes`; missing or zero limits are excluded. Annotations count selected AVERAGE/MAX samples strictly above the threshold. Missing values are not zero, and sample counts do not measure continuous exceedance duration.

## PVE history queries

`GET /api/virt/{id}/vms/{vmid}/history` reads PVE RRD from the connected node. Parameters: `timeframe=hour|day|week|month|year` (default `hour`), `consolidation=AVERAGE|MAX` (default `AVERAGE`).

Results contain `source: "pve_rrd"`, `vm_id`, `timeframe`, `consolidation`, `collected_at`, and `points`. `collected_at` is the fetch time; each point's `timestamp` is its sample time. Optional point fields are `cpu_ratio`, `memory_bytes`, `memory_limit_bytes`, `disk_read_bytes_per_second`, `disk_write_bytes_per_second`, `net_in_bytes_per_second`, and `net_out_bytes_per_second`. Missing values remain unknown. PVE determines historical aggregation and resolution.

History errors: `400 invalid_query`/`invalid_id`, `401 unauthorized`, `404 not_found` (node)/`vm_not_found` (VM), `429 busy`, `501 unsupported`, `503 node_offline`/`virt_unavailable`, `504 deadline_exceeded`, `502 source_unavailable`/`invalid_result`. Queries require a fresh successful local VM inventory and a running helper service with history support. Dash does not persist VM history or include it in host traffic, uptime or billing.

`GET /api/admin/nodes/{id}/virt/capabilities` is administrator-only and returns `{"connected":true,"pve_history":true,"version":"...","helper_version":"..."}` for installation diagnostics; disconnected sessions return false flags. Missing authentication returns `401 unauthorized`.
