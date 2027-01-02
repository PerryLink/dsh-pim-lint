# PIM Catalog Lint (`dsh-pim-lint`)

Pure local, read-only PIM catalog CSV linter for DeepSeek Harness — checks required columns, duplicate SKUs, duplicate GTINs, GS1 check digits, 18-digit SSCCs, and 2-decimal price precision before publish, reporting every issue by `SKU / field / error code`.

![dsh-pim-lint quickstart output](assets/quickstart.png)

## Who It Is For

- E-commerce operations, PIM, and supply-chain teams validating UTF-8 CSV product catalogs exported from ERP or spreadsheets before listing or repricing.
- Analysts verifying GTIN-8/12/13/14 check digits, GTIN-14 packaging indicators (`0`, `1–8`, `9`), or 18-digit SSCC logistics codes.
- Teams requiring strictly in-memory read-only (`R0`) validation with zero network calls and zero edits to source CSVs.

## Key Capabilities

- **Full-Table Catalog Lint (`pim_validate`)**: Checks required headers (`sku`, `title`, `gtin`, `price`), case-insensitive duplicate SKUs, duplicate GTINs, GS1 check digits, non-negative prices, and 2-decimal precision.
- **GTIN Checksum & Structure (`pim_gtin_check` / `pim_gtin_structure`)**: Validates GTIN-8/12/13/14 with GS1 3/1-weighted mod-10 checksums and decodes GTIN-14 packaging indicators plus `variable_measure`.
- **18-Digit SSCC Check (`pim_sscc_check`)**: Strips whitespace and cleanly separates format errors (`E_PIM_SSCC_FORMAT`) from mod-10 checksum errors (`E_PIM_SSCC_CHECKSUM`).
- **Strict CSV Guards**: Explicitly throws on header-only CSVs (`E_PIM_CSV_EMPTY`), missing required headers (`E_PIM_HEADER`), and mismatched column counts (`E_PIM_CSV_ROW`).

![dsh-pim-lint workflow diagram](assets/dsh-pim-lint-flow-v5-light.svg)

## Try This First After Install

> Validate this product catalog CSV with `pim_validate` for duplicate SKUs, GTIN check digits, and 2-decimal price precision, grouping issues by SKU.

*(Bundled sample: `samples/quickstart/input/catalog.csv`, ready to run out of the box.)*

## Safety & Scope Boundaries

- **Read-Only (`R0`), Zero Side Effects**: Runs purely in local memory; never writes to `$DSH_HOME`, never modifies source CSVs, and makes zero network requests.
- **Recommended Payload Size**: Keep individual CSVs at or below `5 MB` (~20,000 rows); split larger catalogs by category or brand.
- **Alpha Scope**: Validates local catalog data and GS1 encoding only; does not connect to marketplace/ERP APIs or replace official GS1 registration.
