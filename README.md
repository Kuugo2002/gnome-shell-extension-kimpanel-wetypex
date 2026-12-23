# WeTypeX Input Method Panel

为 GNOME Shell 提供基于 KDE Kimpanel 协议的输入法面板，并适配 [fcitx5-wetypex](https://github.com/panxuc/fcitx5-wetypex) 的候选框皮肤。

基于 [wengxt/gnome-shell-extension-kimpanel](https://github.com/wengxt/gnome-shell-extension-kimpanel) 修改。扩展负责候选框和输入法菜单的显示，输入功能由 Fcitx 等输入法框架提供。

## 功能

- 内置 WeTypeX 浅色、深色皮肤，默认跟随 GNOME 系统明暗设置。
- 支持固定浅色、固定深色，或切回 GNOME 原生外观。
- 支持从自定义目录加载 Fcitx Classic UI 的 `theme.conf` 和图片资源。
- 适配候选高亮、候选序号颜色与大小、面板背景、间距和输入法菜单配色。
- 保留字体和横向／纵向候选列表设置，新增皮肤选项的简体中文翻译。

## 兼容范围

- 当前声明支持 **GNOME Shell 51**，其他版本尚未验证。
- 需要已安装并正常工作的输入法框架，以及 Kimpanel 协议支持。
- 本项目不是输入法引擎，不包含 WeTypeX 输入核心、词库或账户功能。

本扩展使用独立 UUID `kimpanel-wetypex@kuugo2002.github.io`，上游 Input Method Panel 的更新不会覆盖它。两者共用输入法面板服务和设置路径，请勿同时启用。

## 安装

如果之前安装了上游扩展或使用旧 UUID 的本项目版本，请先禁用旧版，再安装新版。已有设置会保留。

```bash
gnome-extensions disable kimpanel@kde.org
```

### 从扩展包安装

如果已有构建好的 `kimpanel-wetypex@kuugo2002.github.io.zip`，在终端运行（替换为实际文件路径）：

```bash
gnome-extensions install --force /path/to/kimpanel-wetypex@kuugo2002.github.io.zip
```

注销并重新登录后，启用扩展：

```bash
gnome-extensions enable kimpanel-wetypex@kuugo2002.github.io
```

### 从源码构建

安装构建依赖：`cmake`、`make`、`gettext`、`zip` 和 `unzip`。在项目根目录运行：

```bash
cmake -S . -B build -G "Unix Makefiles"
cmake --build build --target build-zip
gnome-extensions install --force "build/kimpanel-wetypex@kuugo2002.github.io.zip"
```

随后注销并重新登录，再运行上述启用命令。构建产物位于 `build/`，无需上传到源码仓库。

## 皮肤设置

打开扩展首选项：

```bash
gnome-extensions prefs kimpanel-wetypex@kuugo2002.github.io
```

在“皮肤”中选择跟随系统、浅色、深色、GNOME 原生样式或自定义 Fcitx 皮肤。字体和纵向候选列表也可在这里调整。

### 使用自定义皮肤

1. 准备包含 `theme.conf` 和相应图片的皮肤目录，例如 `~/.local/share/fcitx5/themes/your-theme/`。
2. 选择“自定义 Fcitx 皮肤”。
3. 填写目录的**绝对路径**，例如 `/home/your-user/.local/share/fcitx5/themes/your-theme`，然后点击应用。设置框中不要使用 `~` 或 `$HOME`。

目录结构示例：

```text
your-theme/
├── theme.conf
├── panel.svg
└── selection.svg
```

图片文件名由 `theme.conf` 中的 `Image` 字段指定，相对路径以皮肤目录为基准。内置示例见 [浅色皮肤](themes/wetypex-light/theme.conf) 和 [深色皮肤](themes/wetypex-dark/theme.conf)。

修改皮肤文件后，切换到其他皮肤再切回来，或重新启用扩展，以重新加载。无效的皮肤配置会回退到 GNOME 样式；图片缺失时使用可用的颜色样式。

### 支持的皮肤字段与限制

| 区域 | 支持内容 |
| --- | --- |
| `InputPanel` | 普通文本、预编辑文本、候选及序号的颜色，高亮背景色，`LabelTextSizeFactor` |
| `InputPanel/Background`、`InputPanel/Highlight` | 背景图片与九宫格切片边距 |
| `InputPanel/ContentMargin`、`InputPanel/TextMargin` | 面板内容和文字边距 |
| `Menu` 及对应子区域 | 普通／高亮文字颜色、背景／高亮图片及切片边距、内容／文字边距 |

这是对 Fcitx 皮肤格式的部分适配。翻页按钮皮肤、模糊效果、菜单分隔线颜色及其他布局专用选项尚未实现。扩展不会读取或改写 `classicui.conf`，也不会自动同步 WeTypeX 设置工具中的主题选择。

## 开发检查

安装 `gjs` 后，在项目根目录运行皮肤解析检查：

```bash
gjs -m tests/theme-format.js
```

检查设置定义：

```bash
glib-compile-schemas --strict --dry-run schemas
```

测试还提供 `--shell` 参数，用于检查 GNOME 样式加载；需要环境能够找到 GNOME Shell 的 `St` 及相关库。

## 来源与许可

- 上游 Kimpanel 扩展及本项目适配代码：沿用项目的 GNU GPL 许可，见 [COPYING](COPYING)。
- 内置 WeTypeX 皮肤：来自 [fcitx5-wetypex](https://github.com/panxuc/fcitx5-wetypex)，保留其 [MIT 许可证](themes/LICENSE.wetypex)。
- 上游翻译平台：[Transifex](https://www.transifex.com/fcitx/fcitx/gnome-shell-extensions-kimpanel/)。
