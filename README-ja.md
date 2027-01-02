# dsh-pim-lint

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの完全ローカル PIM 商品カタログ CSV リンター。公開前に必須列、重複 SKU、重複 GTIN、GS1 チェックデジット、SSCC、価格精度を一括検証します。**

![dsh-pim-lint ツールカード](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ローカル読み取り専用（R0）

## 概要

`dsh-pim-lint` は商品マスタ公開・価格改定前に UTF-8 CSV カタログを検証し、すべての問題を構造化された `SKU / field / error code` リストで返します。`pim_validate`、`pim_gtin_check`、`pim_gtin_structure`、`pim_sscc_check` の 4 つの読み取り専用（R0）ツールを登録し、ネットワーク通信・モデル呼び出し・ファイル変更を一切行いません。

## クイックスタート

DeepSeek Harness プロファイルにインストールします：

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

同梱サンプルで動作確認します：

```bash
node samples/quickstart/run.mjs --check
```

## 主な機能

- **カタログ一括検証（`pim_validate`）**：必須列（`sku`、`title`、`gtin`、`price`）、大文字小文字を区別しない重複 SKU、重複 GTIN、GTIN チェックデジット、非負価格、小数第 2 位精度を検証します。
- **GS1 GTIN 検証（`pim_gtin_check`）**：GS1 3/1 重み付け mod-10 で GTIN-8/12/13/14 を検査します。
- **GTIN-14 構造解析（`pim_gtin_structure`）**：形式、包装インジケータ（`0`、`1–8`、`9`）、`variable_measure` を解析します。
- **18 桁 SSCC 検証（`pim_sscc_check`）**：形式エラー（`E_PIM_SSCC_FORMAT`）とチェックデジットエラー（`E_PIM_SSCC_CHECKSUM`）を分離報告します。
- **厳格な CSV ガード**：空データ（`E_PIM_CSV_EMPTY`）、必須ヘッダー欠落（`E_PIM_HEADER`）、列数不一致（`E_PIM_CSV_ROW`）を明示的に報告します。

## 動作の仕組み

![dsh-pim-lint ワークフロー図](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **チャネル A（カタログ CSV 検証）**：CSV 構造を検証後、全行を 4 項目 × 7 ルールで検査し `issues[]` を返します。
2. **チャネル B（単一コード検証）**：単一の GTIN / 18 桁 SSCC を即時解析します。
3. **インメモリ読み取り専用**：ファイル書き込みや `$DSH_HOME` への保存は行いません。

![dsh-pim-lint quickstart 出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

4 つの読み取り専用（R0）ツールを登録します（独自スラッシュコマンドや Web UI はありません）：

| ツール | 必須パラメータ | リスク | 役割 |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | `sku,title,gtin,price` CSV を検証し問題リストを返却 |
| `pim_gtin_check` | `gtin` | R0 | GTIN-8/12/13/14 チェックデジットを検証 |
| `pim_gtin_structure` | `gtin` | R0 | GTIN 形式・包装インジケータ・不定貫フラグを解析 |
| `pim_sscc_check` | `sscc` | R0 | 18 桁 SSCC の形式と mod-10 チェックデジットを検証 |

全 12 エラーコードと詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーはありません。すべての入力はツール呼び出し時のパラメータとして渡します。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **読み取り専用（R0）・副作用ゼロ**：`$DSH_HOME` への書き込み、一時ファイル作成、元 CSV 変更、ネットワーク通信は一切行いません。
- **推奨サイズ**：1 回あたり `5 MB`（約 2 万行）以下を推奨します。
- **適用範囲**：ローカルのカタログと GS1 規格検証のみ対象とし、公式 GS1 登録や ERP 連携の代替ではありません（現在 `alpha` 段階）。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **文字コード**：UTF-8 CSV（BOM あり／なし対応）

## 拡張と応用

- **トラブルシューティング**：[TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。
- **受け入れゲートの再現**：`pnpm run check` または `pnpm gate` を実行します。

## FAQ

**`sku,title,gtin,price` 以外の列を削除する必要がありますか？**
いいえ。ヘッダーは大文字小文字を区別せず、追加列や空の `gtin` セルも許容されます。

**エラーが見つかった CSV は自動修正されますか？**
いいえ。すべて読み取り専用（R0）であり、元ファイルは変更されません。

**GTIN-14 の先頭桁は何を意味しますか？**
GS1 規格により `0` は基本単位、`1–8` は包装階層、`9` は不定貫商品を表します。

## エコシステムと相互運用

`dsh-pim-lint` は PerryLink DSH プラグイン群の一部です。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install --frozen-lockfile
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
