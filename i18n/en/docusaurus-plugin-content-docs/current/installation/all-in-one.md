---
slug: /Install/AllInOne
title: Single-Host Production Deployment
---

# Single-Host Production Deployment

Run one Dash instance, PostgreSQL with TimescaleDB and Redis on the same Linux host. Browsers and nodes reach Dash through Nginx or Caddy. Use only one Dash writer per database.

## System Check

```bash
uname -m
systemctl --version
```

The installer reuses compatible local dependencies. [Install dependencies manually](./requirements.md#preinstall) on offline hosts or when the required package versions are unavailable.

Dash connects to PostgreSQL and Redis over loopback.

```yaml
database:
  host: 127.0.0.1
redis:
  addr: 127.0.0.1:6379
```

## Install Dash

[Download the Linux release](./dash-linux.md) for your architecture. This example uses `amd64`.

```bash
tar -xzf Ithiltir_dash_linux_amd64.tar.gz
cd Ithiltir-dash
sudo bash install_dash_linux.sh --lang en --service-manager=systemd
```

Dash installs under `/opt/Ithiltir-dash/`. Set the public URL and trusted proxies when prompted.

## Public URL

Bind Dash to loopback and set `app.public_url` to the public HTTPS domain root served by the reverse proxy.

```yaml
app:
  listen: "127.0.0.1:8080"
  public_url: "https://dash.example.com"
```

## Local Reverse Proxy

Configure Nginx or Caddy to forward HTTPS requests to `127.0.0.1:8080` using the [reverse proxy examples](./reverse-proxy.md). For Node gRPC or PVE history queries, include the gRPC forwarding rule.

Dash config:

```yaml
http:
  trusted_proxies:
    - 127.0.0.1/32
    - ::1/128
```

Use the [go-live checklist](./production-deployment.md) to verify the public endpoint and node reporting.

## Verify

The installer creates the database user and database, enables the TimescaleDB extension, runs migrations, and starts `dash.service`. A standard release install does not need another manual `migrate` or `systemctl enable --now`.

```bash
systemctl status dash.service
journalctl -u dash.service -n 100 --no-pager
curl -fsS http://127.0.0.1:8080/api/version/
```

## Enroll the First Node

Create a node in the admin console and copy its secret.

Same host:

```bash
curl -fsSL http://127.0.0.1:8080/deploy/linux/install.sh -o install_node.sh
sudo bash install_node.sh 127.0.0.1 8080 '<node-secret>' 3
```

Remote host through the domain HTTPS public address:

```bash
curl -fsSL https://dash.example.com/deploy/linux/install.sh -o install_node.sh
sudo bash install_node.sh dash.example.com 443 '<node-secret>' 3 --net eth0
```

## Retention

Small deployments can use defaults:

```yaml
database:
  retention_days: 45
  traffic_retention_days: 45
```

For 95th percentile billing or cross-month review:

```yaml
database:
  retention_days: 45
  traffic_retention_days: 90
```

`billing` traffic mode writes more 5-minute facts and summary data. If disk is tight, reduce retention first; do not delete TimescaleDB chunks manually.

## Minimal Backup

```bash
pg_dump -Fc -f /root/ithiltir.dump ithiltir
tar -czf /root/ithiltir-dash-config.tgz \
  /opt/Ithiltir-dash/configs/config.local.yaml \
  /opt/Ithiltir-dash/themes \
  /opt/Ithiltir-dash/install_id
```

Back up `/opt/Ithiltir-dash/configs/notify-config.key` separately from the PostgreSQL dump. Notification credentials cannot be restored without the matching key.

Restore flow: [Backup and Restore](../operations/backup-restore.md).
