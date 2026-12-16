---
slug: /Developer/Build
title: Build
---

# Build

## Dash Frontend

```bash
bash scripts/build_frontend.sh --version 0.0.0-dev -o build/frontend/dist
```

`--version` embeds the Dash version so an open browser reloads matching assets after the backend changes. Release packaging passes its resolved Dash version; the development default is `0.0.0-dev`.

Success requires non-empty `dist/index.html` and `dist/theme-bootstrap.js`.

PowerShell:

```powershell
powershell -File scripts/build_frontend.ps1 -Version 0.0.0-dev -OutDir build/frontend/dist
```

## Dash Backend

```bash
go build ./cmd/dash
```

## Dash Release Package

```bash
bash scripts/package.sh \
  --version 0.4.0 \
  --node-version 0.3.0 \
  --with-pve \
  -o release \
  -t linux/amd64 \
  --tar-gz
```

Common options:

| Option | Description |
| --- | --- |
| `-o OUT_DIR` | Output directory, default `release` |
| `--version VERSION` | Inject Dash version |
| `--use-git-tag` | Use the unique tag on the current commit as version |
| `--node-version VERSION` | Bundled Ithiltir-node version |
| `--with-pve` | Bundle matching Linux PVE helpers and their checksum manifest |
| `--node-local` | Use locally built node assets |
| `--release` | Release mode, requires `--use-git-tag` |
| `--zip` | Write a ZIP archive (requires the `zip` command) |
| `--tar-gz` | Write a tar.gz archive |

Each target directory under `<OUT_DIR>/<os>/<arch>/Ithiltir-dash/` contains `bin/dash` and the [legacy upgrade tool](../installation/upgrade.md#legacy-migration) `tools/migrate-legacy` built for that platform. Archives are written directly to `<OUT_DIR>/`.

Dash release packages currently target Linux amd64 and Linux arm64. macOS and Windows deploy assets are for nodes.

Each package writes format-v1 `release.env` with Dash/Node versions, target OS/architecture, and SHA-256 for all Node/runner assets. Only `configs/config.example.yaml` is copied; local config is excluded.

## Ithiltir-node

Build config is in `.goreleaser.yaml`.

Local build:

```bash
./scripts/build.sh --version 0.3.0
```

Release build:

```bash
./scripts/build.sh --use-git-tag --release
```

Windows:

```powershell
.\scripts\build.ps1 -UseGitTag -Release
```

The script installs GoReleaser `v2.17.1` when missing.

## Checks

From the Dash repository root, run the Go tests and frontend checks.

```bash
go test ./...
cd web
bun run lint
bun run typecheck
bun run build
```

For releases, build the target package and verify that the manifest, seven Node and runner assets, frontend entries and install and update scripts exist and are nonempty.

## Docs

Build both languages from the Ithiltir-docs repository root with Node.js 24.

```bash
npm ci
npm run build
```

## PVE Release Assets

The release workflow enables `--with-pve`, as shown in the packaging commands above. Helpers share Node's `--node-version` and use these assets:

| Release asset | Local path |
| --- | --- |
| `Ithiltir-pve-cache-linux-amd64` | `linux/pve_cache_linux_amd64` |
| `Ithiltir-pve-cache-linux-arm64` | `linux/pve_cache_linux_arm64` |

With `--with-pve`, either missing helper fails packaging. `deploy/linux/pve-cache.env` records `format_version=1`, `node_version`, and both helper SHA-256 values; `release.env` v1 still records the seven Node/runner assets. See [Release Conventions](../contributing/releases.md) for release order.
