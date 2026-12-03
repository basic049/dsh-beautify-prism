# dsh-beautify

[![version](https://img.shields.io/badge/version-0.12.0-4f8dff.svg)](CHANGELOG.md)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![platform](https://img.shields.io/badge/DeepSeek%20Harness-Web%20GUI%20Plugin-111827.svg)](#安装与使用)
[![dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](package.json)

**DeepSeek Harness（`dsh`）的界面美化与交互增强插件，支持深黑/浅白配色、平滑光标、流畅展开收起动画、IDE 风格文件导航与长对话性能优化，所有功能均可单独开关。**

所有功能均独立模块化：支持逐项开关、热重载与零残留卸载（`env.teardown()`），不破坏宿主原有语义与路由。

---

## 核心特性总览

### 1. 主题配色与官方「通用设置」接管
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `theme-scheme` | **曜石深黑**（`obsidian`，默认 `#0E0E11` / `#09090B`）、**瓷感浅白**（`porcelain`）与 **跟随官方**（`host`） | 开启 |
| 官方通用设置接管 | 自动接管宿主「设置 → 通用」中的明暗模式、正文/代码/终端字号与字体、工作步骤展示、收起时机、收起后显示的回复、显示代码工作视图、网页链接打开方式、性能与用量 | 开启 |
| `hud`（原生设置页） | 左侧边栏独立 **Beautify** 入口（`Ctrl + Alt + B`），支持 6 套强调色、4 档动效强度与材质滑杆 | 开启 |

### 2. 界面外观、光效与新会话首页
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `agy-shell` | 输入框外观重塑、底部工具栏零闪跳重排、模型与权限统一胶囊底座、紧凑遥测条 | 开启 |
| `prism-lighting` | 输入框顶部 `1px` 高光、悬停微光晕与卡片高光 | 开启 |
| `home-hero` | 新会话首页：柔和背景光、简洁标题排版与入场过渡 | 开启 |
| `sidebar-compact` | 左侧会话列表紧凑排版、柔和选中过渡与细发光指示条 | 开启 |

### 3. 输入体验与平滑光标
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `smooth-caret` | 平滑移动输入光标（兼容中英文输入法组合输入） | 开启 |
| `smooth-text` | 平滑文本渐显输入效果 | 开启 |
| `caret-trail` | 光标跟随轻量光点拖尾 | 关闭 |
| `effort-slider` | 模型推理等级列表增强为连续拖拽阶梯滑杆 | 开启 |
| `add-rotator` / `menu-motion` | `+` 旋转为 `×` 的弹簧微交互，以及菜单/浮层锚定展开与幽灵退场 | 开启 |
| `send-ripple` / `voice-pill` | 发送涟漪反馈、紧凑语音收音指示器 | 开启 |
| `omni` | `Ctrl + K` 全局命令面板，快速切换开关、动效与强调色 | 开启 |
| `selection-bar` | 选中文本快捷浮条：对话流/侧边栏文件弹出「引用 / 复制 / 解释」，输入框弹出 Markdown 快捷排版（不覆盖原生右键菜单） | 开启 |

### 4. 对话流与展开收起动画
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `workflow-polish` | 真实手风琴展开/收起与交叉淡出，支持中途打断反向过渡，覆盖工具调用、思考块、步骤分组与轮次总览 | 开启 |
| `thought-veil` | 中性思考块底色与左侧细线 | 开启 |
| `message-enter` | 新消息气泡平滑落位入场（切换会话不触发） | 开启 |
| `scroll-fade` / `scroll-nav` | 消息区上下边缘渐隐遮罩、平滑滚底与右侧消息进度条导航 | 开启 |
| `view-transition` | 会话切换与 `对话 / 轨迹 / 上下文` 视图切换滑动下划线与 GPU 过渡 | 开启 |
| `diff-polish` / `code-lineno` | 代码审查差异美化；为对话流代码块注入不混入剪贴板的行号列与顶部行数标签 | 开启 |

### 5. 文件体验与右侧边栏 IDE 导航
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `file-chips` | 内联文件卡片 + 25+ 语言彩色 SVG 图标，普通行内代码保持无框区分 | 开启 |
| `file-preview-first` | 点击工具行中的文件名优先展开内联预览，并在最右侧提供「侧边栏」按钮 | 开启 |
| `sidebar-no-guide` | 打开文件或代码审查时自动关闭右侧边栏默认的「开始」页 | 开启 |
| `sidebar-file-nav` | 隐藏原生「显示文件树」，改为顶部可点击路径面包屑 + 可搜索全键盘目录弹窗 | 开启 |
| `fileNavStrip` | 横向文件切换条（含子目录前缀）与可拖动进度条，支持「当前文件置顶 / 保持原序」 | 关闭 |

### 6. 性能与额度查询
| 模块 / 功能 | 说明 | 默认状态 |
| --- | --- | --- |
| `perf-boost` | 长对话与侧边栏长文件 `content-visibility: auto` 离屏跳过渲染、会话切换降载与增量 DOM 扫描 | 开启 |
| Host 余额/额度查询 | `src/host/` 在服务端隔离读取 API Key，提供 DeepSeek 官方及 OpenAI 兼容接口余额与错峰时段查询 | 开启 |

---

## 安装与使用

### 在 DeepSeek Harness 中安装

先克隆仓库到本地，再通过插件管理器以 `link:` 方式安装：

```bash
git clone https://github.com/basic049/dsh-beautify.git
```

```powershell
# 将 <path-to-dsh-beautify> 替换为本地克隆后的绝对路径
plugin_manager install_bundle target: link:<path-to-dsh-beautify>
```

卸载：
```powershell
plugin_manager remove_bundle target: @local/dsh-beautify
```

### 快捷键
- `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`）：打开 **Beautify** 设置页
- `Ctrl + K`（macOS: `Cmd + K`）：呼出 **Omni** 全局命令面板

---

## 项目结构

```text
dsh-beautify/
├── index.js                # Host 侧入口（注册额度查询与配置路由）
├── client.js               # 浏览器端打包产物（由 scripts/build.mjs 生成）
├── package.json
├── cordis.patch.yml
├── icon.svg
├── LICENSE
├── CHANGELOG.md
├── scripts/
│   └── build.mjs           # 将 src/client/ 按序拼接为 client.js
├── src/
│   ├── host/               # Host 侧模块（密钥隔离配置与余额查询）
│   └── client/             # 浏览器端模块化源码（core / settings / features / bootstrap）
├── tests/
│   └── preview/            # 无头 Chrome 动效回归脚本与测试页
└── docs/
    └── ROADMAP.md          # 迭代路线图与验收标准
```

---

## 本地开发与构建

```powershell
# 构建 client.js
node scripts/build.mjs

# 监听 src/client/ 自动构建
node scripts/build.mjs --watch

# 语法检查
node --check index.js
node --check client.js

# 无头 Chrome 动效回归测试
node tests/preview/shoot-rotator.mjs
node tests/preview/shoot-menu.mjs
```

### 控制台调试 API
```js
__dshBeautify.features()                    // 查看所有功能与开关状态
__dshBeautify.setFeature('caret-trail', true)
__dshBeautify.set('motion', 'balanced')     // off | subtle | balanced | ultra
__dshBeautify.set('colorScheme', 'obsidian') // obsidian | porcelain | host
__dshBeautify.reset()                       // 恢复默认设置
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

---

## License

[MIT](LICENSE)
