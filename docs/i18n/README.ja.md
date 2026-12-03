<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-light.svg">
  <img alt="dsh-beautify — DeepSeek Harness 向け UI・インタラクション拡張プラグイン" src="../assets/hero-dark.svg" width="100%">
</picture>

<br>

[简体中文](../../README.md) &nbsp;·&nbsp; [English](./README.en.md) &nbsp;·&nbsp; [繁體中文](./README.zh-TW.md) &nbsp;·&nbsp; **日本語**

<br>

[![Version](https://img.shields.io/badge/version-0.12.0-4f8dff?style=flat-square&labelColor=18181b)](../../CHANGELOG.md)
[![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](../../package.json)
[![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](../../LICENSE)

<p>
  <strong>DeepSeek Harness（dsh）Web GUI</strong> 向けのゼロ依存 UI・インタラクション拡張プラグイン。<br>
  29 個の独立モジュールはすべて個別オン・オフ、ホットリロード、残留物ゼロのアンロード（<code>env.teardown()</code>）に対応し、ホストのルーティングや構造を壊しません。
</p>

<p>
  <a href="#クイックスタート">クイックスタート</a> &nbsp;·&nbsp;
  <a href="#主な特徴">主な特徴</a> &nbsp;·&nbsp;
  <a href="#モジュール一覧">モジュール一覧</a> &nbsp;·&nbsp;
  <a href="#アーキテクチャ">アーキテクチャ</a> &nbsp;·&nbsp;
  <a href="#ローカル開発">ローカル開発</a>
</p>

</div>

---

## 主な特徴

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>デュアルテーマとネイティブ設定画面</strong><br>
      <sub><strong>Obsidian</strong>（<code>#0E0E11</code>）・<strong>Porcelain</strong>・<strong>Host</strong> の 3 テーマに対応。サイドバーの <strong>Beautify</strong> 設定画面（<code>Ctrl + Alt + B</code>）で、外観・フォントサイズ・ワークフロー表示・パフォーマンス設定を一元管理できます。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>入力ワークベンチとスムーズキャレット</strong><br>
      <sub>プリズムハイライト付き入力欄、ちらつきゼロのツールバー再配置、統合モデル・権限カプセル、日本語・中国語 IME 対応のスムーズキャレット、連続ドラッグ推論スライダー（<code>effort-slider</code>）。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>中断可能な連続モーション</strong><br>
      <sub>GPU コンポジット属性（<code>transform</code> / <code>opacity</code>）のみを使用。ワークフローアコーディオン、トリガー基点のメニュー展開、セッション・ビュー切替、<code>prefers-reduced-motion</code> に完全対応。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>IDE クラスのファイル・Diff ナビゲーション</strong><br>
      <sub>25 以上の言語に対応した SVG ファイルチップ、インラインプレビュー優先クリック、パンくずリスト＋キーボード検索対応ディレクトリポップオーバー、コピー時に混入しないコード行番号。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>コマンドパレットと選択ツールバー</strong><br>
      <sub><code>Ctrl + K</code> で Omni コマンドパレットを開き、モジュール・モーション強度・6 種のアクセントカラーを即座に切替。テキスト選択時には引用・コピー・解説や Markdown 整形バーを表示します。</sub>
    </td>
    <td width="50%" valign="top">
      <strong>長文チャット最適化と安全な残高照会</strong><br>
      <sub><code>content-visibility: auto</code> による画面外スキップと増分 DOM 監視。Host 側で API キーをローカル隔離したまま、DeepSeek 公式および OpenAI 互換 API の残高と UTC+8 オフピーク時間帯を取得します。</sub>
    </td>
  </tr>
</table>

---

## クイックスタート

DeepSeek Harness の左サイドバーから **プラグイン → プラグインを追加** を開き、以下のいずれかを入力してインストールします。

| 方式 | 入力内容 | 用途 |
| --- | --- | --- |
| **GitHub 直接インストール**（推奨） | `github:basic049/dsh-beautify-prism` | クローン不要で最新版を取得 |
| **バージョン固定** | `https://github.com/basic049/dsh-beautify-prism.git#v0.12.0` | 特定のリリースに固定 |
| **npm パッケージ**（公開後） | `dsh-beautify-prism` | npm レジストリから導入・更新 |

<details>
<summary>CLI・ローカル開発向けインストール／アンインストール</summary>

```powershell
# GitHub からインストール（desktop 以外の profile）
dsh plugin --profile web add github:basic049/dsh-beautify-prism

# ローカル開発用リンク
git clone https://github.com/basic049/dsh-beautify-prism.git
plugin_manager install_bundle target: link:<path-to-dsh-beautify>

# アンインストール
plugin_manager remove_bundle target: dsh-beautify-prism
```

</details>

### ショートカット & コンソール API

| ショートカット / API | 機能 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | **Beautify** 設定画面を開く／閉じる |
| `Ctrl + K`（macOS: `Cmd + K`） | **Omni** グローバルコマンドパレットを開く |
| `__dshBeautify.features()` | 全 29 モジュールの有効状態を確認 |
| `__dshBeautify.setFeature('caret-trail', true)` | 指定モジュールのオン・オフを切替 |
| `__dshBeautify.set('motion', 'balanced')` | モーション強度：`off` \| `subtle` \| `balanced` \| `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | テーマ切替：`obsidian` \| `porcelain` \| `host` |
| `__dshBeautify.reset()` | 設定をデフォルトにリセット |

---

## モジュール一覧

すべてのモジュールは **Beautify** 設定画面またはコンソールから個別に切り替え可能で、オフにすると `env.teardown()` によりスタイルと DOM ノードが完全に回収されます。

<details open>
<summary><strong>1. テーマ配色と公式「一般設定」統合</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `theme-scheme` | **Obsidian**（`#0E0E11` / `#09090B`）・**Porcelain**・**Host** テーマ | オン |
| 一般設定統合 | ホストの明暗モード、フォントサイズ、ワークフロー表示、折りたたみ条件、コードビュー、リンク挙動、パフォーマンス指標を統合管理 | オン |
| `hud` | サイドバー専用 **Beautify** 設定画面（`Ctrl + Alt + B`）。6 種のアクセントカラー、4 段階モーション、ガラス材質スライダーを搭載 | オン |

</details>

<details>
<summary><strong>2. シェル・ライティング・ホーム画面</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `agy-shell` | 入力欄の再設計、フレーム 0 のツールバー配置、モデル・権限の統合カプセル、コンパクトなテレメトリバー | オン |
| `prism-lighting` | 入力欄上部の `1px` ハイライト、ホバー時の微光、カードエッジの光沢 | オン |
| `home-hero` | 新規セッション向け Studio ホーム背景と控えめな入場トランジション | オン |
| `sidebar-compact` | 左サイドバーのコンパクトな行間、滑らかなホバー反応、アクティブ表示ライン | オン |

</details>

<details>
<summary><strong>3. 入力体験・スムーズキャレット・グローバル操作</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `smooth-caret` | IME 変換と両立する滑らかな入力キャレット | オン |
| `smooth-text` | 入力文字の柔らかなフェードイン表示 | オン |
| `caret-trail` | キャレットに追従する軽量な光の軌跡 | オフ |
| `effort-slider` | 推論レベル選択を連続ドラッグ式のステップスライダーに拡張 | オン |
| `add-rotator` / `menu-motion` | `+` から `×` へのスプリング回転、トリガー基点のメニュー展開とゴースト退場 | オン |
| `send-ripple` / `voice-pill` | 送信時のリップル演出とコンパクトな音声入力インジケーター | オン |
| `omni` | `Ctrl + K` でモジュール・モーション・アクセントカラーを即座に切り替えるコマンドパレット | オン |
| `selection-bar` | テキスト選択バー：会話・ファイルでは引用／コピー／解説、入力欄では Markdown 整形を表示（右クリックメニューは維持） | オン |

</details>

<details>
<summary><strong>4. 会話ストリーム・ワークフロー・コード表示</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `workflow-polish` | 途中反転にも対応した実高さアコーディオン＋クロスフェード（ツール実行・思考ブロック・ステップ群・ターン概要） | オン |
| `thought-veil` | 思考プロセスと本回答を視覚的に分けるニュートラルな背景と左側の細線 | オン |
| `message-enter` | 新規メッセージの滑らかな配置モーション（過去セッション切替時は発火しない） | オン |
| `scroll-fade` / `scroll-nav` | 上下端のフェードマスク、スムーズスクロール、右端メッセージナビゲーション | オン |
| `view-transition` | セッション切替および会話／トレース／コンテキスト切替のスライド下線と GPU トランジション | オン |
| `diff-polish` / `code-lineno` | コードレビュー Diff の視認性向上、コピー時に混入しない行番号列と行数ラベル | オン |

</details>

<details>
<summary><strong>5. ファイル体験と右サイドバー IDE ナビゲーション</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `file-chips` | 25 言語以上のカラー SVG アイコン付きインラインファイルカード（通常のインラインコードと明確に区別） | オン |
| `file-preview-first` | ツール行のファイル名クリックでまずインラインプレビューを展開し、右端にサイドバーボタンを配置 | オン |
| `sidebar-no-guide` | ファイルや Diff を開く際にデフォルトの「はじめに」ペインを自動で閉じる | オン |
| `sidebar-file-nav` | クリック可能なパスパンくずリスト＋キーボード検索対応のディレクトリポップオーバー | オン |
| `fileNavStrip` | 横型ファイル切替バー（サブディレクトリ表記付き）とドラッグ進捗バー | オフ |

</details>

<details>
<summary><strong>6. パフォーマンス最適化と残高照会</strong></summary>

| モジュール | 説明 | 初期状態 |
| --- | --- | --- |
| `perf-boost` | 長文会話・巨大ファイルへの `content-visibility: auto` 適用、セッション切替時の負荷軽減、増分 DOM 監視 | オン |
| Host 残高照会 | `src/host/` で API キーをサーバー側に隔離し、DeepSeek 公式・OpenAI 互換 API の残高と UTC+8 オフピーク時間帯を取得 | オン |

</details>

---

## アーキテクチャ

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/arch-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/arch-light.svg">
  <img alt="dsh-beautify アーキテクチャ図" src="../assets/arch-dark.svg" width="100%">
</picture>

---

## ローカル開発

```powershell
# client.js をビルド
npm run build

# src/client/ を監視して自動ビルド
npm run watch

# 構文チェック
npm run check

# ヘッドレス Chrome によるモーション回帰テスト
npm run test:rotator
npm run test:menu
```

---

## 謝辞

本プロジェクトの設計・実装にあたり、以下のオープンソースプロジェクトを参考にしています。

- **obsidian-prism** — サーフェス階層、スムーズキャレット、Omni パレット、全体的なインタラクション設計
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)（Microqian2th, MIT）— Codex 風連続推論スライダーとパーティクルエンジン
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance)（Andrew111888）— マルチプロバイダー残高照会および時間帯別料金設計
- [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance)（wzy816）— Host 側キー隔離スナップショット構成
- [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget)（LL-cmyk-so）— 残高アラート・内訳表示の設計
- **dsh-our-free-model**（DeepSeek Harness コミュニティ）— `webServer` ルート登録と Cordis 子 Fiber 連携
- [Lucide Icons](https://lucide.dev)（ISC）— アイコンストローク設計基準

## License

[MIT](../../LICENSE)
