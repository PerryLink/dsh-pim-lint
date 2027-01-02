# dsh-pim-lint

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Rein lokaler PIM-Katalog-CSV-Linter für DeepSeek Harness — prüft Pflichtspalten, doppelte SKUs/GTINs, GS1-Prüfziffern, SSCCs und Preisgenauigkeit vor der Veröffentlichung.**

![dsh-pim-lint Tool-Karte](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Lokal nur lesend (R0)

## Überblick

`dsh-pim-lint` prüft UTF-8-CSV-Produktkataloge aus PIM, ERP oder Tabellenkalkulationen vor Listung oder Preisänderung und meldet jedes Problem strukturiert als `SKU / field / error code`. Das Plugin registriert vier schreibgeschützte (`R0`) Tools — `pim_validate`, `pim_gtin_check`, `pim_gtin_structure`, `pim_sscc_check` — vollständig im lokalen Speicher ohne Netzwerk- oder Dateiänderungen.

## Schnellstart

Plugin im DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

Mitgelieferte synthetische Prüfung ausführen:

```bash
node samples/quickstart/run.mjs --check
```

## Kernfunktionen

- **Katalog-Komplettprüfung (`pim_validate`)**: Prüft Pflichtspalten (`sku`, `title`, `gtin`, `price`), doppelte SKUs (case-insensitiv), doppelte GTINs, GS1-Prüfziffern, nicht-negative Preise und 2 Nachkommastellen.
- **GS1-GTIN-Prüfung (`pim_gtin_check`)**: Verifiziert GTIN-8/12/13/14 per GS1-3/1-mod-10.
- **GTIN-14-Strukturanalyse (`pim_gtin_structure`)**: Dekodiert Format, Verpackungsindikator (`0`, `1–8`, `9`) und `variable_measure`.
- **18-stellige SSCC-Prüfung (`pim_sscc_check`)**: Trennt Formatfehler (`E_PIM_SSCC_FORMAT`) und Prüfziffernfehler (`E_PIM_SSCC_CHECKSUM`).
- **Strikte CSV-Prüfungen**: Meldet leere Tabellen (`E_PIM_CSV_EMPTY`), fehlende Kopfzeilen (`E_PIM_HEADER`) und Spaltenversatz (`E_PIM_CSV_ROW`).

## Funktionsweise

![dsh-pim-lint Ablaufdiagramm](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **Kanal A (CSV-Katalogprüfung)**: Strukturprüfung gefolgt von der 4-Felder-×-7-Regeln-Matrix mit Rückgabe von `issues[]`.
2. **Kanal B (Einzelcode-Sonden)**: Sofortprüfung einzelner GTIN- oder 18-stelliger SSCC-Codes.
3. **Schreibgeschützt im Speicher**: Keine temporären Dateien, kein Schreiben in `$DSH_HOME`.

![dsh-pim-lint Quickstart-Ausgabe](docs/assets/quickstart.png)

## Befehle, Tools & Oberfläche

Vier schreibgeschützte (`R0`) Agent-Tools (keine Slash-Befehle oder Web-UI):

| Tool | Pflichtparameter | Risiko | Zweck |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | `sku,title,gtin,price`-CSV prüfen und Problemliste zurückgeben |
| `pim_gtin_check` | `gtin` | R0 | GTIN-8/12/13/14-Prüfziffer verifizieren |
| `pim_gtin_structure` | `gtin` | R0 | GTIN-Format, Verpackungsindikator und `variable_measure` dekodieren |
| `pim_sscc_check` | `sscc` | R0 | 18-stelligen SSCC auf Format und mod-10 prüfen |

Alle 12 Fehlercodes stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-Konfigurationsschlüssel; alle Eingaben werden beim Tool-Aufruf übergeben. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützt (`R0`), keine Nebenwirkungen**: Kein Schreiben in `$DSH_HOME`, keine Änderung an Quell-CSVs, kein Netzwerkzugriff.
- **Empfohlene Größe**: Bis `5 MB` (~20.000 Zeilen) pro Aufruf.
- **Abgrenzung**: Prüft nur lokale Katalogdaten und GS1-Regeln; keine ERP/Marktplatz-Anbindung und kein Ersatz für offizielle GS1-Registrierung (`alpha`).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Kodierung**: UTF-8 CSV (mit oder ohne BOM)

## Erweiterungen & Fortgeschrittene Nutzung

- **Fehlerbehebung**: Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
- **Abnahme-Gate**: Lokal mit `pnpm run check` oder `pnpm gate` ausführen.

## FAQ

**Müssen zusätzliche Spalten neben `sku,title,gtin,price` entfernt werden?**
Nein. Spaltennamen sind case-insensitiv, Zusatzspalten sind erlaubt und `gtin` darf leer sein.

**Bearbeitet das Plugin meine CSV-Datei automatisch?**
Nein. Alle vier Tools sind schreibgeschützt (`R0`) und lassen Originaldateien unverändert.

**Wofür steht die erste Ziffer einer GTIN-14?**
Laut GS1 steht `0` für die Basiseinheit, `1–8` für Verpackungsstufen und `9` für variable Maßeinheiten.

## Ökosystem & Interoperabilität

`dsh-pim-lint` gehört zur PerryLink-DSH-Familie. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE).
