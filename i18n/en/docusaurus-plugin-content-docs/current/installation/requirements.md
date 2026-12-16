---
slug: /Install/Requirements
title: Requirements
---

# Requirements

## Dash

| Item | Requirement |
| --- | --- |
| Operating system | Release packages target Linux amd64 and arm64 |
| Database | PostgreSQL 18 by default for new installs. Versions 16 and 17 remain supported. |
| Time-series extension | TimescaleDB built for the same PostgreSQL major version |
| Cache | Redis 6.2.0+; 8.2.3+ recommended |
| Memory | 2 GB RAM recommended minimum; enable swap below 4 GB |
| Disk | SSD/NVMe recommended; 40 GB starting point |
| Time sync | NTP, chrony, or systemd-timesyncd must be enabled |

When provisioning missing database dependencies, the installer uses PostgreSQL `18.7` and TimescaleDB `2.29.3`. If PostgreSQL 16 or 17 is already installed, the installer keeps that major version and uses a matching TimescaleDB build. [Updating Dash](./upgrade.md#schema-version) migrates the application schema only.

## Linux Installer Scope

`install_dash_linux.sh` supports Debian 12+, Ubuntu 22+, RHEL-family 8+, Fedora 33+, Arch/Manjaro, and Alpine with preinstalled services.

Service-manager modes are `systemd` and explicit `none`. Auto-detection selects systemd only when it is actually running. `none` installs files and a manual start script without registering or starting a service.

### Install dependencies manually {/* #preinstall */}

If the repositories for your distribution and architecture lack the required versions, install the missing dependencies manually. Offline hosts, Alpine and `--service-manager=none` installations require all dependencies in advance.

1. Install PostgreSQL 16, 17 or 18 locally with a [matching TimescaleDB build](https://www.tigerdata.com/docs/get-started/choose-your-path/install-timescaledb). Add `timescaledb` to `shared_preload_libraries` in `postgresql.conf` and restart PostgreSQL.
2. Install and start Redis, then [install Dash](./dash-linux.md). You can still manage Dash with systemd.

## Redis

Dash runs `PING` and `INFO server` against the configured endpoint. The Redis ACL user must allow both commands. An unavailable service, unknown version, or version below `6.2.0` stops startup; versions below `8.2.3` run with a warning.

The standard systemd installer checks and provisions local Redis (recommended `8.2.3+`, default source version `8.2.5`). For remote Redis, provision the endpoint yourself and configure `redis.addr` and any required `redis.password` in `configs/config.local.yaml`. Dash requires Redis `6.2.0+` at that address.

Redis stores admin sessions and disposable frontend caches. With `--no-redis`, those move to process memory and disappear on restart. Alert pending/cooldown state and MTProto login handshakes are process-local in both modes.

## Retention

- Regular metric raw samples default to 8 days; 15-minute aggregates retain 16 days, and one-hour aggregates retain 32 days.
- Raw NIC metrics and service checks default to 45 days.
- Traffic 5-minute facts default to `max(database.retention_days, 45)`.

For 95th-percentile billing review, set `database.traffic_retention_days` to `90` or higher.

## Ithiltir-node

| Platform | Architecture | Service manager |
| --- | --- | --- |
| Linux | amd64, arm64 | systemd, Alpine/OpenRC, explicit `none` |
| macOS | arm64 | LaunchDaemon |
| Windows | amd64, arm64 | Windows Service + runner |

The Linux installer needs root/sudo, `pgrep`, and `curl` or `wget`. Alpine/OpenRC also requires `bash`, `ca-certificates`, `curl`, and `coreutils`, and uses `supervise-daemon`. Other OpenRC distributions are best-effort.

## Build Environment

Source builds and custom packaging require Go 1.27.3+, Bun 1.3.11, Git, tar or zip, and GoReleaser for Node builds. The docs site requires Node.js 24 (`>=24 <25`).
