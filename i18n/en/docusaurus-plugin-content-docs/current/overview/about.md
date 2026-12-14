---
slug: /About
title: About Ithiltir
---

# About Ithiltir

Ithiltir monitors Linux, macOS and Windows hosts. Ithiltir-node collects metrics on each host and can serve a local dashboard or send the data to Ithiltir Dash.

## Components

- **One host.** [Run Node locally](../components/node/local.md) and open `http://127.0.0.1:9100/`. This requires neither Dash nor a database.
- **Multiple hosts.** [Install Dash and connect a node](../get-started/quick-start.md) to search hosts, filter by group and view history and [uptime](../components/dash/index.md). Nodes initiate connections to Dash.

## Capabilities

- [Monitor Proxmox VE](../installation/pve.md) hosts and virtual machines.
- Configure [alerts](../configuration/alerts.md) and [notifications](../configuration/notifications.md) for offline nodes, RAID failures and SMART health issues.
- Track [monthly traffic and 95th percentile bandwidth](../configuration/traffic.md).
- Control [guest access](../configuration/access.md) and customize [branding and themes](../configuration/themes.md).

## Deployment model

Dash runs as a single instance. PostgreSQL and TimescaleDB store settings and historical metrics. Redis holds sessions and dashboard caches by default. See [requirements](../installation/requirements.md) and [architecture](./architecture.md).
