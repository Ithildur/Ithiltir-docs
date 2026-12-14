---
slug: /Node
title: Node Overview
---

# Node Overview

Ithiltir-node serves a dashboard and read-only API in [local mode](./local.md). In [push mode](./push.md), it caches samples locally and sends them to Dash.

## Local Mode

```bash
./node
./node local [listen_ip] [listen_port] [--net iface1,iface2] [--debug]
```

- Default listen address: `0.0.0.0:9100`
- Environment overrides: `NODE_HOST`, `NODE_PORT`
- Page: `GET /` or `GET /local`
- Metrics API: `GET /metrics`
- Static hardware API: `GET /static`

## Push Mode

```bash
./node push [interval_seconds] [--net iface1,iface2] [--debug] [--require-https]
```

- Linux/macOS default config: `/var/lib/ithiltir-node/report.yaml`.
- Windows default config: `%ProgramData%\Ithiltir-node\report.yaml`.
- `ITHILTIR_NODE_REPORT_CONFIG` overrides the config path.
- Each target URL points to the Dash metrics endpoint and sends `X-Node-Secret: <key>`.
- Debug local API: `GET http://127.0.0.1:${NODE_PORT:-9101}/`.

## Code Layout

| Path | Content |
| --- | --- |
| `cmd/node` | node entrypoint |
| `cmd/runner` | Windows runner entrypoint |
| `internal/app` | mode dispatch and lifecycle |
| `internal/cli` | argument parsing |
| `internal/collect` | samplers and platform collectors |
| `internal/metrics` | runtime and static JSON structures |
| `internal/push` | push client |
| `internal/reportcfg` | report target config |
| `internal/runner` | Windows runner supervisor |
| `internal/selfupdate` | staged update support |
| `internal/server` | HTTP handlers |

## Related

- [Enrollment](../../installation/node-rollout.md) · [Linux](../../installation/node-linux.md) · [macOS](../../installation/node-macos.md) · [Windows](../../installation/node-windows.md)
- [Reporting protocol](../../reference/node-protocol.md) · [Metrics](../../reference/metrics-schema.md) · [Disk schema](../../reference/disk-schema.md)
