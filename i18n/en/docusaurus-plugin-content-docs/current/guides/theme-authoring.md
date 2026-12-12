---
slug: /Guides/ThemeAuthoring
title: Theme Development
---

# Theme Development

Tide replaces the default flip cards with a list. Opening a node shows its details in a side drawer. You need two files and the same version of Dash as your target site.

## Create the source files

Create a directory named `tide/`. Save the manifest below as `tide/theme.json`. To keep the default layout and change only colors, replace the value of `layout` with `{}`.

```json
{
  "format_version": 2,
  "id": "tide",
  "name": "Tide",
  "version": "1.0.0",
  "layout": {
    "dashboard": {
      "summary": "strip",
      "nodes": {
        "view": "list",
        "details": "drawer"
      }
    }
  }
}
```

Save these styles as `tide/tokens.css`. The `:root` block applies in both modes. Use `:root.dark` for dark mode overrides.

```css
:root {
  --theme-page-bg: #eef6f6;
  --theme-fg-accent: #036b70;
}
:root.dark {
  --theme-page-bg: #101d24;
  --theme-fg-accent: #65dcd2;
}
```

## Try the layout in the studio

Open `/theme-studio` on your Dash site. No sign-in is required. Select **Open files** and choose both files together. Switch to **Dashboard** to try the summary strip, node search and details drawer. Check both light and dark modes.

| Goal | Edit `layout.dashboard.nodes` |
| --- | --- |
| Expand a row in place | Change `details` to `expand` |
| Show a table with a dialog | Set `view` to `table` and `details` to `modal` |
| Restore flip cards | Set `view` to `grid` and `details` to `flip` |

You can also start from [Frost](https://github.com/Ithildur/Ithiltir/tree/main/web/src/theme/starter) for cards with inline details, or [Operator](https://github.com/Ithildur/Ithiltir/tree/main/internal/theme/builtin/operator) for a table with a drawer. The studio gives the editable Operator copy the ID `operator-custom`.

Each example has its own draft. Edits and local images stay in the current tab. Download each edited file before refreshing or closing the tab. The preview uses sample data. The packer performs final validation.

## Customize components and backgrounds

Use the optional `tide/recipes.css` to override [component properties](https://github.com/Ithildur/Ithiltir/blob/main/docs/theme-variables.md). This example adjusts card corners, page width and the input focus color.

```css
:root {
  --card-radius: 12px;
  --dashboard-max-width: 88rem;
  --input-focus: var(--theme-fg-accent);
}
```

For a background image, add `tide/assets/sky.webp` and put `--theme-page-image: theme-asset("sky.webp");` inside the `:root` block in `tokens.css`. Open the image together with the source files to preview it. Installed images are public.

## Package and verify

Run the command from the parent directory of `tide/`. To include an admin thumbnail, save a dashboard screenshot with sample data as `tide/preview.png` before packing.

```sh
dash pack-theme -src ./tide -out ./tide.zip
```

Upload `tide.zip` in **System Settings → Skins** on a test site and select **Apply skin**. Check layout, search, details and keyboard access on desktop and mobile. If the layout differs from the preview, reset personal node layout preferences to **Default**.

Uploading the same ID replaces the previous package. Change `id` first to create a separate theme. See [Theme Package](../reference/theme-package.md) for options, limits and migration, or [Themes](../configuration/themes.md) for site-wide CSS and recovery.
