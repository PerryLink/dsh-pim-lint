# dsh-pim-lint

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Pure local PIM catalog CSV linter for DeepSeek Harness — checks required columns, duplicate SKUs, duplicate GTINs, GS1 check digits, SSCCs, and price precision before publish.**

![dsh-pim-lint real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,659** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-pim-lint); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-pim-lint` validates UTF-8 CSV product catalogs exported from PIM, ERP, or spreadsheet tools before listing or repricing. It checks required columns, duplicate SKUs, duplicate or invalid GTINs, and price precision, reporting every issue as a structured `SKU / field / error code` list.

The plugin registers four read-only (`R0`) tools — `pim_validate`, `pim_gtin_check`, `pim_gtin_structure`, and `pim_sscc_check` — running entirely in local memory with zero network access, zero model calls, and zero modifications to source files.

## Quick Start

Install the plugin into your DeepSeek Harness profile:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

Verify registration and run the bundled synthetic quickstart check:

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-pim-lint
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-pim-lint
node samples/quickstart/run.mjs --check
```

**First-run chat prompt:** *"Validate this product catalog CSV with `pim_validate` for duplicate SKUs, GTIN check digits, and 2-decimal price precision, grouping issues by SKU."*

## Core Capabilities

- **Full-table catalog validation (`pim_validate`)**: Validates required headers (`sku`, `title`, `gtin`, `price`), case-insensitive duplicate SKUs, duplicate GTINs, GTIN check digits, non-negative prices, and 2-decimal precision.
- **GS1 GTIN check-digit validation (`pim_gtin_check`)**: Verifies GTIN-8/12/13/14 using GS1 3/1-weighted mod-10 checksums, rejecting invalid lengths or non-numeric characters.
- **GTIN-14 structure breakdown (`pim_gtin_structure`)**: Decodes format, checksum status, packaging indicator (`0` base unit, `1–8` packaging level, `9` variable measure), and `variable_measure` flag.
- **18-digit SSCC validation (`pim_sscc_check`)**: Strips whitespace and separates format errors (`E_PIM_SSCC_FORMAT`) from mod-10 checksum errors (`E_PIM_SSCC_CHECKSUM`).
- **Strict CSV guards**: Explicitly throws on header-only files (`E_PIM_CSV_EMPTY`), missing required headers (`E_PIM_HEADER`), and mismatched column counts (`E_PIM_CSV_ROW`).

## How It Works

![dsh-pim-lint validation and barcode probe architecture](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **Channel A (Catalog CSV validation)**: Runs CSV structural guards before evaluating every row against the 4-field × 7-rule matrix, returning row count and `issues[]`.
2. **Channel B (Single-code probes)**: Validates standalone GTINs and 18-digit SSCCs for format, structure, and GS1 mod-10 check digits.
3. **In-memory read-only output**: Returns findings directly to the agent without writing temporary files or touching `$DSH_HOME`.

![dsh-pim-lint quickstart real CLI output](docs/assets/quickstart.png)

## Commands, Tools & UI

`dsh-pim-lint` registers four read-only (`R0`) agent tools (no standalone slash commands or Web UI panels):

| Tool | Required Parameter | Risk | Purpose |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | Validate `sku,title,gtin,price` CSV rows and return issue list |
| `pim_gtin_check` | `gtin` | R0 | Verify GTIN-8/12/13/14 check digits |
| `pim_gtin_structure` | `gtin` | R0 | Decode GTIN format, packaging indicator, and variable-measure flag |
| `pim_sscc_check` | `sscc` | R0 | Validate 18-digit SSCC format and mod-10 check digit |

Full parameter details and all 12 error codes are documented in [docs/configuration.md](docs/configuration.md).

## Configuration

`dsh-pim-lint` has no Schemastery plugin config keys; `cordis.patch.yml` inserts a single plugin row, and all inputs are passed per tool call. See [docs/configuration.md](docs/configuration.md) for the complete reference.

## Security Boundaries, Permissions & Known Limitations

- **Read-only (`R0`), zero side effects**: Never writes to `$DSH_HOME`, never creates temp files, never modifies source CSVs, and makes zero network requests.
- **Recommended table size**: Keep individual CSV payloads at or below `5 MB` (~20,000 rows); split larger catalogs by category or brand.
- **Scope boundary**: Validates local catalog data and GS1 barcodes only; does not connect to ERP/marketplace APIs or replace official GS1 registration.
- **Alpha verification**: Verified with public/synthetic fixtures (`pnpm gate` and `ACCEPTANCE.csv`).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Input encoding**: UTF-8 CSV (with or without BOM)

## Extensions & Advanced Usage

- **Troubleshooting error codes**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for symptom/cause/action guidance on CSV-level errors.
- **Re-running acceptance gates**: Run `pnpm run check` or `pnpm gate` locally to verify lint, typecheck, unit tests, and `ACCEPTANCE.csv` hashes.

## FAQ

**Do I need to strip extra columns beyond `sku,title,gtin,price` from my CSV?**
No. Header matching is case-insensitive, extra columns are allowed, and `gtin` cells may be empty.

**Will `dsh-pim-lint` automatically edit my CSV to fix errors?**
No. All four tools are strictly read-only (`R0`) and return structured issue reports without modifying source files.

**What does the leading digit in a GTIN-14 represent?**
Under GS1 rules, the leading packaging indicator is `0` for a base unit, `1–8` for packaging levels, and `9` for variable-measure items — decoded directly by `pim_gtin_structure`.

## Ecosystem & Interoperability

`dsh-pim-lint` is part of the PerryLink DeepSeek Harness plugin family and pairs with other read-only QA and catalog-check plugins. See [docs/family.md](docs/family.md) for the full PerryLink plugin catalog.

## Development & License

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->
