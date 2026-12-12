---
slug: /Config/Themes
title: Themes
---

# Themes

Administrators choose the site theme in **System Settings → Skins**. Visitors can set the color mode and node layout in their own browser. See [Theme Development](../guides/theme-authoring.md) to create a package.

## Site branding

Open **System Settings → Site Brand** to change the logo, page title, or topbar text. Dash uses the logo in the header, on the sign-in page, and as the browser tab icon. Edit **Topbar Text** to rename the site independently of the image.

Upload an SVG, PNG, JPG, GIF, WebP, or ICO up to 512 KiB and save your changes. To restore the built-in logo, choose **Reset** next to the preview and save.

## Install and switch

1. Select **Choose package** to upload a [v2 ZIP](../reference/theme-package.md). Click its thumbnail to enlarge the preview.
2. Select **Apply skin**. Dash saves the ID in PostgreSQL. Newly opened pages use the selected theme.
3. To update a theme, upload a package with the same ID. Failed validation leaves the existing package in place. Replacing the active package reloads its layout and styles in the admin page. Refresh other open pages to see the update.
4. Switch away from a custom theme before deleting it. The default theme and built-in Operator cannot be deleted.

Custom packages live in `$DASH_HOME/themes/<id>/`. The default Linux directory is `/opt/Ithiltir-dash/themes`. Back up the entire directory including hidden files, along with PostgreSQL. Keep the original source files because installed image names include a content digest.

## Visitor preferences

The `theme` cookie stores the color mode. Open **Node layout** in the desktop header or mobile settings to override the view and details independently. Choose **Default** to clear an override. Flipping is available only in grid view.

## Custom CSS

Open **System Settings → Skins → Custom CSS** to edit and preview rules. Enable the stylesheet for all visitors and save. Dash loads it after the package styles. The setting persists across theme changes in `$DASH_HOME/themes/.overrides.json`. CSS is limited to 128 KiB.

This rule changes the radius of the dashboard summary.

```css
[data-page="dashboard"] [data-slot="summary"] {
  --card-radius: 12px;
}
```

Enable only trusted CSS. Rules are public and can request external images or hide login and admin controls. Recheck selectors that depend on DOM structure or Tailwind classes after upgrades.

## Recovery

If a stylesheet blocks the controls, open this path directly on your Dash site.

```text
/admin?tab=system&system_tab=themes&safe-theme=1
```

Recovery mode bypasses both stylesheets and the package layout for this page. It preserves the saved selection. Disable the problematic CSS or switch to the default theme, save, then exit recovery mode.

| Symptom | Action |
| --- | --- |
| Package marked `missing` or `broken` | Dash keeps the selected ID and uses the default theme. Upload a valid package with the same ID or select another theme. |
| The previous theme remains visible after saving | Reload the theme or refresh the page. No further upload is needed. |
| `/theme/runtime.json` returns `503` | Check the Dash logs, theme directory permissions and custom CSS file. |
