# Explorer

`index.html` is the page of the interactive explorer "Earth's biomass through time, by kingdom (Dec 2026 update)", built as a claude.ai **Data** artifact. It runs inside that artifact type, which supplies `d3` (v7) and a `dash` object that loads the datasets and redraws the page. The standalone version at the repository root (`index.html`, published at https://zebrapul.github.io/biomass-timeline/) is generated from this file by `scripts/build_site.py`; edit this file, not the generated one.

The page reads five datasets, each an attached JSON file of the form `{rows, meta}` (the `meta` entry carries the full text of `scripts/build_biomass_data.py`, so each file records the code that made it):

| Dataset id | File | Contents |
|---|---|---|
| `biomass_totals` | `data/biomass_totals.json` | Monte Carlo median and 95% range per era, plant and deep-biosphere shares, previous version's total |
| `biomass_cells` | `data/biomass_cells.json` | Low / central / high per era and group, with basis and sources |
| `plant_changes` | `data/plant_changes.json` | Land-plant changes between 21 ka, 10 ka, 1850 and 2020, and the share of the loss before 1850 |
| `human_era_facts` | `data/human_era_facts.json` | Animal figures quoted from Bergman 2023, Hatton 2021, Bianchi 2021, Greenspoon 2023 and Erb 2018 |
| `biomass_sources` | `data/biomass_sources.json` | Each paper with its DOI, what it was used for and how it was read |

Sections of the page: totals per era compared with the previous version; a selectable era with each group's range, basis and sources; the composition of each era; the human-history section (land-plant changes and animal losses); what changed from the previous version; method notes; and the sources table.

To rebuild the data files, run `python scripts/build_biomass_data.py` from the repository root.
