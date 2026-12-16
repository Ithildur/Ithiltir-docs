---
slug: /Dash/Commands
title: Dash Commands
---

# Dash Commands

## Start

```bash
/opt/Ithiltir-dash/bin/dash -config /opt/Ithiltir-dash/configs/config.local.yaml
```

Common options:

| Option | Description |
| --- | --- |
| `-debug` | Enable debug logs and print redacted config |
| `--no-redis` | Skip Redis config/connection; use process memory for sessions and frontend cache |

`--no-redis` does not change the persistence boundary. Metrics history, nodes, alert rules, and system settings remain in PostgreSQL.

## Migrate

```bash
env DASH_HOME=/opt/Ithiltir-dash /opt/Ithiltir-dash/bin/dash migrate -config /opt/Ithiltir-dash/configs/config.local.yaml
```

An empty database starts at `0013`. For existing schemas below `0013`, run the [legacy upgrade](../../installation/upgrade.md#legacy-migration) first. `dash migrate` applies forward migrations, synchronizes TimescaleDB retention policies and skips Redis configuration. Keep `DASH_HOME` set to the original installation directory so Dash can find the notification key.

## Redis Check

```bash
dash check-redis --addr <host:port> [--password-file path]
```

The password file must contain only the password, without a trailing newline.

## Linux Update

```text
dash update [--check] [--test] [-y|--yes] [--lang zh|en] [--service-manager auto|systemd|none]
dash update reinstall [same options]
dash update recover
```

## Pack Theme

```bash
/opt/Ithiltir-dash/bin/dash pack-theme -src ./theme -out theme.zip
```

## Version

```bash
/opt/Ithiltir-dash/bin/dash --version
/opt/Ithiltir-dash/bin/dash update --node-version
```

The first command prints the Dash version. The second prints the bundled Ithiltir-node version for package validation.
