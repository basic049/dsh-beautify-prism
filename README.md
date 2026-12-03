<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hero-light.svg">
  <img alt="dsh-beautify — DeepSeek Harness 界面美化与交互增强插件" src="./docs/assets/hero-dark.svg" width="100%">
</picture>

<br>

**简体中文** &nbsp;·&nbsp; [English](./docs/i18n/README.en.md) &nbsp;·&nbsp; [繁體中文](./docs/i18n/README.zh-TW.md) &nbsp;·&nbsp; [日本語](./docs/i18n/README.ja.md)

<br>

[![Version](https://img.shields.io/badge/version-0.12.0-4f8dff?style=flat-square&labelColor=18181b)](./CHANGELOG.md)
[![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](./package.json)
[![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](./LICENSE)

<p>
  面向 <strong>DeepSeek Harness（dsh）Web GUI</strong> 的零依赖视觉与交互增强插件。<br>
  29 个独立模块全部支持单独开关、热重载与零残留卸载（<code>env.teardown()</code>），不破坏宿主原有语义与路由。
</p>

<p>
  <a href="#快速安装">快速安装</a> &nbsp;·&nbsp;
  <a href="#核心能力">核心能力</a> &nbsp;·&nbsp;
  <a href="#完整模块清单">完整模块清单</a> &nbsp;·&nbsp;
  <a href="#双端架构">双端架构</a> &nbsp;·&nbsp;
  <a href="#本地开发">本地开发</a>
</p>

</div>

---

## 核心能力

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>双模式表面与原生设置页</strong><br>
      <sub>提供<strong>曜石深黑</strong>（<code>#0E0E11</code>）、<strong>瓷感浅白</strong>与<strong>跟随官方</strong>三套主题，内置侧栏 <strong>Beautify</strong> 设置页（<code>Ctrl + Alt + B</code>），统一接管宿主「通用设置」外观、字号、工作步骤与性能项。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>输入工作台与平滑光标</strong><br>
      <sub>玻璃高光输入框、底部工具栏零闪跳重排、模型与权限统一胶囊、兼容中英文 IME 的平滑光标、渐显输入与连续拖拽推理滑杆（<code>effort-slider</code>）。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>可打断的连续性动效</strong><br>
      <sub>仅动画 GPU 合成属性（<code>transform</code> / <code>opacity</code>），覆盖手风琴工作流展开收起、浮层锚定展开与幽灵退场、会话与视图切换、消息渐隐与 <code>prefers-reduced-motion</code> 自适应。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>IDE 级文件与代码审查体验</strong><br>
      <sub>25+ 语言彩色 SVG 文件卡片、点击优先内联预览、顶部可点击路径面包屑 + 全键盘目录搜索、代码差异美化与不混入剪贴板的代码块行号。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>全局指令与选中浮条</strong><br>
      <sub><code>Ctrl + K</code> 呼出 Omni 全局命令面板快速切换模块、动效档位与 6 套强调色；选中文本弹出轻量化「引用 / 复制 / 解释」与 Markdown 排版浮条。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>长对话降载与密钥隔离额度查询</strong><br>
      <sub><code>content-visibility: auto</code> 离屏跳过渲染与增量 DOM 扫描；Host 侧隔离读取 API Key，提供 DeepSeek 官方及 OpenAI 兼容接口余额与 UTC+8 错峰时段查询。</sub>
    </td>
  </tr>
</table>

---

## 快速安装

在 DeepSeek Harness 左侧栏打开 **插件 → 添加插件**，任选以下一种方式填入即可在线安装：

| 方式 | 填入内容 | 适用场景 |
| --- | --- | --- |
| **GitHub 直装**（推荐） | `github:basic049/dsh-beautify-prism` | 无需克隆，自动拉取最新版本 |
| **指定版本 Tag** | `https://github.com/basic049/dsh-beautify-prism.git#v0.12.0` | 锁定特定稳定版本 |
| **npm 包名**（发布后） | `dsh-beautify-prism` | 通过 npm 源一键安装与升级 |

<details>
<summary>命令行 / 本地开发安装与卸载</summary>

```powershell
# 从 GitHub 安装（非 desktop profile）
dsh plugin --profile web add github:basic049/dsh-beautify-prism

# 或通过本地源码目录软链安装（适合开发调试）
git clone https://github.com/basic049/dsh-beautify-prism.git
plugin_manager install_bundle target: link:<path-to-dsh-beautify>

# 卸载
plugin_manager remove_bundle target: dsh-beautify-prism
```

</details>

### 快捷键与控制台 API

| 快捷键 / 接口 | 作用 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | 打开或切换侧栏 **Beautify** 设置页 |
| `Ctrl + K`（macOS: `Cmd + K`） | 呼出 **Omni** 全局命令面板 |
| `__dshBeautify.features()` | 查看全部 29 个模块的开关状态 |
| `__dshBeautify.setFeature('caret-trail', true)` | 单独开关指定模块 |
| `__dshBeautify.set('motion', 'balanced')` | 切换动效档位：`off` \| `subtle` \| `balanced` \| `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | 切换主题模式：`obsidian` \| `porcelain` \| `host` |
| `__dshBeautify.reset()` | 恢复默认配置 |

---

## 完整模块清单

所有模块均可在 **Beautify** 设置页或控制台按需开关，关闭后自动执行 `env.teardown()` 清理全部样式与节点。

<details open>
<summary><strong>1. 主题配色与官方「通用设置」接管</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `theme-scheme` | **曜石深黑**（`obsidian`，`#0E0E11` / `#09090B`）、**瓷感浅白**（`porcelain`）与 **跟随官方**（`host`） | 开启 |
| 官方通用设置接管 | 统一接管宿主「设置 → 通用」中的明暗模式、字号字体、工作步骤展示、收起时机、回复显示、代码工作视图、链接打开与性能用量 | 开启 |
| `hud` | 左侧边栏独立 **Beautify** 设置页（`Ctrl + Alt + B`），支持 6 套强调色、4 档动效强度与材质滑杆 | 开启 |

</details>

<details>
<summary><strong>2. 界面壳层、光效与首页</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `agy-shell` | 输入框外观重塑、底部工具栏第 0 帧零闪跳重排、模型与权限统一胶囊底座、紧凑遥测条 | 开启 |
| `prism-lighting` | 输入框顶部 `1px` 高光、悬停微光晕与卡片边缘高光 | 开启 |
| `home-hero` | 新会话 Studio 首页：柔和背景光、简洁标题排版与入场过渡 | 开启 |
| `sidebar-compact` | 左侧会话列表紧凑排版、柔和选中过渡与细发光指示条 | 开启 |

</details>

<details>
<summary><strong>3. 输入体验、平滑光标与全局交互</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `smooth-caret` | 平滑移动输入光标（兼容中英文输入法组合输入） | 开启 |
| `smooth-text` | 平滑文本渐显输入效果 | 开启 |
| `caret-trail` | 光标跟随轻量光点拖尾 | 关闭 |
| `effort-slider` | 模型推理等级列表增强为连续拖拽阶梯滑杆 | 开启 |
| `add-rotator` / `menu-motion` | `+` 旋转为 `×` 的弹簧微交互；菜单/浮层触发点锚定展开与幽灵退场 | 开启 |
| `send-ripple` / `voice-pill` | 发送涟漪反馈、紧凑语音收音指示器 | 开启 |
| `omni` | `Ctrl + K` 全局命令面板，快速切换开关、动效与强调色 | 开启 |
| `selection-bar` | 选中文本快捷浮条：对话流/侧边栏文件弹出「引用 / 复制 / 解释」，输入框弹出 Markdown 快捷排版（不覆盖原生右键菜单） | 开启 |

</details>

<details>
<summary><strong>4. 对话流、工作流与代码美化</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `workflow-polish` | 真实高度手风琴展开/收起与交叉淡出，支持中途打断反向过渡，覆盖工具调用、思考块、步骤分组与轮次总览 | 开启 |
| `thought-veil` | 中性思考块底色与左侧细线，清晰区分思考过程与正文 | 开启 |
| `message-enter` | 新消息气泡平滑落位入场（切换历史会话不触发） | 开启 |
| `scroll-fade` / `scroll-nav` | 消息区上下边缘渐隐遮罩、平滑滚底与右侧消息进度条导航 | 开启 |
| `view-transition` | 会话切换与 `对话 / 轨迹 / 上下文` 视图切换滑动下划线与 GPU 过渡 | 开启 |
| `diff-polish` / `code-lineno` | 代码审查差异美化；为代码块注入不混入剪贴板的行号列与顶部行数标签 | 开启 |

</details>

<details>
<summary><strong>5. 文件体验与右侧边栏 IDE 导航</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `file-chips` | 内联文件卡片 + 25+ 语言彩色 SVG 图标，普通行内代码保持无框区分 | 开启 |
| `file-preview-first` | 点击工具行中的文件名优先展开内联预览，并在最右侧提供「侧边栏」按钮 | 开启 |
| `sidebar-no-guide` | 打开文件或代码审查时自动关闭右侧边栏默认的「开始」页 | 开启 |
| `sidebar-file-nav` | 隐藏原生「显示文件树」，改为顶部可点击路径面包屑 + 可搜索全键盘目录弹窗 | 开启 |
| `fileNavStrip` | 横向文件切换条（含子目录前缀）与可拖动进度条，支持「当前文件置顶 / 保持原序」 | 关闭 |

</details>

<details>
<summary><strong>6. 性能优化与额度查询</strong></summary>

| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `perf-boost` | 长对话与侧边栏长文件 `content-visibility: auto` 离屏跳过渲染、会话切换降载与增量 DOM 扫描 | 开启 |
| Host 余额/额度查询 | `src/host/` 在服务端隔离读取 API Key，提供 DeepSeek 官方及 OpenAI 兼容接口余额与 UTC+8 错峰时段查询 | 开启 |

</details>

---

## 双端架构

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/arch-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/arch-light.svg">
  <img alt="dsh-beautify 双端架构图" src="./docs/assets/arch-dark.svg" width="100%">
</picture>

<details>
<summary>查看仓库目录结构</summary>

```text
dsh-beautify/
├── index.js                # Host 侧入口（注册余额与配置 HTTP 路由）
├── client.js               # 浏览器端打包产物（由 scripts/build.mjs 生成）
├── package.json
├── cordis.patch.yml
├── icon.svg
├── CHANGELOG.md
├── LICENSE
├── .github/workflows/
│   └── ci.yml              # 自动构建、语法检查与产物同步校验
├── scripts/
│   └── build.mjs           # 按序拼接 src/client/ 为 client.js
├── src/
│   ├── host/               # Host 侧模块（密钥隔离配置与余额查询）
│   └── client/             # 浏览器端模块化源码（core / settings / features / bootstrap）
├── tests/
│   └── preview/            # 无头 Chrome 动效回归脚本与测试页
└── docs/
    ├── ROADMAP.md          # 迭代路线图与验收标准
    ├── assets/             # 明暗自适应架构图与视觉素材
    └── i18n/               # 多语言 README（English / 繁體中文 / 日本語）
```

</details>

---

## 本地开发

```powershell
# 构建 client.js
npm run build

# 监听 src/client/ 自动构建
npm run watch

# 语法检查
npm run check

# 无头 Chrome 动效回归测试
npm run test:rotator
npm run test:menu
```

---

## 开源鸣谢

本项目在视觉工艺、交互设计与额度查询架构上参考并致谢以下开源项目：

- **obsidian-prism** — 材质层级、平滑光标、Omni 命令面板与整体视觉交互参照
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)（Microqian2th, MIT）— Codex 风格连续推理滑杆与粒子引擎
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance)（Andrew111888）— 多渠道余额查询与峰谷计费设计参考
- [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance)（wzy816）— Host 侧密钥隔离安全快照架构参考
- [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget)（LL-cmyk-so）— 余额分级预警与明细展示思路参考
- **dsh-our-free-model**（DeepSeek Harness 社区）— `webServer` 路由挂载与 Cordis 子 Fiber 接入参考
- [Lucide Icons](https://lucide.dev)（ISC）— 线性图标几何规范

## License

[MIT](./LICENSE)
