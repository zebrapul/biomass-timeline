# Biomass timeline

How much living matter has Earth held through its history, which groups of life held it, and is the change over human history caused by humans?

This repository collects the estimates, code, figure and interactive explorers produced while working through that question with Claude (Anthropic) in a claude.ai Project, "Biomass changes over time". The current estimate is the December 2026 rebuild; earlier explorer versions are kept in `archive/` as a record of how the estimate developed, including the errors later corrected.

**Interactive explorer:** https://zebrapul.github.io/biomass-timeline/

## Main findings (December 2026 estimate)

All values are in Gt C (billions of tonnes of carbon in living tissue). Totals are Monte Carlo medians with 95% ranges.

| Era | When | Confidence | Total | 95% range | Previous version |
|---|---|---|---|---|---|
| Archean | ~3.5 billion years ago | Speculative | 6.4 | 1.9–26 | 80 |
| Late Proterozoic | ~800 million years ago | Speculative | 19 | 11–35 | 95 |
| Cambrian | ~500 million years ago | Order of magnitude | 20 | 12–36 | 115 |
| Late Devonian | ~380 million years ago | Order of magnitude | 195 | 90–445 | 350 |
| Late Carboniferous | ~310 million years ago | Order of magnitude | 602 | 351–1,054 | 550 |
| Late Cretaceous | ~70 million years ago | Order of magnitude | 912 | 560–1,461 | 750 |
| Last Glacial Maximum | ~21,000 years ago | Reconstruction | 707 | 555–890 | (new era) |
| Before farming | ~10,000 years ago | Reconstruction | 985 | 831–1,178 | 1,080 |
| Pre-industrial | ~1850 | Reconstruction | 712 | 555–873 | (new era) |
| Present | ~2020 | Census | 514 | 437–608 | 553 |

- Before land plants, life was microbial and mostly underground: deep-subsurface bacteria and archaea are about 73–83% of the (much smaller) total in the Archean, Late Proterozoic and Cambrian.
- Land plants are the largest change in the record. From the Late Devonian on they hold about 78–94% of all biomass.
- Across human history, land-plant biomass rose by about +272 Gt C (95% range 37 to 513) as the last ice age ended, mainly through climate and CO2. It then fell by about −469 Gt C (−672 to −297) after farming began, through land use. The median estimate puts 59% of that loss before 1850, but the range is wide (15–95%).
- The human attribution rests on Erb et al. 2018, who compare actual vegetation (~450 Gt C) with the vegetation today's climate would carry without land use (~920 Gt C). Holding climate fixed isolates land use; the authors describe the gap as a rough proxy for what was lost.
- Animals are a small share of the total but lost more proportionally: large land mammals declined ~95% over 50,000 years (Bergman et al. 2023), fishing and whaling removed ~2 Gt wet weight of fish and marine mammals, about 60% (Hatton et al. 2021), and livestock now outweigh wild land mammals ~30 to 1 (Greenspoon et al. 2023).

![Summary figure](figures/biomass_through_time_summary.png)

*(a) Total biomass per era, Monte Carlo median and 95% range, log scale, shaded by confidence tier. (b) Each group's share of the era total, from central values. (c) Land-plant biomass at 21 ka, 10 ka, 1850 and 2020 with input ranges.*

## Repository layout

