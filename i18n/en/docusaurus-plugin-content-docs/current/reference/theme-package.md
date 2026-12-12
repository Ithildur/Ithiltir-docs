---
slug: /Reference/ThemePackage
title: Theme Package
---

# Theme Package Format

Dash accepts v2 ZIP files only. Put `theme.json` and `tokens.css` directly at the archive root. Omit the enclosing directory. See [Theme Development](../guides/theme-authoring.md) for a complete example.

| Path | Contents and limits |
| --- | --- |
| `theme.json` | Required. One UTF-8 JSON object, up to 64 KiB |
| `tokens.css` | Required. At least one custom property |
| `recipes.css` | Optional component properties |
| `assets/` | Optional PNG, JPEG or WebP images, up to 5 MiB each and 1–4096 pixels per axis |
| `preview.png` | Optional, fully decodable PNG, 1–4096 pixels per axis |
| `README.md` | Optional UTF-8 text, up to 256 KiB |

The ZIP allows up to 32 entries, 20 MiB compressed, 50 MiB extracted and 20 MiB per file. Unknown files, symlinks, duplicate files and subdirectories under `assets/` are rejected.

## Manifest fields

```json
{
  "format_version": 2,
  "id": "tide",
  "name": "Tide",
  "version": "1.0.0",
  "layout": {}
}
```

- `format_version` must be the number `2`. Authors set the nonempty release string in `version`.
- `id` must match `[a-z0-9][a-z0-9_-]{0,63}`. The ID `default` and all built-in IDs are reserved.
- Required `name` and `version` allow 128 and 64 Unicode characters respectively. Optional `author` and `description` allow 128 and 2000. Text fields reject control characters. Unknown fields are rejected.
- `layout` must be an object. An empty object selects the default layout. The table omits the `layout.` prefix.

## Layout options

| Field | Options | Default |
| --- | --- | --- |
| `admin.navigation` | `sidebar`, `topbar` | `sidebar` |
| `admin.frame` | `layered`, `flat` | `layered` |
| `dashboard.navigation` | `topbar`, `floating`, `sidebar` | `topbar` |
| `dashboard.width` | `contained`, `fluid` | `contained` |
| `dashboard.summary` | `cards`, `strip`, `hidden` | `cards` |
| `dashboard.density` | `comfortable`, `compact` | `comfortable` |
| `dashboard.nodes.view` | `grid`, `list`, `table` | `grid` |
| `dashboard.nodes.details` | `flip`, `expand`, `drawer`, `modal`, `page` | Grid `flip`, otherwise `expand` |
| `dashboard.nodes.metrics` | `ring`, `bar`, `number`, `trend` | Grid `ring`, otherwise `bar` |

- `dashboard.regions` orders the page. Keep `nodes`. Omit `summary` to hide it. Add `group-filter` to place the filter separately. Otherwise it stays with the summary or above the nodes when the summary is hidden.
- `dashboard.nodes.regions` orders card sections, list fields and table columns. Keep `identity`. Other regions can be omitted. Default page order is `summary`, `nodes`. Default node order is `identity`, `metrics`, `network`, `load`, `uptime`, `actions`. Unknown or duplicate regions and `flip` outside a grid fail package validation.
- `page` opens a visible node at `/?node=<id>`. The `trend` chart retains the last 24 distinct sample times while mounted. It resets on remount or reload.
- Set `--dashboard-max-width` in `recipes.css` to customize the contained width. On narrow screens a sidebar becomes a top bar and table fields stack per node.
- Visitors can override the view and details independently in **Node layout** on desktop or **Settings** on mobile. Choose **Default** to reset either choice. Studio previews ignore personal preferences.

## CSS and assets

Both stylesheets must be UTF-8. Each allows up to 1 MiB and 1024 declarations. Names allow 128 bytes and values allow 4096 Unicode characters. Declare custom properties only under `:root` and `:root.dark`.

- `tokens.css` accepts `--theme-*`, `--skin-font-sans`, `--radius-panel`, `--radius-control`, `--shadow-panel` and `--surface-blur`. Prefix private properties with `--local-*`.
- `recipes.css` accepts only [documented component properties](https://github.com/Ithildur/Ithiltir/blob/main/docs/theme-variables.md#recipescss).
- Image names must match `[a-z0-9][a-z0-9_-]{0,95}\.(png|jpg|jpeg|webp)`. Contents must match the extension. Reference `assets/sky.webp` with `theme-asset("sky.webp")`. Missing images fail packaging.
- [Allowed functions](https://github.com/Ithildur/Ithiltir/blob/main/internal/theme/css.go) include `var()`, colors, gradients, math and filters. Ordinary declarations, nested rules, arbitrary selectors, at-rules, `!important`, `url()`, remote assets and scripts are unsupported.

## Migration

Only v2 is supported. In older manifests, rename `skin` to `layout` and `admin.shell` to `admin.navigation` inside it. For v1 packages, also set `"format_version": 2`, remove `[data-theme=…]` from selectors and move component properties to `recipes.css`. Repack and upload with the original ID. An unmigrated active package is marked broken and falls back to the default. Dash leaves old files on disk.

See [Themes](../configuration/themes.md) for upload and recovery.
