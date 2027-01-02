# PIM 目录 lint（dsh-pim-lint）

面向 DeepSeek Harness 的纯本地商品目录（PIM）CSV 只读校验插件——上线或调价前一次查清必填列、重复 SKU、重复 GTIN、GS1 校验位、18 位 SSCC 与价格精度问题，按「SKU / 字段 / 错误码」结构化列出。

![dsh-pim-lint 快速上手输出](assets/quickstart.png)

## 适用场景

- 电商运营、商品主数据（PIM）与供应链团队在商品上架或批量调价前，对 ERP/Excel 导出的 UTF-8 CSV 目录做本地质检。
- 需要快速核验 GTIN-8/12/13/14 校验位、GTIN-14 包装指示位（`0`/`1–8`/`9`）或 18 位 SSCC 物流单元码。
- 要求纯内存只读（R0）、不写盘、不联网、不改动原始商品表文件的安全合规环境。

## 核心能力

- **整表目录校验（`pim_validate`）**：检查 `sku`、`title`、`gtin`、`price` 必填表头、大小写不敏感重复 SKU、重复 GTIN、GS1 校验位、非负价格与两位小数精度。
- **GTIN 校验位与结构解析（`pim_gtin_check` / `pim_gtin_structure`）**：按 GS1 3/1 加权 mod-10 校验 GTIN-8/12/13/14，解析 GTIN-14 包装指示位与 `variable_measure` 标志。
- **SSCC 物流单元码校验（`pim_sscc_check`）**：自动剔除空白字符，清晰区分格式错误（`E_PIM_SSCC_FORMAT`）与 mod-10 校验位错误（`E_PIM_SSCC_CHECKSUM`）。
- **严格 CSV 结构守卫**：空数据表（`E_PIM_CSV_EMPTY`）、缺必填表头（`E_PIM_HEADER`）与列数错位行（`E_PIM_CSV_ROW`）均显式抛错，不猜测列位。

![dsh-pim-lint 校验流程图](assets/dsh-pim-lint-flow-v5-light.svg)

## 装完后第一句试试

> 我有一份商品目录 CSV，帮我查重复 SKU、GTIN 校验位和价格精度，把问题按 SKU 列出来。

（随包自带样例：`samples/quickstart/input/catalog.csv`，零准备直接可测。）

## 安全与边界

- **只读零副作用（R0）**：全部计算在本地内存完成，不写 `$DSH_HOME`、不生成临时文件、不修改原 CSV、零外联请求。
- **规模建议**：单次 CSV 建议 ≤ 5 MB（约 2 万行），更大目录建议按类目或品牌分批校验。
- **范围声明**：仅覆盖本地主数据与 GS1 编码校验，不直连电商平台或 ERP，不替代 GS1 官方注册；当前处于公开合成样例 `alpha` 阶段。