```
README.md                     this file
LICENSE                       MIT licence for the code
LICENSE-DATA                  CC BY 4.0 licence for the data, figure and writing
index.html                    the explorer as a standalone page, served by GitHub Pages (generated)
.nojekyll                     tells GitHub Pages to serve the files as they are
scripts/
  build_biomass_data.py       the estimate table, Monte Carlo totals, CSVs and explorer data files
  make_summary_figure.py      the three-panel summary figure
  build_site.py               makes index.html from explorer/index.html
  build_versions.mjs          builds the earlier explorers in archive/ into pages under versions/
site/
  intro.html, about.html      the introduction and "How this was made" text added to the site page
  versions.json               what each earlier version was and what was later corrected
versions/
  v1/ … v4/                   the earlier explorers as viewable pages, linked in series (generated)
  assets/                     their bundled code, with React (MIT, react-LICENSE.txt)
package.json                  build tools for versions/ (esbuild, React)
data/
  biomass_estimates_by_era_and_group.csv   low / central / high per era and group, with basis and sources
  biomass_totals_by_era.csv                Monte Carlo totals, plant and deep-biosphere shares
  plant_changes_human_era.csv              land-plant changes across human history
explorer/
  index.html                  source of the interactive explorer (a claude.ai "Data" artifact page)
  data/*.json                 the explorer's datasets ({rows, meta}; meta holds the build script)
  README.md                   how the explorer is put together
figures/
  biomass_through_time_summary.png
vendor/
  d3.v7.9.2.min.js            the d3 charting library used by the page (ISC licence, d3-LICENSE.txt)
docs/
  estimate-notes-2026-12.md   notes saved to the claude.ai Project alongside the estimate
archive/
  v1 … v4 *.jsx               earlier React explorers, in the order they were made
```

## Reproducing the numbers and figure

```
pip install numpy pandas matplotlib
python scripts/build_biomass_data.py
python scripts/make_summary_figure.py
python scripts/build_site.py
npm install && npm run build:versions     # only needed if archive/ or site/versions.json changes
```

The Monte Carlo uses a fixed seed (20261205), so the totals above reproduce exactly.

## The explorer on GitHub Pages

The explorer was first built as a claude.ai Data artifact (`explorer/index.html`), which relies on that artifact's runtime for `d3`, a `dash` object that loads the datasets, and its colours and fonts. `scripts/build_site.py` wraps the same page into a standalone `index.html` at the repository root by adding:

- d3 v7.9.2, kept in `vendor/` so the page loads nothing from other sites;
- a small stand-in for `dash` that reads `explorer/data/*.json` and redraws the charts on load and on resize;
- light and dark colour schemes that follow the reader's system setting (the confidence-tier colours are reversed in dark mode so the census era stays the most prominent);
- an introduction (`site/intro.html`) and a note on how the estimates were made (`site/about.html`), which only appear on the GitHub Pages version;
- a "Previous versions" section at the bottom, built from `site/versions.json`;
- a footer linking back to this repository.

The four earlier explorers in `archive/` were React components made as claude.ai artifacts. `scripts/build_versions.mjs` bundles each one with React (using esbuild) into `versions/assets/` and writes a page for it at `versions/v1/` to `versions/v4/`. A bar at the top of each page marks it as superseded, links to the previous and next version and to the current one, and explains what that version was and what was later corrected. The version pages are marked `noindex`, so search engines don't list their superseded numbers.

GitHub Pages serves the `main` branch from the repository root. After changing the estimate, run `build_biomass_data.py` and then `build_site.py`, and commit the regenerated files; the live page updates a minute or two after the push. To view it locally, run `python -m http.server` in the repository root and open http://localhost:8000 (opening `index.html` directly from disk will not load the data).

## Process followed

The work grew in stages, each prompted by a question or a critique of the stage before.

1. **Present-day census.** The starting question was whether good estimates of Earth's biomass exist. The anchor is Bar-On, Phillips & Milo (2018): about 550 Gt C, of which plants ~450, bacteria ~70, fungi ~12, archaea ~7, protists ~4 and animals ~2.

2. **First timeline (`archive/v1`).** A React explorer of total biomass from the Archean to the present, with illustrative numbers and a short caveat. Uncertainty was not shown, the Carboniferous was drawn as a peak, and Archean biomass was put at ~5 Gt C.

3. **Critique and revision (`archive/v2`).** A review of v1 identified three problems: deep-time values shown on the same footing as measured ones, an overstated Carboniferous peak (coal records burial over millions of years, not standing biomass), and a missing deep biosphere. A search added McMahon & Parnell 2018 (deep biosphere through time), Erb et al. 2018 (potential vs actual vegetation), Singh et al. 2025 (Phanerozoic marine biomass) and Bambach 1993. v2 added uncertainty tiers and hatching, but held the deep biosphere at ~70 Gt C in every era.

