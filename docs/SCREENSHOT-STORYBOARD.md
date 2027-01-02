# dsh-pim-lint 市场截图分镜（Screenshot Storyboard）

| 序号 | 画面主题 | 对应资产 | 画面重点 |
| --- | --- | --- | --- |
| 1 | 快速上手首图 | `docs/assets/quickstart.png` | 展示自带 12 行目录样例 `catalog.csv` 与 2 条单码的校验输出（SKU / 字段 / 错误码） |
| 2 | Web UI 工具卡片 | `docs/assets/dsh-pim-lint-tool-card-2026-12-13.png` | 展示 `pim_validate`、`pim_gtin_check`、`pim_gtin_structure`、`pim_sscc_check` 真实卡片效果 |
| 3 | 双通道校验流程图 | `docs/assets/dsh-pim-lint-flow-v5-light.svg` | 展示通道 A（整表 CSV 4 字段 × 7 规则）与通道 B（GTIN/SSCC 单码探针）纯内存只读链路 |

## 脱敏与合规要求

- 截图与样例仅使用随包公开合成商品目录（`samples/quickstart/input/catalog.csv`），不含真实商家价格策略或内部 ERP 编码。
- 明确保留纯本地只读（R0）、单次 ≤ 5 MB 建议与 `alpha` 非官方注册替代声明。
