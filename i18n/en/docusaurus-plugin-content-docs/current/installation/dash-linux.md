---
slug: /Install/DashLinux
title: Install Dash
---

# Install Dash

Use a Linux release package for production. `install_dash_linux.sh` is first-install-only; reinstall, repair, rollback, and version changes use `dash update`.

## Package

Linux packages with the `0013` baseline contain `release.env`, `bin/dash`, `tools/migrate-legacy`, `configs/config.example.yaml`, frontend output, deploy assets and Linux install/update scripts. `release.env` records the Dash and Node versions, target platform and SHA-256 digests of bundled Node and runner assets. Local configuration is excluded.

Use `tools/migrate-legacy` only for [legacy upgrades](./upgrade.md#legacy-migration). Packages for `0.4.2` and earlier do not include it.

## Install

For the latest stable release, use the [quick start](../get-started/quick-start.md). To install a specific release, set `VERSION` to its [release tag](https://github.com/Ithildur/Ithiltir/releases) and choose `amd64` or `arm64` for the host.

```bash
VERSION=0.4.2
ARCH=amd64
curl -fL -o "Ithiltir_dash_linux_${ARCH}.tar.gz" \
  "https://github.com/Ithildur/Ithiltir/releases/download/${VERSION}/Ithiltir_dash_linux_${ARCH}.tar.gz"
```

Extract the package and enter the installation directory.

```bash
tar -xzf "Ithiltir_dash_linux_${ARCH}.tar.gz"
cd Ithiltir-dash
```

On a systemd host, install the service.

```bash
sudo bash install_dash_linux.sh --lang en --service-manager=systemd
```

Without systemd, explicitly select manual mode:

```bash
sudo bash install_dash_linux.sh --lang en --service-manager=none
```

`auto` selects systemd only when it is running. `none` installs files and `run_dash.sh` but does not register, start, or enable a service.

The installer requires `pgrep`. [Install dependencies manually](./requirements.md#preinstall) on Alpine, in manual mode or when the required package versions are unavailable.

The installer converts the database role and database name to lowercase. Entering a PostgreSQL reserved keyword such as `User` prompts for another name for that field. Both names are checked before the installer creates the role or database.

The standard systemd installer checks and provisions local Redis (recommended `8.2.3+`, default source version `8.2.5`). For remote Redis, provision the endpoint yourself and configure `redis.addr` and any required `redis.password` in `configs/config.local.yaml`. Dash requires Redis `6.2.0+` at that address.

## Layout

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

Config, runtime, logs, themes, and `install_id` stay outside immutable releases. Flat paths are compatibility aliases.

## Required Boundaries

- `app.public_url` is an HTTP(S) root URL; production should use an HTTPS domain.
- `app.node_offline_threshold` defaults to `17s` on a fresh installation and must be positive. Version updates do not rewrite an explicitly configured value.
- `monitor_dash_pwd` has at least 8 visible ASCII characters and no whitespace.
- `auth.jwt_signing_key` has at least 32 bytes and no surrounding whitespace.
- PostgreSQL is 16+ and TimescaleDB matches its major version.
- Redis is 6.2.0+ and the ACL user permits `PING` and `INFO server`.

Fresh installations write `database.metrics_raw_retention_days: 8`. The installer retention choice sets only `database.retention_days`, which controls raw NIC metrics and service checks.

Migration creates `configs/notify-config.key`; back it up separately from PostgreSQL.

## Service

```bash
systemctl status dash.service
journalctl -u dash.service -f
systemctl restart dash.service
```

Manual mode runs `/opt/Ithiltir-dash/run_dash.sh`.

After a successful first install, do not rerun the installer. For managed installations at schema `0013` or later, run the update command.

```bash
sudo /opt/Ithiltir-dash/bin/dash update
```

See [Upgrade](./upgrade.md).
