# dsh-pim-lint

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的純本地商品目錄（PIM）CSV 檢核外掛——上線前一次查清必填欄、重複 SKU、重複 GTIN、GS1 檢核碼、SSCC 與價格精度問題。**

![dsh-pim-lint 工具卡片](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 純本地唯讀（R0）

## 簡介

`dsh-pim-lint` 為商品主資料上線與調價前提供純本地唯讀檢核，讀取 UTF-8 CSV 商品目錄並按 GS1 規則核驗條碼，將每筆問題輸出為結構化「SKU / 欄位 / 錯誤碼」清單。外掛註冊 4 個唯讀（R0）工具：`pim_validate`、`pim_gtin_check`、`pim_gtin_structure`、`pim_sscc_check`，全程於本機記憶體完成，不聯網、不呼叫模型、不改寫原檔。

## 快速上手

在 DeepSeek Harness Profile 中安裝外掛：

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

執行隨附合成範例自檢：

```bash
node samples/quickstart/run.mjs --check
```

## 核心能力

- **整表目錄檢核（`pim_validate`）**：一次檢查 `sku`、`title`、`gtin`、`price` 必填欄、大小寫不敏感重複 SKU、重複 GTIN、GTIN 檢核碼、非負價格與兩位小數精度。
- **GTIN 檢核碼核驗（`pim_gtin_check`）**：依 GS1 3/1 加權 mod-10 驗證 GTIN-8/12/13/14。
- **GTIN-14 結構解析（`pim_gtin_structure`）**：識別格式、包裝指示位（`0`、`1–8`、`9`）與 `variable_measure`。
- **18 位 SSCC 檢核（`pim_sscc_check`）**：區分格式錯誤（`E_PIM_SSCC_FORMAT`）與 mod-10 檢核碼錯誤（`E_PIM_SSCC_CHECKSUM`）。
- **嚴格 CSV 結構守衛**：空表（`E_PIM_CSV_EMPTY`）、缺表頭（`E_PIM_HEADER`）與欄數錯位（`E_PIM_CSV_ROW`）皆顯式報錯。

## 工作原理

![dsh-pim-lint 檢核流程](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **通道 A（整表 CSV 檢核）**：先驗證表頭與欄數，再逐列執行 4 欄位 × 7 規則矩陣，回傳列數與 `issues[]`。
2. **通道 B（單碼即時探針）**：對單個 GTIN 或 18 位 SSCC 執行格式與 mod-10 檢核。
3. **純記憶體唯讀回傳**：不落盤、不修改原檔。

![dsh-pim-lint quickstart 輸出](docs/assets/quickstart.png)

## 命令、工具與介面

外掛註冊四個唯讀（R0）代理工具（無獨立斜線命令或 Web 面板）：

| 工具名 | 必填參數 | 風險等級 | 用途說明 |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | 檢核含 `sku,title,gtin,price` 的 UTF-8 CSV 並回傳問題清單 |
| `pim_gtin_check` | `gtin` | R0 | 檢核 GTIN-8/12/13/14 檢核碼 |
| `pim_gtin_structure` | `gtin` | R0 | 解析 GTIN 格式、包裝指示位與變度量標誌 |
| `pim_sscc_check` | `sscc` | R0 | 檢核 18 位 SSCC 格式與 mod-10 檢核碼 |

完整參數與 12 個錯誤碼見 [docs/configuration.md](docs/configuration.md)。

## 設定

`dsh-pim-lint` 無 Schemastery 設定鍵，`cordis.patch.yml` 僅宣告單列外掛插入，所有輸入於呼叫工具時傳入。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **唯讀零副作用（R0）**：不寫 `$DSH_HOME`、不產生暫存檔、不修改原 CSV、無外聯請求。
- **建議規模**：單次建議 ≤ 5 MB（約 2 萬列），更大目錄請分批檢核。
- **範圍邊界**：僅檢核本地主資料與 GS1 規則，不直連平台/ERP，亦不替代 GS1 官方註冊；目前處於 `alpha` 階段。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **編碼**：UTF-8 CSV（支援帶或不帶 BOM）

## 擴充與進階

- **排查錯誤碼**：見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。
- **複現驗收門禁**：執行 `pnpm run check` 或 `pnpm gate`。

## FAQ

**CSV 含額外業務欄需要刪掉嗎？**
不需要。表頭大小寫不敏感，允許額外欄位，`gtin` 亦允許為空。

**檢核後會自動修改原 CSV 嗎？**
不會。四個工具皆為唯讀（R0），原檔案保持不變。

**GTIN-14 首碼代表什麼？**
依 GS1 規範，`0` 為基礎單元、`1–8` 為包裝層級、`9` 為變度量商品。

## 生態與互操作

`dsh-pim-lint` 屬於 PerryLink DeepSeek Harness 外掛家族，完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install --frozen-lockfile
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款開源。
