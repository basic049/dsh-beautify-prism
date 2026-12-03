# dsh-beautify-prism

![dsh-beautify-prism](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/hero-dark.svg)

[简体中文](https://github.com/basic049/dsh-beautify-prism/blob/main/README.md) · [English](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.en.md) · [繁體中文](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.zh-TW.md) · **日本語**

[![npm](https://img.shields.io/npm/v/dsh-beautify-prism?style=flat-square&color=4f8dff&labelColor=18181b)](https://www.npmjs.com/package/dsh-beautify-prism) [![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml) [![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/package.json) [![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)

> **DeepSeek Harness（dsh）Web GUI** 向けのゼロ依存 UI・インタラクション拡張プラグイン。Antigravity と `obsidian-prism` のクラフトを融合し、29 個の独立モジュールすべてが個別オン・オフ、ホットリロード、残留物ゼロのアンロード（`env.teardown()`）に対応します。

## クイックスタート

DeepSeek Harness の左サイドバーから **プラグイン → プラグインを追加** を開き、以下を入力してインストールします。

```text
dsh-beautify-prism
```

CLI インストール（Web Profile）：

```powershell
dsh plugin --profile web add dsh-beautify-prism
```

## 主な特徴

- **デュアルテーマとネイティブ設定画面**：**Obsidian**（`#0E0E11`）・**Porcelain**・**Host** の 3 テーマに対応。サイドバーの **Beautify** 設定画面（`Ctrl + Alt + B`）で公式の一般設定を一元管理できます。
- **入力ワークベンチとスムーズキャレット**：プリズムハイライト付き入力欄、フレーム 0 ツールバー配置、押下フィードバック付きモデル／権限カプセル、IME 対応スムーズキャレット、入力＆削除のフェード演出、ステップ推論スライダーを搭載。
- **中断可能な連続モーション**：GPU 専用属性（`transform` / `opacity`）で `off` / `subtle` / `balanced` / `ultra` の 4 段階モーション強度を提供。
- **IDE クラスのファイル・コード体験**：25 言語以上の SVG ファイルチップ、インラインプレビュー優先クリック、パンくず＋キーボード検索ディレクトリ、Diff 美化、コピー非混入の行番号表示。
- **コマンドパレットと選択ツールバー**：`Ctrl + K` で Omni コマンドパレットを起動。テキスト選択時に引用・コピー・解説や Markdown 整形バーを表示します。
- **長文最適化とリアルタイムテレメトリ**：`content-visibility: auto` による画面外スキップ、コンテキスト使用量・生成速度・キャッシュヒット率・Host 隔離残高照会に対応。

## ショートカット & コンソール API

| ショートカット / API | 機能 |
| --- | --- |
| `Ctrl + Alt + B`（macOS: `Cmd + Alt + B`） | **Beautify** 設定画面を開く／閉じる |
| `Ctrl + K`（macOS: `Cmd + K`） | **Omni** コマンドパレットを開く |
| `__dshBeautify.features()` | 全 29 モジュールの状態一覧 |
| `__dshBeautify.setFeature('caret-trail', true)` | 指定モジュールのオン・オフ切替 |
| `__dshBeautify.set('motion', 'balanced')` | モーション強度：`off` / `subtle` / `balanced` / `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | テーマ切替：`obsidian` / `porcelain` / `host` |
| `__dshBeautify.reset()` | 設定をデフォルトにリセット |

## モジュール一覧

| カテゴリ | モジュール | 初期状態 |
| --- | --- | --- |
| テーマ・設定 | `theme-scheme`、`hud`、一般設定統合 | オン |
| シェル・ホーム | `agy-shell`、`prism-lighting`、`home-hero`、`sidebar-compact` | オン |
| 入力・操作 | `smooth-caret`、`smooth-text`、`effort-slider`、`add-rotator`、`menu-motion`、`send-ripple`、`voice-pill`、`omni`、`selection-bar` | オン（`caret-trail` はオフ） |
| 会話・コード | `workflow-polish`、`thought-veil`、`message-enter`、`scroll-fade`、`scroll-nav`、`view-transition`、`diff-polish`、`code-lineno` | オン |
| ファイル・側欄 | `file-chips`、`file-preview-first`、`sidebar-no-guide`、`sidebar-file-nav` | オン（`fileNavStrip` はオフ） |
| 最適化・残高 | `perf-boost`、Host 側残高＆オフピーク照会 | オン |

## アーキテクチャ & 開発

![dsh-beautify-prism Architecture](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/arch-dark.svg)

```powershell
npm run build
npm run watch
npm run check
```

## License

[MIT](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)
