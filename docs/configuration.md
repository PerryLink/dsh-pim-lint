# Configuration & Reference (`dsh-pim-lint`)

`dsh-pim-lint` has no Schemastery plugin configuration keys; `cordis.patch.yml` inserts a single plugin row:

```yaml
- insert:
    - id: dsh-pim-lint
      name: dsh-pim-lint
```

## Tool Parameters

All four tools are read-only (`R0`), pure local, and never write to disk or access the network.

| Tool | Parameter | Required | Description |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | Yes | Full UTF-8 CSV text (with or without BOM). Header must include `sku`, `title`, `gtin`, `price` (case-insensitive; extra columns allowed). |
| `pim_gtin_check` | `gtin` | Yes | 8, 12, 13, or 14-digit numeric GTIN string to validate with GS1 mod-10 check digit. |
| `pim_gtin_structure` | `gtin` | Yes | GTIN string to parse into format, checksum result, GTIN-14 packaging indicator (`0`, `1–8`, `9`), and `variable_measure` flag. |
| `pim_sscc_check` | `sscc` | Yes | 18-digit SSCC string (whitespace stripped before format and mod-10 validation). |

## Error Code Reference (12 Codes)

| Code | Trigger Condition | Behavior |
| --- | --- | --- |
| `E_PIM_CSV_EMPTY` | Header present with zero product rows | Throws |
| `E_PIM_HEADER` | Missing any required column (`sku`, `title`, `gtin`, `price`) | Throws (missing column in `detail`) |
| `E_PIM_CSV_ROW` | Row column count mismatches header | Throws (row index and count in `detail`) |
| `E_PIM_SKU_REQUIRED` | Empty SKU cell | Reported in `issues[]` |
| `E_PIM_SKU_DUPLICATE` | Duplicate SKU (case-insensitive) | Reported in `issues[]` |
| `E_PIM_TITLE_REQUIRED` | Empty title cell | Reported in `issues[]` |
| `E_PIM_GTIN_INVALID` | Invalid GTIN length, characters, or mod-10 check digit | Reported in `issues[]` |
| `E_PIM_GTIN_DUPLICATE` | Duplicate GTIN across rows | Reported in `issues[]` |
| `E_PIM_PRICE_INVALID` | Empty, non-numeric, or negative price | Reported in `issues[]` |
| `E_PIM_PRICE_PRECISION` | Price exceeds 2 decimal places | Reported in `issues[]` |
| `E_PIM_SSCC_FORMAT` | SSCC is not 18 digits after trimming whitespace | Returned in `reason` |
| `E_PIM_SSCC_CHECKSUM` | SSCC fails mod-10 check digit | Returned in `reason` |
