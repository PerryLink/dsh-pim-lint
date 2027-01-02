# dsh-pim-lint

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Linter CSV local puro de catálogos PIM para DeepSeek Harness — verifica colunas obrigatórias, SKUs duplicados, GTINs duplicados, dígitos verificadores GS1, SSCCs e precisão de preços antes da publicação.**

![dsh-pim-lint real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,659** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-pim-lint); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-pim-lint` valida catálogos de produtos CSV em UTF-8 exportados de ferramentas PIM, ERP ou planilhas antes da publicação ou remarcação de preços. Ele verifica colunas obrigatórias, SKUs duplicados, GTINs duplicados ou inválidos e precisão de preços, relatando cada problema como uma lista estruturada `SKU / field / error code`.

O plugin registra quatro ferramentas somente leitura (`R0`) — `pim_validate`, `pim_gtin_check`, `pim_gtin_structure` e `pim_sscc_check` — executando inteiramente em memória local com zero acesso à rede, zero chamadas de modelo e zero modificações nos arquivos de origem.

## Início rápido

Instale o plugin no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

Verifique o registro e execute a verificação sintética de início rápido incluída:

```bash
dsh --profile <profile> --dump-config | grep dsh-pim-lint
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-pim-lint
node samples/quickstart/run.mjs --check
```

Em seguida, peça ao seu agente DSH para validar um CSV de catálogo quanto a SKUs duplicados, dígitos verificadores GTIN e precisão de preços.

## Recursos principais

- **Validação completa do catálogo (`pim_validate`)**: Valida cabeçalhos obrigatórios (`sku`, `title`, `gtin`, `price`), SKUs duplicados sem distinção entre maiúsculas e minúsculas, GTINs duplicados, dígitos verificadores GTIN, preços não negativos e precisão de 2 casas decimais.
- **Validação de dígito verificador GS1 GTIN (`pim_gtin_check`)**: Verifica GTIN-8/12/13/14 usando somas de verificação GS1 mod-10 com pesos 3/1, rejeitando comprimentos inválidos ou caracteres não numéricos.
- **Análise estrutural de GTIN-14 (`pim_gtin_structure`)**: Decodifica formato, status do checksum, indicador de embalagem (`0` unidade base, `1–8` nível de embalagem, `9` medida variável) e sinalizador `variable_measure`.
- **Validação de SSCC de 18 dígitos (`pim_sscc_check`)**: Remove espaços em branco e separa erros de formato (`E_PIM_SSCC_FORMAT`) de erros de dígito verificador mod-10 (`E_PIM_SSCC_CHECKSUM`).
- **Proteções rigorosas de CSV**: Lança erros explícitos para arquivos apenas com cabeçalho (`E_PIM_CSV_EMPTY`), cabeçalhos obrigatórios ausentes (`E_PIM_HEADER`) e contagens de colunas incompatíveis (`E_PIM_CSV_ROW`).

## Como funciona

![dsh-pim-lint validation and barcode probe architecture](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **Canal A (Validação CSV de catálogo)**: Executa proteções estruturais de CSV antes de avaliar cada linha contra a matriz de 4 campos × 7 regras, retornando a contagem de linhas e `issues[]`.
2. **Canal B (Sondas de código único)**: Valida GTINs individuais e SSCCs de 18 dígitos quanto a formato, estrutura e dígitos verificadores GS1 mod-10.
3. **Saída somente leitura em memória**: Retorna os achados diretamente ao agente sem gravar arquivos temporários nem tocar em `$DSH_HOME`.

![dsh-pim-lint quickstart real CLI output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

`dsh-pim-lint` registra quatro ferramentas de agente somente leitura (`R0`) (sem comandos de barra independentes ou painéis de Web UI):

| Ferramenta | Parâmetro obrigatório | Risco | Finalidade |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | Validar linhas CSV `sku,title,gtin,price` e retornar lista de problemas |
| `pim_gtin_check` | `gtin` | R0 | Verificar dígitos verificadores GTIN-8/12/13/14 |
| `pim_gtin_structure` | `gtin` | R0 | Decodificar formato GTIN, indicador de embalagem e flag de medida variável |
| `pim_sscc_check` | `sscc` | R0 | Validar formato SSCC de 18 dígitos e dígito verificador mod-10 |

Detalhes completos dos parâmetros e todos os 12 códigos de erro estão documentados em [docs/configuration.md](docs/configuration.md).

## Configuração

`dsh-pim-lint` não possui chaves de configuração Schemastery; `cordis.patch.yml` insere uma única linha de plugin, e todas as entradas são passadas por chamada de ferramenta. Consulte [docs/configuration.md](docs/configuration.md) para a referência completa.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura (`R0`), zero efeitos colaterais**: Nunca grava em `$DSH_HOME`, nunca cria arquivos temporários, nunca modifica CSVs de origem e faz zero requisições de rede.
- **Tamanho de tabela recomendado**: Mantenha cargas CSV individuais em até `5 MB` (~20.000 linhas); divida catálogos maiores por categoria ou marca.
- **Limite de escopo**: Valida apenas dados locais de catálogo e códigos de barras GS1; não se conecta a APIs de ERP/marketplace nem substitui o registro oficial GS1.
- **Verificação alfa**: Verificado com fixtures públicos/sintéticos (`pnpm gate` e `ACCEPTANCE.csv`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Codificação de entrada**: CSV UTF-8 (com ou sem BOM)

## Extensões e uso avançado

- **Solução de problemas de códigos de erro**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para orientações de sintoma/causa/ação sobre erros de nível CSV.
- **Reexecução de portas de aceitação**: Execute `pnpm run check` ou `pnpm gate` localmente para verificar lint, typecheck, testes unitários e os hashes de `ACCEPTANCE.csv`.

## Perguntas frequentes

**Preciso remover colunas extras além de `sku,title,gtin,price` do meu CSV?**
Não. A correspondência de cabeçalhos não diferencia maiúsculas de minúsculas, colunas extras são permitidas e células `gtin` podem ficar vazias.

**O `dsh-pim-lint` editará automaticamente meu CSV para corrigir erros?**
Não. Todas as quatro ferramentas são estritamente somente leitura (`R0`) e retornam relatórios estruturados de problemas sem modificar os arquivos de origem.

**O que representa o dígito inicial em um GTIN-14?**
Segundo as regras GS1, o indicador inicial de embalagem é `0` para unidade base, `1–8` para níveis de embalagem e `9` para itens de medida variável — decodificado diretamente por `pim_gtin_structure`.

## Ecossistema e interoperabilidade

`dsh-pim-lint` faz parte da família de plugins PerryLink para DeepSeek Harness e combina com outros plugins somente leitura de QA e verificação de catálogos. Consulte [docs/family.md](docs/family.md) para o catálogo completo de plugins PerryLink.

## Desenvolvimento e licença

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licenciado sob a Licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
