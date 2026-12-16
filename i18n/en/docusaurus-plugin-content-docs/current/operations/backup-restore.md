---
slug: /Operations/BackupRestore
title: Backup and Restore
---

# Backup and Restore

Back up PostgreSQL and Dash config before upgrades, migration work, and storage changes.

## Backup

Replace `ithiltir` with your database name. The archive includes the entire `themes/` directory, including `.overrides.json` for site-wide CSS.

```bash
stamp=$(date +%Y%m%d%H%M%S)
pg_dump -Fc -d ithiltir -f "ithiltir-$stamp.dump"
tar -C /opt/Ithiltir-dash -czf "ithiltir-config-$stamp.tar.gz" \
  configs/config.local.yaml themes install_id
```

Store the 32-byte encryption key at `/opt/Ithiltir-dash/configs/notify-config.key` separately from the database backup. Without the matching key, you cannot recover Telegram, SMTP or webhook credentials.

Back up the reporting configuration on Linux or macOS.

```bash
cp /var/lib/ithiltir-node/report.yaml ./report.yaml.bak
```

Windows:

```powershell
Copy-Item "$env:ProgramData\Ithiltir-node\report.yaml" .\report.yaml.bak
```

Redis is optional for backup. Redis loss affects sessions and frontend caches. Persistent config, open alert events, notification outbox rows, traffic materialization progress, and history are in PostgreSQL.

## Restore Dash

Install a compatible release and run `systemctl stop dash.service`. Extract the configuration archive into an empty directory. Place the matching `notify-config.key` there and restore the files. If the backup predates `0011` and no key had been created, skip the two commands involving the key.

```bash
cp configs/config.local.yaml /opt/Ithiltir-dash/configs/config.local.yaml
cp notify-config.key /opt/Ithiltir-dash/configs/notify-config.key
cp -a themes/. /opt/Ithiltir-dash/themes/
cp install_id /opt/Ithiltir-dash/install_id
chmod 0600 /opt/Ithiltir-dash/configs/config.local.yaml
chmod 0600 /opt/Ithiltir-dash/configs/notify-config.key
```

Restore to an empty database. Replace `ithiltir` and `YYYYMMDDhhmmss` with the target database name and backup timestamp. Run migrations before starting Dash.

```bash
pg_restore -d ithiltir ithiltir-YYYYMMDDhhmmss.dump
```

[Check the restored schema version](../installation/upgrade.md#schema-version). For `0001`–`0012`, use the [legacy migration tool](../installation/upgrade.md#legacy-migration) to reach `0013` and back up any newly generated key. Complete the remaining migrations with the new Dash.

```bash
env DASH_HOME=/opt/Ithiltir-dash /opt/Ithiltir-dash/bin/dash migrate -config /opt/Ithiltir-dash/configs/config.local.yaml
systemctl start dash.service
```

If `install_id` changes, existing node configs can still report with their configured target and secret. Running `report install` against the new Dash writes the new `server_install_id`.

## Restore Node Config

Linux/macOS:

```bash
install -m 0600 report.yaml.bak /var/lib/ithiltir-node/report.yaml
systemctl restart ithiltir-node.service
```

macOS uses launchd restart commands instead of systemd.

Windows:

```powershell
Copy-Item .\report.yaml.bak "$env:ProgramData\Ithiltir-node\report.yaml" -Force
Restart-Service ithiltir-node
```

## Upgrade Backup

Back up the database and files before an upgrade and check the [migration requirements](../installation/upgrade.md). The updater does not back up PostgreSQL. Dash requires an exact schema match at startup.
