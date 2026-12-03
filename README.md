# dsh-beautify-prism

![dsh-beautify-prism](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/hero-dark.svg)

**简体中文** · [English](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.en.md) · [繁體中文](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.zh-TW.md) · [日本語](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.ja.md)

[![npm](https://img.shields.io/npm/v/dsh-beautify-prism?style=flat-square&color=4f8dff&labelColor=18181b)](https://www.npmjs.com/package/dsh-beautify-prism) [![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml) [![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/package.json) [![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)

> 面向 **DeepSeek Harness（dsh）Web GUI** 的零依赖视觉与交互增强插件，融合 Antigravity 与 `obsidian-prism` 工艺。29 个独立模块全部支持单独开关、热重载与零残留卸载（`env.teardown()`）。

## 快速安装

在 DeepSeek Harness 左侧栏打开 **插件 → 添加插件**，输入包名即可一键安装：

```text
dsh-beautify-prism
```

命令行安装（Web Profile）：

```powershell
dsh plugin --profile web add dsh-beautify-prism
```

## 核心能力

- **双模式表面与原生设置页**：内置**曜石深黑**（`#0E0E11`）、**瓷感浅白**与**跟随官方**三套主题，侧栏独立 **Beautify** 设置页（`Ctrl + Alt + B`）统一接管官方「通用设置」的外观、字号、工作步骤与性能项。
- **输入工作台与平滑光标**：棱镜高光输入框、第 0 帧工具栏重排、模型与权限按压触感胶囊、兼容中英文 IME 的平滑光标、平滑文本输入与删除羽化，以及简洁的阶梯推理滑杆。
- **可打断连续动效**：全 GPU 属性（`transform` / `opacity`）驱动，提供 `off` / `subtle` / `balanced` / `ultra` 四档可感知动效强度，覆盖工作流手风琴、浮层锚定展开与幽灵退场、会话切换与视图滑动指示条。
- **IDE 级文件与代码体验**：25+ 语言彩色 SVG 文件卡片、点击优先内联预览、顶部路径面包屑与全键盘目录搜索、代码差异美化与不混入剪贴板的行号列。
- **全局指令与选中浮条**：`Ctrl + K` 呼出 Omni 全局命令面板；选中文本弹出「引用 / 复制 / 解释」与 Markdown 快捷排版浮条。
- **长对话降载与实时遥测**：`content-visibility: auto` 离屏跳过渲染；实时读取宿主上下文占用、生成速度、缓存命中率，以及 Host 侧密钥隔离的余额与错峰时段查询。

## 快捷键与控制台 API

| 快捷键 / 接口 | 作用 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | 打开或切换 **Beautify** 设置页 |
| `Ctrl + K`（macOS: `Cmd + K`） | 呼出 **Omni** 全局命令面板 |
| `__dshBeautify.features()` | 查看全部 29 个模块开关状态 |
| `__dshBeautify.setFeature('caret-trail', true)` | 单独开关指定模块 |
| `__dshBeautify.set('motion', 'balanced')` | 切换动效档位：`off` / `subtle` / `balanced` / `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | 切换主题：`obsidian` / `porcelain` / `host` |
| `__dshBeautify.reset()` | 恢复默认设置 |

## 模块总览

| 分组 | 模块 | 默认状态 |
| --- | --- | --- |
| 主题与设置 | `theme-scheme`、`hud`、官方「通用设置」接管 | 开启 |
| 壳层与首页 | `agy-shell`、`prism-lighting`、`home-hero`、`sidebar-compact` | 开启 |
| 输入与交互 | `smooth-caret`、`smooth-text`、`effort-slider`、`add-rotator`、`menu-motion`、`send-ripple`、`voice-pill`、`omni`、`selection-bar` | 开启（`caret-trail` 默认关闭） |
| 对话与代码 | `workflow-polish`、`thought-veil`、`message-enter`、`scroll-fade`、`scroll-nav`、`view-transition`、`diff-polish`、`code-lineno` | 开启 |
| 文件与侧栏 | `file-chips`、`file-preview-first`、`sidebar-no-guide`、`sidebar-file-nav` | 开启（`fileNavStrip` 默认关闭） |
| 性能与额度 | `perf-boost`、Host 侧余额与错峰时段查询 | 开启 |

## 架构与本地开发

![dsh-beautify-prism Architecture](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/arch-dark.svg)

```powershell
# 构建 client.js
npm run build

# 监听源码自动构建
npm run watch

# 语法检查
npm run check
```

## 开源鸣谢

- **obsidian-prism** — 材质层级、平滑光标、Omni 命令面板与整体视觉交互参照
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)（Microqian2th, MIT）— 推理滑杆交互参考
- [dsh-context](https://github.com/bowenliang123/dsh-context)（bowenliang123）— 官方上下文计量投影读取思路参考
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance) / [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance) / [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget) — Host 侧密钥隔离与余额查询参考
- [Lucide Icons](https://lucide.dev)（ISC）— 线性图标几何规范

## License

[MIT](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)
