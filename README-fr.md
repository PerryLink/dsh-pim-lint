# dsh-pim-lint

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Linter CSV local pur de catalogues PIM pour DeepSeek Harness — vérifie les colonnes obligatoires, doublons SKU/GTIN, chiffres de contrôle GS1, SSCC et précision des prix avant publication.**

![Carte d'outils dsh-pim-lint](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Lecture seule locale (R0)

## Présentation

`dsh-pim-lint` valide les catalogues produits UTF-8 CSV exportés depuis un PIM, un ERP ou un tableur avant mise en ligne ou changement de tarif. Il enregistre quatre outils en lecture seule (`R0`) — `pim_validate`, `pim_gtin_check`, `pim_gtin_structure` et `pim_sscc_check` — exécutés entièrement en mémoire locale sans accès réseau ni modification des fichiers sources.

## Démarrage rapide

Installez le plugin dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

Exécutez l'exemple synthétique fourni :

```bash
node samples/quickstart/run.mjs --check
```

## Fonctionnalités clés

- **Validation complète du catalogue (`pim_validate`)** : Vérifie les en-têtes requis (`sku`, `title`, `gtin`, `price`), doublons SKU insensibles à la casse, doublons GTIN, chiffres de contrôle GS1, prix non négatifs et précision à 2 décimales.
- **Validation GTIN GS1 (`pim_gtin_check`)** : Vérifie GTIN-8/12/13/14 via mod-10 pondéré 3/1.
- **Analyse de structure GTIN-14 (`pim_gtin_structure`)** : Décode le format, l'indicateur d'emballage (`0`, `1–8`, `9`) et `variable_measure`.
- **Validation SSCC 18 chiffres (`pim_sscc_check`)** : Distingue erreurs de format (`E_PIM_SSCC_FORMAT`) et de contrôle mod-10 (`E_PIM_SSCC_CHECKSUM`).
- **Gardes CSV stricts** : Signale explicitement les fichiers vides (`E_PIM_CSV_EMPTY`), en-têtes manquants (`E_PIM_HEADER`) et lignes mal alignées (`E_PIM_CSV_ROW`).

## Fonctionnement

![Diagramme de flux dsh-pim-lint](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **Canal A (Validation CSV)** : Vérifie la structure puis applique la matrice 4 champs × 7 règles et retourne `issues[]`.
2. **Canal B (Sondes unitaires)** : Contrôle un GTIN ou SSCC isolé.
3. **Sortie en mémoire uniquement** : Aucune écriture disque ni modification de `$DSH_HOME`.

![Sortie quickstart dsh-pim-lint](docs/assets/quickstart.png)

## Commandes, outils et interface

Quatre outils agent en lecture seule (`R0`), sans commande slash ni panneau Web UI :

| Outil | Paramètre requis | Risque | Rôle |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | Valider un CSV `sku,title,gtin,price` et retourner la liste d'anomalies |
| `pim_gtin_check` | `gtin` | R0 | Vérifier la clé de contrôle GTIN-8/12/13/14 |
| `pim_gtin_structure` | `gtin` | R0 | Décoder le format GTIN, l'indicateur d'emballage et `variable_measure` |
| `pim_sscc_check` | `sscc` | R0 | Valider le format et la clé mod-10 d'un SSCC 18 chiffres |

Référence des 12 codes d'erreur dans [docs/configuration.md](docs/configuration.md).

## Configuration

Aucune clé Schemastery `Config` ; toutes les entrées sont transmises en paramètres d'outil. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule (`R0`), zéro effet de bord** : Aucune écriture dans `$DSH_HOME`, aucun fichier temporaire, aucune requête réseau.
- **Taille recommandée** : Jusqu'à `5 Mo` (~20 000 lignes) par appel.
- **Périmètre** : Valide uniquement les données locales et codes GS1 sans connexion ERP/marketplace ni enregistrement GS1 officiel (phase `alpha`).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Encodage** : CSV UTF-8 (avec ou sans BOM)

## Extensions et usage avancé

- **Dépannage** : Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
- **Portes d'acceptation** : Exécutez `pnpm run check` ou `pnpm gate`.

## FAQ

**Dois-je supprimer les colonnes supplémentaires hors `sku,title,gtin,price` ?**
Non. Les en-têtes sont insensibles à la casse, les colonnes additionnelles sont acceptées et `gtin` peut être vide.

**Le plugin corrige-t-il automatiquement mon fichier CSV ?**
Non. Les quatre outils sont en lecture seule (`R0`) et laissent le fichier source intact.

**Que signifie le premier chiffre d'un GTIN-14 ?**
Selon GS1, `0` désigne l'unité de base, `1–8` un niveau d'emballage et `9` un article à mesure variable.

## Écosystème et interopérabilité

`dsh-pim-lint` appartient à la famille PerryLink DSH. Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
