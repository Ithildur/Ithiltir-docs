---
slug: /Guides/SourceDevelopment
title: Source Development
---

# Source Development

Use Go 1.27.3+ for Dash and Bun 1.3.11 for the frontend. PostgreSQL 18 is the development baseline. CI also tests 16 and 17. Install the TimescaleDB extension built for your PostgreSQL major version. Redis 6.2.0+ is the default. For local development you can use `--no-redis`.

## Run Dash from Source

Copy the configuration template in the Dash repository root. Set an admin password of at least eight visible ASCII characters without whitespace.

```bash
cp configs/config.example.yaml config.local.yaml
export monitor_dash_pwd='<password>'
```

Edit `config.local.yaml`. Check `app.listen`, `app.public_url`, database connection settings and `redis.addr`. Use a root URL for the public address and at least 32 bytes without surrounding whitespace for `auth.jwt_signing_key`. See [Dash configuration](../configuration/dash.md) for all fields.

Run migrations and start Dash.

```bash
go run ./cmd/dash migrate -config config.local.yaml
go run ./cmd/dash -debug
```

To start without Redis, use this command after migration.

```bash
go run ./cmd/dash -debug --no-redis
```

With `--no-redis`, admin sessions and frontend caches are process-local and disappear on restart. Alert pending/cooldown state and MTProto login state are process-local in both modes; open alert events and notification outbox rows persist in PostgreSQL.

## Frontend development

```bash
cd web
bun install --frozen-lockfile
FRONT_TEST_API=http://127.0.0.1:8080 bun run dev
```

The Vite development server proxies only `/api` and `/theme`. Frontend code still uses same-origin relative paths.

## Run Node from Source

Local mode:

```bash
./node local 0.0.0.0 9100
```

Push mode:

```bash
./node report install https://dash.example.com/api/node/metrics '<node-secret>'
./node push 3
```

Select interfaces:

```bash
./node push 3 --net eth0,eth1
```

Require HTTPS:

```bash
./node report install https://dash.example.com/api/node/metrics '<node-secret>' --require-https
./node push 3 --require-https
```

## Build Release Packages

See [Build](./build.md) for Dash and Ithiltir-node packaging commands. For manual deployments, configure service units, log rotation, a reverse proxy, TLS and backups.
