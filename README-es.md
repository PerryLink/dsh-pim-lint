# dsh-pim-lint

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Validador CSV local puro de catálogos PIM para DeepSeek Harness: comprueba columnas obligatorias, SKU duplicados, GTIN duplicados, dígitos de control GS1, SSCC y precisión de precios antes de publicar.**

![dsh-pim-lint real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,659** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-pim-lint); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-pim-lint` valida catálogos de productos CSV en UTF-8 exportados desde herramientas PIM, ERP u hojas de cálculo antes de publicarlos o actualizar precios. Comprueba columnas obligatorias, SKU duplicados, GTIN duplicados o no válidos y la precisión de los precios, informando cada incidencia como una lista estructurada `SKU / field / error code`.

El complemento registra cuatro herramientas de solo lectura (`R0`) —`pim_validate`, `pim_gtin_check`, `pim_gtin_structure` y `pim_sscc_check`— que se ejecutan completamente en memoria local sin acceso a red, sin llamadas a modelos y sin modificar archivos de origen.

## Inicio rápido

Instala el complemento en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

Verifica el registro y ejecuta la comprobación sintética de inicio rápido incluida:

```bash
dsh --profile <profile> --dump-config | grep dsh-pim-lint
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-pim-lint
node samples/quickstart/run.mjs --check
```

Luego pide a tu agente DSH que valide un CSV de catálogo en busca de SKU duplicados, dígitos de control GTIN y precisión de precios.

## Capacidades principales

- **Validación completa del catálogo (`pim_validate`)**: Valida encabezados obligatorios (`sku`, `title`, `gtin`, `price`), SKU duplicados sin distinguir mayúsculas/minúsculas, GTIN duplicados, dígitos de control GTIN, precios no negativos y precisión de 2 decimales.
- **Validación del dígito de control GS1 GTIN (`pim_gtin_check`)**: Verifica GTIN-8/12/13/14 usando sumas de comprobación GS1 mod-10 con pesos 3/1, rechazando longitudes no válidas o caracteres no numéricos.
- **Desglose de estructura GTIN-14 (`pim_gtin_structure`)**: Decodifica el formato, el estado de la suma de comprobación, el indicador de embalaje (`0` unidad base, `1–8` nivel de embalaje, `9` medida variable) y el indicador `variable_measure`.
- **Validación de SSCC de 18 dígitos (`pim_sscc_check`)**: Elimina espacios en blanco y separa errores de formato (`E_PIM_SSCC_FORMAT`) de errores de dígito de control mod-10 (`E_PIM_SSCC_CHECKSUM`).
- **Protecciones estrictas de CSV**: Lanza errores explícitos ante archivos con solo encabezado (`E_PIM_CSV_EMPTY`), encabezados obligatorios ausentes (`E_PIM_HEADER`) y recuentos de columnas desajustados (`E_PIM_CSV_ROW`).

## Cómo funciona

![dsh-pim-lint validation and barcode probe architecture](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **Canal A (Validación CSV de catálogo)**: Ejecuta protecciones estructurales CSV antes de evaluar cada fila frente a la matriz de 4 campos × 7 reglas, devolviendo el recuento de filas e `issues[]`.
2. **Canal B (Sondas de código individual)**: Valida GTIN individuales y SSCC de 18 dígitos en cuanto a formato, estructura y dígitos de control GS1 mod-10.
3. **Salida de solo lectura en memoria**: Devuelve los hallazgos directamente al agente sin escribir archivos temporales ni tocar `$DSH_HOME`.

![dsh-pim-lint quickstart real CLI output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

`dsh-pim-lint` registra cuatro herramientas de agente de solo lectura (`R0`) (sin comandos de barra diagonal independientes ni paneles de Web UI):

| Herramienta | Parámetro obligatorio | Riesgo | Propósito |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | Validar filas CSV `sku,title,gtin,price` y devolver lista de incidencias |
| `pim_gtin_check` | `gtin` | R0 | Verificar dígitos de control GTIN-8/12/13/14 |
| `pim_gtin_structure` | `gtin` | R0 | Decodificar formato GTIN, indicador de embalaje y bandera de medida variable |
| `pim_sscc_check` | `sscc` | R0 | Validar formato SSCC de 18 dígitos y dígito de control mod-10 |

Los detalles completos de los parámetros y los 12 códigos de error están documentados en [docs/configuration.md](docs/configuration.md).

## Configuración

`dsh-pim-lint` no tiene claves de configuración de complemento en Schemastery; `cordis.patch.yml` inserta una sola fila de complemento y todas las entradas se pasan en cada llamada de herramienta. Consulta [docs/configuration.md](docs/configuration.md) para ver la referencia completa.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura (`R0`), cero efectos secundarios**: Nunca escribe en `$DSH_HOME`, nunca crea archivos temporales, nunca modifica los CSV de origen y realiza cero solicitudes de red.
- **Tamaño de tabla recomendado**: Mantén las cargas CSV individuales en `5 MB` o menos (~20 000 filas); divide los catálogos más grandes por categoría o marca.
- **Límite de alcance**: Valida únicamente datos locales de catálogo y códigos de barras GS1; no se conecta a APIs de ERP/marketplaces ni sustituye el registro oficial de GS1.
- **Verificación alfa**: Verificado con fixtures públicos/sintéticos (`pnpm gate` y `ACCEPTANCE.csv`).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Codificación de entrada**: CSV UTF-8 (con o sin BOM)

## Extensiones y uso avanzado

- **Resolución de códigos de error**: Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para ver guías de síntoma/causa/acción sobre errores a nivel de CSV.
- **Reejecución de compuertas de aceptación**: Ejecuta `pnpm run check` o `pnpm gate` localmente para verificar lint, typecheck, pruebas unitarias y los hashes de `ACCEPTANCE.csv`.

## Preguntas frecuentes

**¿Debo eliminar las columnas adicionales más allá de `sku,title,gtin,price` de mi CSV?**
No. La coincidencia de encabezados no distingue mayúsculas de minúsculas, se permiten columnas adicionales y las celdas `gtin` pueden estar vacías.

**¿Editarará `dsh-pim-lint` automáticamente mi CSV para corregir errores?**
No. Las cuatro herramientas son estrictamente de solo lectura (`R0`) y devuelven informes estructurados de incidencias sin modificar los archivos de origen.

**¿Qué representa el dígito inicial de un GTIN-14?**
Según las reglas GS1, el indicador inicial de embalaje es `0` para unidad base, `1–8` para niveles de embalaje y `9` para artículos de medida variable, decodificado directamente por `pim_gtin_structure`.

## Ecosistema e interoperabilidad

`dsh-pim-lint` forma parte de la familia de complementos PerryLink para DeepSeek Harness y se combina con otros complementos de control de calidad y comprobación de catálogos de solo lectura. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de complementos PerryLink.

## Desarrollo y licencia

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licenciado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
