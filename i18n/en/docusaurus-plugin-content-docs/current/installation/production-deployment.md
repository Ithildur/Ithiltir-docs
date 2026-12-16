---
slug: /Install/ProductionDeployment
title: Production Deployment Checklist
---

# Production Deployment Checklist

## Dash Install

On the [deployment host](./all-in-one.md), check the service and recent startup logs. Expect `active (running)` and a version response with both Dash and bundled Node versions.

```bash
systemctl status dash.service
journalctl -u dash.service -n 100 --no-pager
curl -fsS http://127.0.0.1:8080/api/version
```

## Required Config

Check [`/opt/Ithiltir-dash/configs/config.local.yaml`](../configuration/dash.md) and the systemd service environment.

| Setting | Expected value |
| --- | --- |
| `app.listen` | A loopback address such as `127.0.0.1:8080` |
| `app.public_url` | An HTTPS root URL such as `https://dash.example.com` |
| `http.trusted_proxies` | Only addresses used by the local reverse proxy |
| `database.*` | PostgreSQL 16+ with TimescaleDB built for the same major version |
| `redis.addr` | Redis 6.2.0+ with permission to run `PING` and `INFO server` |
| `auth.jwt_signing_key` | At least 32 bytes with no leading or trailing whitespace |
| `monitor_dash_pwd` | Service environment variable with at least 8 visible ASCII characters and no whitespace |

## Database Migration

[Check the database version](./upgrade.md#schema-version) first. Schemas `0001`–`0012` require the legacy tool. The installer and updater migrate empty databases and schemas `0013` or later automatically. For manual deployments, backup restores or database connection changes, run the migration before starting the new Dash.

```bash
sudo env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml
```

If migration fails, check connectivity, permissions and extensions. Start the new version only after migration succeeds.

## Reverse Proxy

Test the [reverse proxy](./reverse-proxy.md) from outside the network. The dashboard, version endpoint, theme and node installer should share the same origin.

```bash
curl -I https://dash.example.com/
curl -fsS https://dash.example.com/api/version
curl -i https://dash.example.com/theme/runtime.json
curl -I https://dash.example.com/deploy/linux/install.sh
```

The theme endpoint returns `204` for the default theme with custom CSS disabled.

## Node Enrollment

After [enrolling a node](./node-rollout.md), check the service on a Linux node running systemd. Verify the domain and reporting path `/api/node/metrics`.

```bash
systemctl status ithiltir-node.service
journalctl -u ithiltir-node.service -n 100 --no-pager
/var/lib/ithiltir-node/current/ithiltir-node report list
```

## Go-Live Checks

1. Sign in at `/login` and confirm the node is online.
2. Check its historical metrics and traffic statistics.
3. Trigger a test alert and confirm delivery through the [notification channel](../configuration/notifications.md).

## Backup

[Back up PostgreSQL and Dash files](../operations/backup-restore.md), including the configuration, themes and installation ID. Store `configs/notify-config.key` separately from the database backup. Back up `report.yaml` on each node.

## Before Upgrade

Check the [release notes](../release-notes.md) for migration requirements and the bundled Node version. Complete a backup before [upgrading Dash](./upgrade.md).
