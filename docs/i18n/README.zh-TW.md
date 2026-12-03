# dsh-beautify-prism

![dsh-beautify-prism](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/hero-dark.svg)

[简体中文](https://github.com/basic049/dsh-beautify-prism/blob/main/README.md) · [English](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.en.md) · **繁體中文** · [日本語](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.ja.md)

[![npm](https://img.shields.io/npm/v/dsh-beautify-prism?style=flat-square&color=4f8dff&labelColor=18181b)](https://www.npmjs.com/package/dsh-beautify-prism) [![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml) [![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/package.json) [![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)

> 專為 **DeepSeek Harness（dsh）Web GUI** 打造的零依賴視覺與互動增強外掛，融合 Antigravity 與 `obsidian-prism` 工藝。29 個獨立模組皆支援單獨開關、熱重載與零殘留卸載（`env.teardown()`）。

## 快速安裝

在 DeepSeek Harness 左側欄開啟 **外掛 → 新增外掛**，輸入套件名即可一鍵安裝：

```text
dsh-beautify-prism
```

命令列安裝（Web Profile）：

```powershell
dsh plugin --profile web add dsh-beautify-prism
```

## 核心能力

- **雙模式表面與原生設定頁**：內建**曜石深黑**（`#0E0E11`）、**瓷感淺白**與**跟隨官方**三套主題，側欄獨立 **Beautify** 設定頁（`Ctrl + Alt + B`）統一接管官方「一般設定」的外观、字級、工作步驟與效能項目。
- **輸入工作台與平滑游標**：稜鏡高光輸入框、第 0 幀工具列重排、模型與權限按壓觸感膠囊、相容中英文 IME 的平滑游標、平滑文字輸入與刪除羽化，以及簡潔的階梯推理滑桿。
- **可中斷連續動效**：全 GPU 屬性（`transform` / `opacity`）驅動，提供 `off` / `subtle` / `balanced` / `ultra` 四檔明確手感差異，涵蓋工作流手風琴、浮層錨定展開與幽靈退場、工作階段切換與視圖滑動指示條。
- **IDE 級檔案與程式碼體驗**：25+ 語言彩色 SVG 檔案卡片、點擊優先內嵌預覽、頂部路徑麵包屑與全鍵盤目錄搜尋、差異美化與不混入剪貼簿的行號欄。
- **全域指令與選取浮條**：`Ctrl + K` 呼出 Omni 全域命令面板；選取文字彈出「引用 / 複製 / 解釋」與 Markdown 快捷排版浮條。
- **長對話降載與即時遙測**：`content-visibility: auto` 離屏跳過渲染；即時讀取宿主上下文占用、生成速度、快取命中率，以及 Host 端金鑰隔離的餘額與離峰時段查詢。

## 快捷鍵與主控台 API

| 快捷鍵 / 介面 | 說明 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | 開啟或切換 **Beautify** 設定頁 |
| `Ctrl + K`（macOS: `Cmd + K`） | 呼出 **Omni** 全域命令面板 |
| `__dshBeautify.features()` | 檢視全部 29 個模組開關狀態 |
| `__dshBeautify.setFeature('caret-trail', true)` | 單獨切換指定模組 |
| `__dshBeautify.set('motion', 'balanced')` | 切換動效檔位：`off` / `subtle` / `balanced` / `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | 切換主題：`obsidian` / `porcelain` / `host` |
| `__dshBeautify.reset()` | 還原預設設定 |

## 模組總覽

| 分組 | 模組 | 預設狀態 |
| --- | --- | --- |
| 主題與設定 | `theme-scheme`、`hud`、官方「一般設定」接管 | 開啟 |
| 殼層與首頁 | `agy-shell`、`prism-lighting`、`home-hero`、`sidebar-compact` | 開啟 |
| 輸入與互動 | `smooth-caret`、`smooth-text`、`effort-slider`、`add-rotator`、`menu-motion`、`send-ripple`、`voice-pill`、`omni`、`selection-bar` | 開啟（`caret-trail` 預設關閉） |
| 對話與程式碼 | `workflow-polish`、`thought-veil`、`message-enter`、`scroll-fade`、`scroll-nav`、`view-transition`、`diff-polish`、`code-lineno` | 開啟 |
| 檔案與側欄 | `file-chips`、`file-preview-first`、`sidebar-no-guide`、`sidebar-file-nav` | 開啟（`fileNavStrip` 預設關閉） |
| 效能與額度 | `perf-boost`、Host 端餘額與離峰時段查詢 | 開啟 |

## 架構與本地開發

![dsh-beautify-prism Architecture](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/arch-dark.svg)

```powershell
npm run build
npm run watch
npm run check
```

## License

[MIT](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)
