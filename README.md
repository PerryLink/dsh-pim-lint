# dsh-pim-lint

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的纯本地商品目录（PIM）CSV 校验插件——上线前一次查清必填列、重复 SKU、重复 GTIN、GS1 校验位、SSCC 与价格精度问题。**

![dsh-pim-lint 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 纯本地只读（R0）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,659**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-pim-lint)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 我有一份商品目录 CSV，帮我查重复 SKU、GTIN 校验位和价格精度，把问题按 SKU 列出来。

## 简介

`dsh-pim-lint` 为商品主数据上线与调价前的第一公里提供纯本地只读校验。它读取从 PIM、ERP 或 Excel 导出的 UTF-8 CSV 商品目录，按 GS1 规则核验条码并逐行检查必填字段、重复编码与价格格式，将每条问题输出为结构化的「SKU / 字段 / 错误码」清单。

插件注册四个只读（R0）代理工具：`pim_validate`、`pim_gtin_check`、`pim_gtin_structure` 与 `pim_sscc_check`。全部计算均在本机内存完成，不联网、不调用外部模型、不修改源 CSV 文件，也不向 `$DSH_HOME` 写入状态。

## 快速上手

在 DeepSeek Harness Profile 中安装插件：

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

确认已注册并运行随包合成样例自检（12 行目录 + 2 条单码）：

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-pim-lint
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-pim-lint
node samples/quickstart/run.mjs --check
```

在 DSH 对话中可直接输入：

```text
我有一份商品目录 CSV，帮我查重复 SKU、GTIN 校验位和价格精度，把问题按 SKU 列出来。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **整表目录校验（`pim_validate`）**：一次检查必填列（`sku`、`title`、`gtin`、`price`）、大小写不敏感的重复 SKU、重复 GTIN、GTIN 校验位、非负价格与最多两位小数精度。
- **GTIN 校验位核验（`pim_gtin_check`）**：按 GS1 3/1 加权 mod-10 算法核对 GTIN-8/12/13/14，拒绝非法长度或非数字字符。
- **GTIN-14 结构解析（`pim_gtin_structure`）**：识别格式、校验位结果、包装指示位（`0` 基础单元、`1–8` 包装层级、`9` 变度量）与 `variable_measure` 标志。
- **18 位 SSCC 物流单元码校验（`pim_sscc_check`）**：自动剔除空白字符，并将格式错误（`E_PIM_SSCC_FORMAT`）与 mod-10 校验位错误（`E_PIM_SSCC_CHECKSUM`）清晰区分。
- **严格 CSV 结构守卫**：空数据表（`E_PIM_CSV_EMPTY`）、缺必填表头（`E_PIM_HEADER`）与列数错位行（`E_PIM_CSV_ROW`）均显式抛错，不猜测列位。

## 工作原理

![dsh-pim-lint 校验与单码探针流程](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **通道 A（整表 CSV 校验）**：先通过 CSV 结构守卫验证表头与列数一致性，再对每一行执行 4 字段 × 7 规则矩阵检查，汇总返回行数与 `issues[]`。
2. **通道 B（单码即时探针）**：对单个 GTIN 或 18 位 SSCC 执行格式拆解与 GS1 mod-10 校验，直接返回结构化结果。
3. **纯内存只读返回**：所有输出直接返回给代理与终端，不落盘、不改写原始文件。

![dsh-pim-lint quickstart 真实运行输出](docs/assets/quickstart.png)

## 命令、工具与界面

插件注册四个只读（R0）代理工具（无独立斜杠命令或 Web 面板）：

| 工具名 | 必填参数 | 风险等级 | 用途说明 |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | 校验含 `sku,title,gtin,price` 的 UTF-8 CSV 并返回行数与问题清单 |
| `pim_gtin_check` | `gtin` | R0 | 校验 GTIN-8/12/13/14 校验位 |
| `pim_gtin_structure` | `gtin` | R0 | 解析 GTIN 格式、包装指示位与变度量标志 |
| `pim_sscc_check` | `sscc` | R0 | 校验 18 位 SSCC 格式与 mod-10 校验位 |

完整参数说明与全部 12 个错误码表见 [docs/configuration.md](docs/configuration.md)。

## 配置

`dsh-pim-lint` 没有 Schemastery 配置键，`cordis.patch.yml` 仅声明单行插件插入；所有输入均在调用工具时作为参数传入。完整参数与 12 个错误码定义见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **只读零副作用（R0）**：不写 `$DSH_HOME`、不生成临时文件、不修改原 CSV、无任何外联网络请求。
- **输入规模建议**：单次传入建议不超过 5 MB（约 2 万行）；更大目录建议按类目或品牌拆分后再校验。
- **非官方渠道审核替代**：仅覆盖本地主数据与 GS1 编码规则校验，不直连电商平台或 ERP，亦不替代 GS1 官方注册。
- **验收状态**：当前处于 alpha 阶段，随包附带公开合成样例验收门禁（`pnpm gate` 与 `ACCEPTANCE.csv`）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **字符编码**：UTF-8 CSV（支持带或不带 BOM）

## 扩展与进阶

- **排查错误码**：CSV 级报错与修复建议汇总于仓库根目录 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。
- **复现验收门禁**：在源码目录执行 `pnpm run check` 或 `pnpm gate` 可完整重跑 lint、typecheck、单元测试与 `ACCEPTANCE.csv` 哈希门禁。

## FAQ

**CSV 里除了 `sku,title,gtin,price` 之外还有其他业务列，需要删掉吗？**
不需要。表头大小写不敏感，且允许包含任意额外业务列；`gtin` 单元格也允许为空。

**校验完成后会自动帮我修复 CSV 文件里的错误吗？**
不会。四个工具全部为只读（R0），只返回精确到 SKU、字段与错误码的问题清单，原文件保持不变。

**为什么 GTIN-14 的首位数字会有不同含义？**
按 GS1 规范，GTIN-14 首位为包装指示位：`0` 表示基础单元，`1–8` 表示不同包装层级，`9` 表示变度量商品，可通过 `pim_gtin_structure` 直接解析。

## 生态与互操作

`dsh-pim-lint` 属于 PerryLink DeepSeek Harness 插件家族，可与其他只读质检和结构化报告插件协同用于供应链与商品运营工作流。完整的 PerryLink 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install --frozen-lockfile
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
