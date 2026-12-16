---
slug: /Operations/Troubleshooting
title: Troubleshooting
---

# Troubleshooting

## Dash Does Not Start

```bash
journalctl -u dash.service -n 200 --no-pager
```

| Log entry | What to check |
| --- | --- |
| Configuration | File path, `app.listen` and `app.public_url`. The public URL must use the domain root |
| Authentication | Check `auth.jwt_signing_key` and the service variable `monitor_dash_pwd` against the [credential requirements](../configuration/security.md) |
| PostgreSQL | Connectivity, TimescaleDB availability and whether `goose_db_version` matches the binary |
| Notifications | File permissions and whether `notify-config.key` exists and matches the encrypted credentials |
| Redis | Connection, version (6.2.0+) and permission to run `PING` and `INFO server` |

[Check the schema version](../installation/upgrade.md#schema-version). If the log includes `requires tools/migrate-legacy first`, follow the [legacy upgrade procedure](../installation/upgrade.md#legacy-migration). For schemas at `0013` or later that are behind the binary, run the migration below. If the database is newer, use a matching Dash binary.

```bash
env DASH_HOME=/opt/Ithiltir-dash \
  /opt/Ithiltir-dash/bin/dash migrate \
  -config /opt/Ithiltir-dash/configs/config.local.yaml \
  -debug
```

Check Redis separately with `dash check-redis --addr 127.0.0.1:6379`. Add `--password-file <path>` when required; the file must not have a trailing newline. This command does not read the Dash config file.

## Dash Update Requires Recovery

When status contains `recovery_required`, run:

```bash
sudo /opt/Ithiltir-dash/bin/dash update recover
```

Before migration, recovery can restore the old release. After migration starts, recovery completes forward. Do not delete `transaction.env` or `update.block` manually.

## Page Loads but API Fails

Check the reverse proxy:

```bash
curl -i https://dash.example.com/api/version
curl -i https://dash.example.com/theme/runtime.json
curl -I https://dash.example.com/deploy/linux/install.sh
```

If `/` works but `/api` returns 404, the reverse proxy is probably forwarding only the SPA and not backend paths.

A `204` from `/theme/runtime.json` is expected for the default theme with custom CSS disabled. If styles block the controls, use [theme recovery mode](../configuration/themes.md#recovery).

## Node Does Not Come Online

Node service state:

```bash
systemctl status ithiltir-node.service
journalctl -u ithiltir-node.service -n 200 --no-pager
```

Check target config:

```bash
/var/lib/ithiltir-node/current/ithiltir-node report list
```

Check Dash report endpoint reachability:

```bash
curl -i https://dash.example.com/api/node/identity -H 'X-Node-Secret: <secret>' -d '{}'
```

If the identity request fails, check the secret, connectivity to `app.public_url` and proxy rules for `/api/node/*`. For TLS errors, check the certificate and system clock. If identity succeeds, verify that `report list` shows the target path `/api/node/metrics`.

## `/metrics` Returns 503

Local mode may return `503` before the first successful sample. Wait one collection interval.

```bash
./node local 127.0.0.1 9100 --debug
curl http://127.0.0.1:9100/metrics
curl http://127.0.0.1:9100/static
```

## Historical Metrics Are Missing

Check:

- Whether the user is logged in.
- Whether `history_guest_access_mode` is `by_node`.
- Whether node `is_guest_visible` is true.
- Whether the node already has historical data.

## Daily Traffic API Returns 409

`/api/statistics/traffic/daily` requires:

```text
usage_mode=billing
```

Otherwise it returns:

```json
{ "code": "traffic_daily_requires_billing", "message": "daily traffic requires billing mode" }
```

Manual traffic rebuild also requires Billing; Lite returns `traffic_rebuild_requires_billing`. Rebuild state resets to `idle` after Dash restart.

## P95 Is null

P95 fields have values only when `p95_status=available`. Common states:

- `disabled`: P95 is disabled for the node.
- `lite_mode`: global traffic mode is not `billing`.
- `insufficient_samples`: not enough samples.
- `snapshot_without_p95`: the monthly snapshot has no P95 value.

## Windows Node Does Not Update

Confirm the service starts the runner:

```powershell
Get-Service ithiltir-node
```

Running `ithiltir-node.exe push` directly does not apply updates. The runner sets `ITHILTIR_NODE_RUNNER=1` and replaces the binary.

## Notification Channel Cannot Be Edited

An invalid stored channel remains listed with `config=null` and can only be deleted and recreated. If Dash itself cannot start, restore the `configs/notify-config.key` that matches the PostgreSQL backup; never overwrite it with a new key.
