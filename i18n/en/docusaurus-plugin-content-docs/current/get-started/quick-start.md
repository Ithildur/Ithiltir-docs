---
slug: /QuickStart
title: Quick Start
---

# Quick Start

Use a [supported Linux host](../installation/requirements.md) with systemd and administrator access. The node must be able to reach Dash. For a single machine, you can [run Node locally](../components/node/local.md) without Dash.

## 1. Install Dash

### Download the release {/* #1-download-the-dash-package */}

For a fresh install, download the latest stable release. Use `amd64` for x86_64 or set `ARCH=arm64` for ARM64. For an existing installation, follow the [upgrade instructions](../installation/upgrade.md).

```bash
ARCH=amd64
curl -fL -o "Ithiltir_dash_linux_${ARCH}.tar.gz" \
  "https://github.com/Ithildur/Ithiltir/releases/latest/download/Ithiltir_dash_linux_${ARCH}.tar.gz"
```

### Run the installer {/* #2-extract-and-install-dash */}

```bash
tar -xzf "Ithiltir_dash_linux_${ARCH}.tar.gz"
cd Ithiltir-dash
sudo bash install_dash_linux.sh --lang en --service-manager=systemd
```

The installer checks PostgreSQL, TimescaleDB and Redis and runs database migrations. Set the admin password and `app.public_url` when prompted.

In production, use an HTTPS root URL such as `https://dash.example.com` and [configure Nginx or Caddy](../installation/reverse-proxy.md) to proxy requests to Dash. Reserve `http://IP:port` for local or temporary internal testing.

## 2. Connect your first node

### Create the node in Dash {/* #3-create-a-node */}

Sign in at `https://dash.example.com/login` with the admin password. Create a node in the admin console and copy the deployment command for its operating system. The command contains that node’s secret.

### Run the installer on the node {/* #4-install-the-linux-node */}

Run the command on the monitored host. In this [Linux example](../installation/node-linux.md), replace the domain and `<node-secret>` with your own values.

```bash
curl -fsSL https://dash.example.com/deploy/linux/install.sh -o install_node.sh
sudo bash install_node.sh dash.example.com 443 '<node-secret>' --require-https
```

Node sends metrics to `/api/node/metrics` by default. For other platforms, see [macOS](../installation/node-macos.md) or [Windows](../installation/node-windows.md).

## 3. Verify reporting {/* #5-verify */}

Find the node on the dashboard. It should be online with CPU and memory readings. If it stays offline and the node uses systemd, check its service and logs.

```bash
systemctl status ithiltir-node
journalctl -u ithiltir-node -f
```

[Troubleshoot reporting](../operations/troubleshooting.md) · [Production checklist](../installation/production-deployment.md) · [Configure Dash](../configuration/dash.md)

## Other installation options {/* #source-quick-check */}

[Install a specific version](../installation/dash-linux.md#install) · [Run from source](../guides/source-development.md)