4. **Taxonomic census (`archive/v3`).** A present-day explorer by kingdom and subgroup, built from the Bar-On et al. 2018 supplementary information, Bar-On & Milo 2019 (oceans), Greenspoon et al. 2023 (wild mammals), Rosenberg et al. 2023 (terrestrial arthropods), Erb et al. 2018 and Whitman et al. 1998, with each kingdom's stated uncertainty.

5. **Taxonomy through time (`archive/v4`).** The kingdom breakdown extended across eras, adding Beerling & Berner 2000 (Carboniferous high-O2 effect), Boyce & Zwieniecki 2012 (productivity after flowering plants), Barnosky 2008 (megafauna) and a 2025 fossil-forest review (then cited as "Wang 2025"; its first author is Liu).

6. **December 2026 rebuild (current).** Redone with a newer model and the Claude Science plugin:
   - *Literature refresh.* Web searches and the OpenAlex connector, including a forward citation walk from McMahon & Parnell 2018 and Crockford et al. 2023 and a search for newer whole-Earth reconstructions (none found beyond those two). Full texts were read where openly available; the rest are marked "abstract and record only" in the sources table. All 24 cited works were resolved in OpenAlex; none is flagged as retracted.
   - *Estimate table.* Every era × group cell has a low, central and high value and a basis: published estimate, derived from published numbers, or bounded judgement (a pick within limits set by the cited papers).
   - *Uncertainty.* Totals from 200,000 Monte Carlo draws per era, each cell drawn from a split log-normal with its low and high as the 2.5th and 97.5th percentiles.
   - *Computation.* Run in Claude Science on the user's computer. The files in this repository were regenerated from the scripts here, which reproduce the same numbers.
   - *Outputs.* The summary figure, an interactive explorer (claude.ai Data artifact, source in `explorer/`), and estimate notes saved to the claude.ai Project (`docs/`).
   - *Publishing.* The explorer was turned into a standalone page (`scripts/build_site.py`), checked in a headless browser at desktop and phone widths and in light and dark mode, and published with GitHub Pages. The four earlier explorers were built into pages linked in series (`scripts/build_versions.mjs`), so each version can be opened next to the one before and after it.
   - *Checks.* Figure layout checked for clipped or overlapping text; totals reproduced in a second run; references resolved in OpenAlex.

### What changed between v4 and the current estimate

- The deep biosphere is no longer held at ~70 Gt C in every era. McMahon & Parnell's own illustrative table gives 7–30 Gt C for 2.0–0.4 billion years ago, and the modern value is disputed (Bar-On et al. ~70 Gt C; Magnabosco et al. 2018 estimate total prokaryote biomass at 23–31 Gt C). Used here: 30 Gt C (12–70) once land plants exist.
- Totals before land plants therefore fall by about 5–13 times.
- Two eras were added, the Last Glacial Maximum and 1850, to separate climate-driven from human-driven change.
- Late Cretaceous plant biomass was raised, following Gurung et al. 2022 (a Jurassic–Paleogene window of high potential plant biomass) and Boyce & Zwieniecki 2012.
- Marine animals before 1850 include what fishing and whaling later removed (Hatton et al. 2021; Bianchi et al. 2021).

## Limitations

- Plant values from the Devonian to the Cretaceous are bounded judgement: no published absolute global plant-biomass series exists for those periods (Gurung et al. 2022 is relative).
- The modern deep-biosphere value is the least certain number in the census, and it carries into every era after land plants.
- Groups are treated as independent in the Monte Carlo; shared errors would widen the ranges.
- "Before farming" uses Erb et al.'s potential vegetation under today's climate as a stand-in for the early-Holocene baseline.
- Several sources were read from abstracts and records only, notably Magnabosco et al. 2018 and Crockford et al. 2023.
- The `archive/` versions contain errors corrected later; they are kept as a record, not for reuse.

## Licence

| What | Licence |
|---|---|
| Code: `scripts/`, `explorer/index.html`, the generated `index.html` and `versions/`, `archive/*.jsx` | MIT ([`LICENSE`](LICENSE)) |
| Data, figure and writing: `data/`, `explorer/data/`, `figures/`, `docs/` and the README files | CC BY 4.0 ([`LICENSE-DATA`](LICENSE-DATA)) |
| d3 v7.9.2 in `vendor/` | ISC, © Mike Bostock ([`vendor/d3-LICENSE.txt`](vendor/d3-LICENSE.txt)) |
| React, bundled into `versions/assets/` | MIT, © Facebook, Inc. and its affiliates ([`versions/assets/react-LICENSE.txt`](versions/assets/react-LICENSE.txt)) |

