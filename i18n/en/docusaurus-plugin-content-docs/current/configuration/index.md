---
slug: /Config
title: Config Overview
---

# Config Overview

## Dash Startup Config

Set the listen address, public URL, database, Redis, JWT signing key, logs, time zone and trusted proxies in [Dash YAML](./dash.md) or [environment variables](./environment.md). Restart Dash to apply changes.

Changing `app.public_url` updates newly generated deployment commands. Existing nodes keep reporting to the old address until you update their targets.

## Runtime Settings

Use the admin console or API to change these settings without restarting Dash.

| Setting | Options |
| --- | --- |
| [Access control](./access.md) | Nodes, statistics and uptime visible to guests |
| [Traffic](./traffic.md) | Billing mode, direction, billing cycle and P95 |
| [Alerts](./alerts.md) | Conditions, nodes and groups |
| [Notifications](./notifications.md) | Destinations and delivery methods |
| [Themes](./themes.md) | Branding, site theme and custom CSS |

Dash stores settings and the active theme ID in PostgreSQL. Custom packages and site-wide CSS live in `$DASH_HOME/themes/`.

## Node Config

The installer or [Node CLI](../reference/node-cli.md) writes the target URL, secret and Dash installation ID to `report.yaml` on the node. See the [example file](../installation/node-rollout.md) and [reporting protocol](../reference/node-protocol.md).
