# Dialect Atlas of the Oracular Lamellae of Dodona

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24130445.svg)](https://doi.org/10.5281/zenodo.24130445)

**[Leer esto en castellano](./README.es.md)**

*Atlas dialectal de las laminillas oraculares de Dodona* is an interactive atlas of the Greek dialects attested in the lead lamellae on which visitors to the oracle of Zeus at Dodona inscribed their questions. It is the digital companion to the PhD thesis *Las variedades dialectales de las laminillas oraculares de Dodona* (Carlos Candel Lozano, Universidad de Valladolid, in preparation), and it presents the classification, figures, maps, linguistic features and inscription lists of the thesis in a form that can be explored and searched.

**Website:** <https://atlasdialectaldodona.netlify.app>

The atlas is bilingual: the Spanish version, in the language of the thesis, is at the root of the site, and the English version at <https://atlasdialectaldodona.netlify.app/en/>. Both show the same data, and a link in the header of each page opens the same part in the other language. Greek texts are given in polytonic script.

## How to cite

> Candel Lozano, C. (2026). *Atlas dialectal de las laminillas oraculares de Dodona* (v2.3.1) [Interactive atlas and source code]. Zenodo. https://doi.org/10.5281/zenodo.24130445

In BibTeX format:

```bibtex
@software{candel_lozano_2026_atlas_dodona,
  author    = {Candel Lozano, Carlos},
  title     = {{Atlas dialectal de las laminillas oraculares de Dodona}},
  year      = 2026,
  publisher = {Zenodo},
  version   = {v2.3.1},
  doi       = {10.5281/zenodo.24130445},
  url       = {https://doi.org/10.5281/zenodo.24130445}
}
```

Each release is archived in Zenodo with its own DOI. Cite the version you consulted, since the figures follow the state of the thesis on the date of that release; the DOI [10.5281/zenodo.24130445](https://doi.org/10.5281/zenodo.24130445) groups all versions and always leads to the latest. Full metadata are in [`CITATION.cff`](./CITATION.cff), which GitHub turns into the **Cite this repository** button.

## What the atlas contains

The corpus comprises 4,424 texts: the 4,216 of *I.Dodone DVC* (Dakaris, Vokotopoulou and Christidis 2013), the 202 of *I.Dodone Lhôte* (Lhôte 2006) that are not in it, and six published separately, in neither edition. Of these, 1,509 carry at least one dialectal feature and receive a dialectal ascription; the rest are too short, too fragmentary or written in a form common to all dialects.

| Part | Content |
|---|---|
| **Introducción** | A summary, with infographics, of the sanctuary and the oracle, the lamellae and their editions, the state of research, and the method and criteria of ascription, together with the corpus in figures: dialectal groups, degree of certainty, chronology and local alphabets |
| **Dialectos dóricos** | General Doric, North-West Greek and *Doris severior*: historical context, map of place names and ethnics, dialect profile with the features of each chapter and their diagnostic value, script and vowel system |
| **Dialectos eólicos** | Thessalian and Boeotian: context, map, dialect profile, vowel system and shared features |
| **Jónico-ático y koiné** | Ionic, Attic and koine: context, map, dialect profile and the list of inscriptions |
| **Mezcla dialectal** | Texts that combine features of incompatible dialects: definition and criterion, comparison with earlier lists, apparent mixtures, typology and explanations |
| **Other dialects and non-Ionic-Attic** | Dialects with few texts (Macedonian, Elean, Achaean, Laconian, Rhodian, non-Greek texts) and the texts that can only be shown not to be Ionic-Attic |

Each part has its own address (`#introduccion`, `#dorico`, `#eolicos`, `#jonico-atico`, `#mezcla`, `#minoritarios`), so a link can open the atlas at the relevant section.

The complete lists of the inscriptions of each group are also available as CSV files in the [`listas/`](./listas/) folder, which is archived in Zenodo with every version and allows the figures of the thesis to be checked.

## How to read it

- **Inscription references.** *I.Dodone DVC* 123A is text 123 of the DVC edition, side A of the lamella; *I.Dodone Lhôte* 8B is number 8 of Lhôte's edition, side B. The six in neither edition are cited by publication and inventory number (Skalisti 2021, AMI 16428). A lamella can carry several texts, so the counts refer to inscriptions, not to lamellae. Hovering over a reference shows the text, its date and its attribution; clicking it keeps the card open.
- **Dialectal groups.** Every attribution rests on features visible on the lamella, not on restorations. *No jónico-ático (sin precisar)* is the largest group: it gathers the texts with a feature that excludes Ionic-Attic (for instance long *a* where Ionic-Attic has *ē*) but does not identify a single dialect. *Mezcla dialectal* is a descriptive label for texts with features of two dialects that cannot coexist in one variety; it does not presuppose an explanation.
- **Degree of certainty.** *Segura* (secure): the feature is visible, admits no other reasonable interpretation and does not depend on a disputed reading. *Dudosa* (doubtful): it rests on an uncertain letter, an alternative reading or a form without context. *Solo nombre o alfabeto*: the only evidence is a personal name, an ethnic or the script. Charts show the three degrees with different shades (full colour, gold and grey).
- **Alphabets.** The local alphabet points to the writing tradition of whoever engraved the lamella. On its own it does not determine the dialect, but it can support a visible feature.
- **Dates** are those of the editions, grouped by century (*s.* V a.C. = fifth century BC) with transitional periods (V-IV) when the edition places a text between two centuries.
- **Section numbers (§)** refer to the chapters of the thesis. Some sections reproduce or summarise its text; the full argument, the bibliography and the discussion of each case are in the thesis.
- **Versions.** The thesis is still in preparation. The figures of each release match the thesis and its database on the date of that release and may change before the defence.

## How it was built

The atlas is derived from the thesis, not written separately from it. Three sources feed it:

1. **The thesis chapters** (Word documents), from which the generators take paragraphs, tables, lists of features and section numbers.
2. **The research database of the thesis**, an annotated spreadsheet with one row per inscription (dialectal ascription and its certainty, date, subject of the question, local alphabet, autopsy notes). It is the author's unpublished working tool and is not distributed here.
3. **The scripts that draw the figures of the thesis** (Python, with Seaborn and Altair), so that every chart of the atlas uses the same counts as the corresponding figure.

The Python generators in `scripts/` (`datos_*.py`) read the current version of each chapter and the database, check that the figures of the text match the counts of the database, and write the files in `src/data/`. A few data files (`corpus.js`, `tesalio.js`, `beocio.js`, `dorico.js`, `lecturas.js`) were prepared by hand from the same sources. The interface (React, Vite and Nivo) only displays those data: it does not compute attributions.

Before each publication, `npm run check` verifies that the totals of every part add up to the corpus, that the chronology and subject counts match each group, that every cited inscription exists in the index of texts, and that no working notes remain in the visible text. The public build then verifies that no autopsy photographs or notes have entered `dist/`.

The English version uses the same data. `scripts/traduccion.mjs` collects the texts of `src/data` and keeps the English translation of each one in a translation memory (`scripts/traduccion/memoria/`), from which it writes `src/i18n/en.json`; the labels written in the views carry both versions. When a Spanish text changes, the English page shows it in Spanish until it is translated again, and `npm run check` reports how many texts are still untranslated (listed in `scripts/traduccion/pendientes/`).

The repository therefore contains the derived data and the code, but not the thesis sources. The generators document how each figure was obtained, but running them requires the thesis files.

## Licences

| Material | Licence |
|---|---|
| Content: texts written for the atlas, tables, charts, derived data (`src/data`, `listas/`, the texts in `src/chapters`) | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) |
| Code: components, utilities, scripts and configuration | MIT |

The following material keeps its own terms and is not covered by these licences:

- The texts of the inscriptions, from *I.Dodone DVC*, *I.Dodone Lhôte* and the publications of the six that are in neither.
- Coastlines: Natural Earth (public domain); Boeotia, © OpenStreetMap contributors (ODbL).
- Typefaces: the Greek font, derived from Cardo (`src/assets/fonts/OFL.txt`), DM Sans and Playfair Display, under the SIL Open Font License 1.1.
- The dependencies listed in `package.json`, each under its own licence.

The notes, photographs and facsimiles of the autopsies carried out at the Archaeological Museum of Ioannina (Ephorate of Antiquities) are kept outside the repository (`.gitignore`) and are not published. The texts of the atlas, like those of the thesis, mention their results where they affect the reading or the ascription of an inscription.

The full text of both licences is in [`LICENSE`](./LICENSE).

## Running it locally

Requires Node.js 22 or later.

```bash
npm install
npm run dev            # local version at http://localhost:5173 (English: /en/)
npm run check          # totals, citations and visible texts
npm run build:public   # public version in dist/; fails if any check fails
```

`dist/` is a static website with relative paths, no server, no cookies and no third-party requests (the fonts are bundled). It can be copied as it is to any web server or institutional page, or embedded with an `<iframe>`; the `#` part of the address selects the part that opens.

### Structure

```
src/
  App.jsx            active part (#address), loading errors and inscription cards
  chapters.js        list of parts (order, colour, view)
  sitio.js           authorship, title, citation and licence shown in the footer
  data/              data derived from the thesis (see "How it was built")
  chapters/          one view per part and chapter
  components/        charts, maps, feature explorer, inscription lists and cards
  lib/text.jsx       polytonic Greek and automatic linking of inscription references
  i18n/              language of the page and English translations (en.json)
en/index.html        entry page of the English version
scripts/
  comun.py           paths of the thesis sources and reading of the chapters
  datos_*.py         generators of src/data
  listas_zenodo.py   writes listas/ from src/data
  comprobar.mjs      checks run by npm run check and by the public build
  traduccion.mjs     translation memory and src/i18n/en.json
  coastline.py       coastlines and areas of the maps
listas/              inscriptions of each group, as CSV
```

## Author

Carlos Candel Lozano, Universidad de Valladolid (ORCID [0009-0005-0448-9856](https://orcid.org/0009-0005-0448-9856)). PhD thesis supervised by Elena Martín González, Doctoral School of the Universidad de Valladolid (EsDUVa).