The copy of `scripts/build_biomass_data.py` carried in each `explorer/data/*.json` file's `meta` stays under the MIT licence.

**The published sources.** The estimates combine individual values from the published papers listed below, each attributed in the data files' `sources` columns, with bounded judgements made for this project. No text, tables or figures from those papers are reproduced here. CC BY 4.0 covers this compilation, the derived ranges and totals, the figure and the writing; it grants no rights in the original papers, which remain under their own terms.

**Credit.** If you reuse the data, credit this repository, for example: *Biomass timeline (zebrapul, 2026), https://github.com/zebrapul/biomass-timeline, CC BY 4.0*. Please also cite the original papers for any values you rely on.

## Sources

Read in full (or via a summary of the full text): Bar-On, Phillips & Milo 2018, [10.1073/pnas.1711842115](https://doi.org/10.1073/pnas.1711842115) (with SI) · McMahon & Parnell 2018, [10.1144/jgs2018-061](https://doi.org/10.1144/jgs2018-061) · Erb et al. 2018, [10.1038/nature25138](https://doi.org/10.1038/nature25138) · Gurung et al. 2022, [10.1038/s41467-022-32077-7](https://doi.org/10.1038/s41467-022-32077-7) · O'ishi & Abe-Ouchi 2013, [10.5194/cp-9-1571-2013](https://doi.org/10.5194/cp-9-1571-2013) · Bergman et al. 2023, [10.1038/s41467-023-43426-5](https://doi.org/10.1038/s41467-023-43426-5) · Greenspoon et al. 2023, [10.1073/pnas.2204892120](https://doi.org/10.1073/pnas.2204892120) · Bianchi et al. 2021, [10.1126/sciadv.abd7554](https://doi.org/10.1126/sciadv.abd7554) · Hatton et al. 2021, [10.1126/sciadv.abh3732](https://doi.org/10.1126/sciadv.abh3732)

Abstract and record only: Magnabosco et al. 2018, [10.1038/s41561-018-0221-6](https://doi.org/10.1038/s41561-018-0221-6) · Kallmeyer et al. 2012, [10.1073/pnas.1203849109](https://doi.org/10.1073/pnas.1203849109) · Crockford et al. 2023, [10.1016/j.cub.2023.09.040](https://doi.org/10.1016/j.cub.2023.09.040) · Lotem et al. 2025, [10.1073/pnas.2417673121](https://doi.org/10.1073/pnas.2417673121) · Singh et al. 2025, [10.1016/j.cub.2025.06.006](https://doi.org/10.1016/j.cub.2025.06.006) · Boyce & Zwieniecki 2012, [10.1073/pnas.1203769109](https://doi.org/10.1073/pnas.1203769109) · Beerling & Berner 2000, [10.1073/pnas.220280097](https://doi.org/10.1073/pnas.220280097) · Liu, Xu & Wang 2025, [10.1016/j.earscirev.2025.105295](https://doi.org/10.1016/j.earscirev.2025.105295) · Ciais et al. 2012, [10.1038/ngeo1324](https://doi.org/10.1038/ngeo1324) · Barnosky 2008, [10.1073/pnas.0801918105](https://doi.org/10.1073/pnas.0801918105) · Elhacham et al. 2020, [10.1038/s41586-020-3010-5](https://doi.org/10.1038/s41586-020-3010-5) · Bar-On & Milo 2019, [10.1016/j.cell.2019.11.018](https://doi.org/10.1016/j.cell.2019.11.018)

Used in earlier versions only: Whitman, Coleman & Wiebe 1998, [10.1073/pnas.95.12.6578](https://doi.org/10.1073/pnas.95.12.6578) · Bambach 1993, [10.1017/s0094837300000336](https://doi.org/10.1017/s0094837300000336) · Rosenberg et al. 2023, [10.1126/sciadv.abq4049](https://doi.org/10.1126/sciadv.abq4049)
