---
slug: /Guides/ThemeAuthoring
---

# 主题开发

Tide 将默认的翻转卡片换成节点列表，点击详情时打开侧边抽屉。只需两个源文件和与目标站点同版本的 Dash，可直接在本地打包。

## 创建两个文件

新建 `tide/` 目录。在 `tide/theme.json` 中设置主题 ID、版本和布局。若只需调整颜色，可将整个 `layout` 对象的值改成 `{}`。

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

把下列样式保存为 `tide/tokens.css`。`:root` 同时作用于明暗两种模式，`:root.dark` 只覆盖深色模式的差异。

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

## 在工作台试用

在自己的 Dash 站点访问 `/theme-studio`，无需登录。点击 **打开文件**，同时选择上述两个文件，切换到 **仪表盘**。检查摘要条、节点搜索和详情抽屉，再切换明暗模式。

| 想要的效果 | 修改 `layout.dashboard.nodes` |
| --- | --- |
| 列表内展开 | 将 `details` 改为 `expand` |
| 表格与弹窗 | 设置 `view` 为 `table`，`details` 为 `modal` |
| 恢复翻转卡片 | 设置 `view` 为 `grid`，`details` 为 `flip` |

也可从内置的两个示例开始。[Frost](https://github.com/Ithildur/Ithiltir/tree/main/web/src/theme/starter) 使用卡片和原地展开。[Operator](https://github.com/Ithildur/Ithiltir/tree/main/internal/theme/builtin/operator) 使用表格和抽屉，工作台提供的副本 ID 为 `operator-custom`。

工作台按示例分别保留草稿。编辑内容和本地图片留在当前标签页，刷新或关闭前请逐个下载修改过的文件。预览使用示例数据，最终校验由打包命令执行。

## 调整组件和背景

可选的 `tide/recipes.css` 可以覆盖卡片、输入框等组件的[公开变量](https://github.com/Ithildur/Ithiltir/blob/main/docs/theme-variables.md)。以下代码调整卡片圆角、页面最大宽度和输入框焦点色。

```css
:root {
  --card-radius: 12px;
  --dashboard-max-width: 88rem;
  --input-focus: var(--theme-fg-accent);
}
```

如需背景图，把文件放在 `tide/assets/sky.webp`，在 `tokens.css` 的 `:root` 内添加 `--theme-page-image: theme-asset("sky.webp");`。在工作台预览时，连同源文件一起选中图片。包内图片对外公开。

## 打包与验证

在 `tide/` 的上级目录运行命令。可将使用示例数据的仪表盘截图保存为 `tide/preview.png`，作为管理页缩略图。

```sh
dash pack-theme -src ./tide -out ./tide.zip
```

在测试站点的 **系统设置 → 皮肤** 上传 `tide.zip`，点击 **应用皮肤**。检查桌面端和手机端的布局、搜索、详情及键盘操作。若视图与预览不同，先把个人节点布局恢复为 **跟随主题**。

同 ID 上传会替换旧包。另存主题时，应先修改 `id`。全部字段、资源限制和旧包迁移见[主题包格式](../reference/theme-package.md)。全站 CSS 和恢复模式见[主题配置](../configuration/themes.md)。
