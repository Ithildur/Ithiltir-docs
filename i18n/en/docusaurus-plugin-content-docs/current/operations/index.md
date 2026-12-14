---
slug: /Operations
title: Operations Overview
---

# Operations Overview

## Daily Checks

| Symptom or task | What to check |
| --- | --- |
| Dashboard unavailable | [Check the Dash service and logs](./logging.md) and request `/api/version` locally |
| Node offline | [Check reporting](./troubleshooting.md#node-does-not-come-online), including the URL, certificate and secret |
| Missing history | Compare [sample and aggregate retention](./data-retention.md) |
| Slow writes or growing disk usage | Check [performance and capacity](./performance.md) |
| Replacing a host or removing a node | Follow the [node lifecycle guide](./node-lifecycle.md) for configuration and service changes |
| Opening the dashboard to the public | Review [service permissions and network access](./security-hardening.md) |

## Critical Data

[Backup and restore](./backup-restore.md) covers both PostgreSQL and local files. The default Dash directory is `/opt/Ithiltir-dash/`.

| Location | Contents |
| --- | --- |
| PostgreSQL | Nodes, historical metrics, alerts, notification queue and settings |
| `configs/config.local.yaml` | Dash startup configuration |
| `configs/notify-config.key` | Notification encryption key. Store separately from the database backup |
| `themes/` | Custom themes and hidden site-wide CSS settings |
| `install_id` | Dash installation ID |
| `report.yaml` on each node | Reporting targets and secrets |

Redis holds sessions and dashboard caches. If Redis data is lost, admins must sign in again and Dash rebuilds the caches.
