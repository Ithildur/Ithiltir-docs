---
slug: /Install
title: Install Overview
---

# Install Overview

For one host, [run Node locally](../components/node/local.md). For a central dashboard, install a single Dash instance first, then copy the deployment command for each node from the admin console.

## Choose an Installation Path

| Goal | Guide |
| --- | --- |
| Connect your first Linux node | [Quick start](../get-started/quick-start.md) |
| Run Dash, PostgreSQL, TimescaleDB and Redis on one host | [Single-host deployment](./all-in-one.md) · [Production checklist](./production-deployment.md) |
| Pin a release or manage the service manually | [Requirements](./requirements.md) · [Install Dash](./dash-linux.md) |
| Update an existing installation | [Upgrade Dash](./upgrade.md) |
| Develop locally | [Run from source](../guides/source-development.md) |

## Public Paths

Set `app.public_url` to an HTTPS root URL such as `https://dash.example.com`. Use [Nginx or Caddy](./reverse-proxy.md) to forward `/`, `/api`, `/theme` and `/deploy` to Dash on the same origin. Path prefixes such as `/dash` are unsupported.

Nodes download scripts and binaries from `/deploy`, send metrics to `/api/node/metrics` and report host information to `/api/node/static`. Nodes initiate the connection. Dash needs no inbound access to them.

## Connect nodes

Choose the installer for [Linux](./node-linux.md), [macOS](./node-macos.md) or [Windows](./node-windows.md). Use a separate secret per host when [enrolling multiple nodes](./node-rollout.md). To collect Proxmox VE guest data, also configure [PVE monitoring](./pve.md).
