---
slug: /Reference/ThemePackage
---

# 主题包格式

Dash 仅支持 v2 ZIP。`theme.json` 和 `tokens.css` 必须位于压缩包根目录。[主题开发](../guides/theme-authoring.md)提供了可直接打包的示例。

| 路径 | 内容与限制 |
| --- | --- |
| `theme.json` | 必填，单个 UTF-8 JSON 对象，最多 64 KiB |
| `tokens.css` | 必填，至少一条自定义属性声明 |
| `recipes.css` | 可选，组件样式变量 |
| `assets/` | 可选，PNG、JPEG、WebP，单张最多 5 MiB，宽高各 1–4096 像素 |
| `preview.png` | 可选，可完整解码的 PNG，宽高各 1–4096 像素 |
| `README.md` | 可选，UTF-8，最多 256 KiB |

ZIP 最多 32 个条目，压缩包上限 20 MiB，解压总量上限 50 MiB，单文件上限 20 MiB。拒绝未知文件、符号链接、重复文件和 `assets/` 下的子目录。

## 清单字段

```json
{
  "format_version": 2,
  "id": "tide",
  "name": "Tide",
  "version": "1.0.0",
  "layout": {}
}
```

- `format_version` 必须为数字 `2`。`version` 是作者维护的非空版本字符串。
- `id` 匹配 `[a-z0-9][a-z0-9_-]{0,63}`，不得使用 `default` 或内置主题 ID。
- `name` 和 `version` 必填，分别限 128 和 64 个 Unicode 字符。`author` 和 `description` 可选，分别限 128 和 2000 个字符。文本不允许控制字符，清单拒绝未知字段。
- `layout` 必须是对象。空对象使用默认布局。下表省略 `layout.` 前缀。

## 布局选项

| 字段 | 可选值 | 默认值 |
| --- | --- | --- |
| `admin.navigation` | `sidebar`, `topbar` | `sidebar` |
| `admin.frame` | `layered`, `flat` | `layered` |
| `dashboard.navigation` | `topbar`, `floating`, `sidebar` | `topbar` |
| `dashboard.width` | `contained`, `fluid` | `contained` |
| `dashboard.summary` | `cards`, `strip`, `hidden` | `cards` |
| `dashboard.density` | `comfortable`, `compact` | `comfortable` |
| `dashboard.nodes.view` | `grid`, `list`, `table` | `grid` |
| `dashboard.nodes.details` | `flip`, `expand`, `drawer`, `modal`, `page` | 网格 `flip`, 其他 `expand` |
| `dashboard.nodes.metrics` | `ring`, `bar`, `number`, `trend` | 网格 `ring`, 其他 `bar` |

- `dashboard.regions` 按数组顺序排列页面，必须有 `nodes`。省略 `summary` 可隐藏摘要。加入 `group-filter` 可单独摆放分组筛选。默认随摘要显示，隐藏摘要时移至节点上方。
- `dashboard.nodes.regions` 按顺序控制卡片内容、列表字段和表格列，必须有 `identity`。可省略其他区域。默认页面顺序为 `summary`、`nodes`，节点内容顺序为 `identity`、`metrics`、`network`、`load`、`uptime`、`actions`。未知区域、重复区域以及在非网格中指定 `flip` 都会导致打包失败。
- `page` 使用 `/?node=<id>` 显示当前可见的节点。`trend` 只记录组件挂载期间最近 24 次不同时间的采样。刷新页面或重新挂载后重新开始。
- 在 `recipes.css` 用 `--dashboard-max-width` 调整 `contained` 宽度。窄屏下侧栏收为顶栏，表格按节点分行。
- 仪表盘和主题工作台都使用主题清单中的 `layout.dashboard.nodes.view` 和 `layout.dashboard.nodes.details`。

## CSS 与资源

两份 CSS 均使用 UTF-8，每份最多 1 MiB、1024 条声明。属性名最多 128 字节，值最多 4096 个 Unicode 字符。只在 `:root` 和 `:root.dark` 中声明自定义属性。

- `tokens.css` 支持 `--theme-*`、`--skin-font-sans`、`--radius-panel`、`--radius-control`、`--shadow-panel` 和 `--surface-blur`。私有变量使用 `--local-*`。
- `recipes.css` 只接受[变量表](https://github.com/Ithildur/Ithiltir/blob/main/docs/theme-variables.md#recipescss)列出的组件属性。
- 图片文件名匹配 `[a-z0-9][a-z0-9_-]{0,95}\.(png|jpg|jpeg|webp)`，扩展名与内容必须一致。使用 `theme-asset("sky.webp")` 引用 `assets/sky.webp`。缺少图片会导致打包失败。
- 支持 `var()`、颜色、渐变、数学和滤镜等[允许的函数](https://github.com/Ithildur/Ithiltir/blob/main/internal/theme/css.go)。不支持普通属性、嵌套规则、任意选择器、at-rule、`!important`、`url()`、远程资源和脚本。

## 迁移旧包

只支持 v2。旧清单将 `skin` 改为 `layout`，其中的 `admin.shell` 改为 `admin.navigation`。v1 包还需添加 `"format_version": 2`，去掉选择器上的 `[data-theme=…]`，把组件变量移至 `recipes.css`。用原 ID 重新打包上传。未迁移的已选主题会显示为损坏，页面回退到默认主题。服务不会自动删除旧文件。

上传和恢复操作见[主题配置](../configuration/themes.md)。
