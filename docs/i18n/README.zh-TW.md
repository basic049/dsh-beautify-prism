<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-light.svg">
  <img alt="dsh-beautify — DeepSeek Harness 介面美化與互動增強外掛" src="../assets/hero-dark.svg" width="100%">
</picture>

<br>

[简体中文](../../README.md) &nbsp;·&nbsp; [English](./README.en.md) &nbsp;·&nbsp; **繁體中文** &nbsp;·&nbsp; [日本語](./README.ja.md)

<br>

[![Version](https://img.shields.io/badge/version-0.12.0-4f8dff?style=flat-square&labelColor=18181b)](../../CHANGELOG.md)
[![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](../../package.json)
[![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](../../LICENSE)

<p>
  專為 <strong>DeepSeek Harness（dsh）Web GUI</strong> 打造的零依賴視覺與互動增強外掛。<br>
  29 個獨立模組皆支援單獨開關、熱重載與零殘留卸載（<code>env.teardown()</code>），不破壞宿主原有語義與路由。
</p>

<p>
  <a href="#快速安裝">快速安裝</a> &nbsp;·&nbsp;
  <a href="#核心能力">核心能力</a> &nbsp;·&nbsp;
  <a href="#完整模組清單">完整模組清單</a> &nbsp;·&nbsp;
  <a href="#雙端架構">雙端架構</a> &nbsp;·&nbsp;
  <a href="#本地開發">本地開發</a>
</p>

</div>

---

## 核心能力

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>雙模式表面與原生設定頁</strong><br>
      <sub>提供<strong>曜石深黑</strong>（<code>#0E0E11</code>）、<strong>瓷感淺白</strong>與<strong>跟隨官方</strong>三套主題，內建側欄 <strong>Beautify</strong> 設定頁（<code>Ctrl + Alt + B</code>），統一接管宿主「一般設定」外觀、字級、工作步驟與效能項目。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>輸入工作台與平滑游標</strong><br>
      <sub>玻璃高光輸入框、底部工具列零閃跳重排、模型與權限統一膠囊底座、相容中英文 IME 的平滑游標、漸顯輸入與連續拖曳推理滑桿（<code>effort-slider</code>）。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>可中斷的連續性動效</strong><br>
      <sub>僅對 GPU 合成屬性（<code>transform</code> / <code>opacity</code>）執行動畫，涵蓋手風琴工作流展開收合、浮層錨定展開與幽靈退場、工作階段與視圖切換，以及 <code>prefers-reduced-motion</code> 自適應。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>IDE 級檔案與程式碼審查體驗</strong><br>
      <sub>25+ 語言彩色 SVG 檔案卡片、點擊優先內嵌預覽、頂部可點擊路徑麵包屑與全鍵盤目錄搜尋、差異美化及不混入剪貼簿的程式碼行號。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>全域指令與選取浮條</strong><br>
      <sub><code>Ctrl + K</code> 呼出 Omni 全域命令面板快速切換模組、動效檔位與 6 套強調色；選取文字自動彈出「引用 / 複製 / 解釋」或輸入框 Markdown 快捷排版浮條。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>長對話降載與金鑰隔離額度查詢</strong><br>
      <sub><code>content-visibility: auto</code> 離屏跳過渲染與增量 DOM 掃描；Host 端隔離讀取 API Key，提供 DeepSeek 官方及 OpenAI 相容介面餘額與 UTC+8 離峰時段查詢。</sub>
    </td>
  </tr>
</table>

---

## 快速安裝

在 DeepSeek Harness 左側欄開啟 **外掛 → 新增外掛**，任選以下一種方式填入即可線上安裝：

| 方式 | 填入內容 | 適用情境 |
| --- | --- | --- |
| **GitHub 直裝**（推薦） | `github:basic049/dsh-beautify-prism` | 免複製儲存庫，直接拉取最新版本 |
| **指定版本 Tag** | `https://github.com/basic049/dsh-beautify-prism.git#v0.12.0` | 鎖定特定穩定版本 |
| **npm 套件名**（發布後） | `dsh-beautify-prism` | 透過 npm 來源一鍵安裝與升級 |

<details>
<summary>命令列／本地開發安裝與解除安裝</summary>

```powershell
# 從 GitHub 安裝（非 desktop profile）
dsh plugin --profile web add github:basic049/dsh-beautify-prism

# 或透過本地原始碼目錄連結安裝（適合開發除錯）
git clone https://github.com/basic049/dsh-beautify-prism.git
plugin_manager install_bundle target: link:<path-to-dsh-beautify>

# 解除安裝
plugin_manager remove_bundle target: dsh-beautify-prism
```

</details>

### 快捷鍵與主控台 API

| 快捷鍵 / 介面 | 說明 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | 開啟或切換側欄 **Beautify** 設定頁 |
| `Ctrl + K`（macOS: `Cmd + K`） | 呼出 **Omni** 全域命令面板 |
| `__dshBeautify.features()` | 檢視全部 29 個模組的開關狀態 |
| `__dshBeautify.setFeature('caret-trail', true)` | 單獨切換指定模組 |
| `__dshBeautify.set('motion', 'balanced')` | 切換動效檔位：`off` \| `subtle` \| `balanced` \| `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | 切換主題模式：`obsidian` \| `porcelain` \| `host` |
| `__dshBeautify.reset()` | 還原預設設定 |

---

## 完整模組清單

所有模組皆可在 **Beautify** 設定頁或主控台按需開關，關閉後自動執行 `env.teardown()` 完整回收樣式與節點。

<details open>
<summary><strong>1. 主題配色與官方「一般設定」接管</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `theme-scheme` | **曜石深黑**（`obsidian`，`#0E0E11` / `#09090B`）、**瓷感淺白**（`porcelain`）與 **跟隨官方**（`host`） | 開啟 |
| 官方一般設定接管 | 統一接管宿主「設定 → 一般」中的明暗模式、字級字體、工作步驟展示、收合時機、回覆顯示、程式碼工作視圖、連結開啟與效能用量 | 開啟 |
| `hud` | 左側邊欄獨立 **Beautify** 設定頁（`Ctrl + Alt + B`），支援 6 套強調色、4 檔動效強度與材質滑桿 | 開啟 |

</details>

<details>
<summary><strong>2. 介面殼層、光效與首頁</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `agy-shell` | 輸入框外觀重塑、底部工具列第 0 幀零閃跳重排、模型與權限統一膠囊底座、精簡遙測列 | 開啟 |
| `prism-lighting` | 輸入框頂部 `1px` 高光、懸停微光暈與卡片邊緣高光 | 開啟 |
| `home-hero` | 新工作階段 Studio 首頁：柔和背景光、簡潔標題排版與入場過渡 | 開啟 |
| `sidebar-compact` | 左側對話清單精簡排版、柔和選取過渡與細發光指示條 | 開啟 |

</details>

<details>
<summary><strong>3. 輸入體驗、平滑游標與全域互動</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `smooth-caret` | 平滑移動輸入游標（相容中英文輸入法組字） | 開啟 |
| `smooth-text` | 平滑文字漸顯輸入效果 | 開啟 |
| `caret-trail` | 游標跟隨輕量光點拖尾 | 關閉 |
| `effort-slider` | 將模型推理等級清單強化為連續拖曳階梯滑桿 | 開啟 |
| `add-rotator` / `menu-motion` | `+` 旋轉為 `×` 的彈簧微互動；選單/浮層觸發點錨定展開與幽靈退場 | 開啟 |
| `send-ripple` / `voice-pill` | 送出漣漪回饋、精簡語音收音指示器 | 開啟 |
| `omni` | `Ctrl + K` 全域命令面板，快速切換開關、動效與強調色 | 開啟 |
| `selection-bar` | 選取文字快捷浮條：對話串/側邊欄檔案彈出「引用 / 複製 / 解釋」，輸入框彈出 Markdown 快捷排版（不覆蓋原生右鍵選單） | 開啟 |

</details>

<details>
<summary><strong>4. 對話串、工作流與程式碼美化</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `workflow-polish` | 真實高度手風琴展開/收合與交叉淡出，支援中途打斷反向過渡，涵蓋工具呼叫、思考區塊、步驟分組與輪次總覽 | 開啟 |
| `thought-veil` | 中性思考區塊底色與左側細線，清楚區分思考過程與正式回覆 | 開啟 |
| `message-enter` | 新訊息氣泡平滑落位入場（切換歷史對話不觸發） | 開啟 |
| `scroll-fade` / `scroll-nav` | 訊息區上下邊緣漸隱遮罩、平滑捲底與右側訊息進度條導覽 | 開啟 |
| `view-transition` | 工作階段切換與 `對話 / 軌跡 / 上下文` 視圖切換滑動底線與 GPU 過渡 | 開啟 |
| `diff-polish` / `code-lineno` | 程式碼審查差異美化；為程式碼區塊注入不混入剪貼簿的行號欄與頂部行數標籤 | 開啟 |

</details>

<details>
<summary><strong>5. 檔案體驗與右側邊欄 IDE 導覽</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `file-chips` | 內嵌檔案卡片 + 25+ 語言彩色 SVG 圖示，與一般行內程式碼保持無框區分 | 開啟 |
| `file-preview-first` | 點擊工具列中的檔名優先展開內嵌預覽，並在最右側提供「側邊欄」按鈕 | 開啟 |
| `sidebar-no-guide` | 開啟檔案或程式碼審查時自動關閉右側邊欄預設的「開始」頁 | 開啟 |
| `sidebar-file-nav` | 隱藏原生「顯示檔案樹」，改為頂部可點擊路徑麵包屑 + 可搜尋全鍵盤目錄彈窗 | 開啟 |
| `fileNavStrip` | 橫向檔案切換條（含子目錄前綴）與可拖曳進度條，支援「目前檔案置頂 / 保持原序」 | 關閉 |

</details>

<details>
<summary><strong>6. 效能最佳化與額度查詢</strong></summary>

| 模組 / 功能 | 說明 | 預設狀態 |
| --- | --- | --- |
| `perf-boost` | 長對話與側邊欄長檔案 `content-visibility: auto` 離屏跳過渲染、切換降載與增量 DOM 掃描 | 開啟 |
| Host 餘額/額度查詢 | `src/host/` 於伺服器端隔離讀取 API Key，提供 DeepSeek 官方及 OpenAI 相容介面餘額與 UTC+8 離峰時段查詢 | 開啟 |

</details>

---

## 雙端架構

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/arch-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/arch-light.svg">
  <img alt="dsh-beautify 雙端架構圖" src="../assets/arch-dark.svg" width="100%">
</picture>

---

## 本地開發

```powershell
# 建置 client.js
npm run build

# 監聽 src/client/ 自動建置
npm run watch

# 語法檢查
npm run check

# 無頭 Chrome 動效回歸測試
npm run test:rotator
npm run test:menu
```

---

## 開源鳴謝

本專案在視覺工藝、互動設計與額度查詢架構上參考並致謝以下開源專案：

- **obsidian-prism** — 材質層級、平滑游標、Omni 命令面板與整體視覺互動參照
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)（Microqian2th, MIT）— Codex 風格連續推理滑桿與粒子引擎
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance)（Andrew111888）— 多管道餘額查詢與離尖峰計費設計參考
- [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance)（wzy816）— Host 端金鑰隔離安全快照架構參考
- [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget)（LL-cmyk-so）— 餘額分級預警與明細呈現參考
- **dsh-our-free-model**（DeepSeek Harness 社群）— `webServer` 路由掛載與 Cordis 子 Fiber 接入參考
- [Lucide Icons](https://lucide.dev)（ISC）— 線性圖示幾何規範

## License

[MIT](../../LICENSE)
