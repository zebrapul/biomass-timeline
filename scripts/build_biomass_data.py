"""Build the era-by-group biomass estimates (Gt C) and their Monte Carlo totals.

Writes:
  data/biomass_estimates_by_era_and_group.csv   one row per era x group: low / central / high, basis, sources
  data/biomass_totals_by_era.csv                Monte Carlo totals and shares per era
  explorer/data/*.json                          the same numbers as {rows, meta} files for the explorer page

Method: each era x group cell is a low / central / high range. Totals come from 200,000 Monte Carlo
draws per era, each cell drawn from a split log-normal whose low and high are its 2.5th and 97.5th
percentiles. Cells are treated as independent (shared errors would widen the ranges).

Run from anywhere:  python scripts/build_biomass_data.py
"""
from pathlib import Path
import json

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent

# key: (citation, DOI, how it was read, what it was used for)
SRC = {
    "BarOn2018": ("Bar-On, Phillips & Milo 2018, PNAS", "10.1073/pnas.1711842115", "Full text and SI", "Modern census of every kingdom; group uncertainties"),
    "McMahon2018": ("McMahon & Parnell 2018, J. Geol. Soc.", "10.1144/jgs2018-061", "Full text (accepted manuscript)", "Pre-vegetation (2.0-0.4 Ga) biomass by reservoir"),
    "Magnabosco2018": ("Magnabosco et al. 2018, Nat. Geosci.", "10.1038/s41561-018-0221-6", "Abstract and record only", "Lower continental-subsurface and total prokaryote biomass"),
    "Kallmeyer2012": ("Kallmeyer et al. 2012, PNAS", "10.1073/pnas.1203849109", "Abstract and record only", "Sub-seafloor sediment biomass"),
    "Erb2018": ("Erb et al. 2018, Nature", "10.1038/nature25138", "Full text", "Actual vs potential vegetation; pre-industrial share of the loss"),
    "Crockford2023": ("Crockford et al. 2023, Curr. Biol.", "10.1016/j.cub.2023.09.040", "Abstract and record only", "Primary productivity through Earth history"),
    "Lotem2025": ("Lotem et al. 2025, PNAS", "10.1073/pnas.2417673121", "Abstract and record only", "Low Archean productivity"),
    "Singh2025": ("Singh et al. 2025, Curr. Biol.", "10.1016/j.cub.2025.06.006", "Abstract and record only", "Rising marine shell biomass across the Phanerozoic"),
    "Gurung2022": ("Gurung et al. 2022, Nat. Commun.", "10.1038/s41467-022-32077-7", "Full text", "Relative potential plant biomass through the Phanerozoic"),
    "Boyce2012": ("Boyce & Zwieniecki 2012, PNAS", "10.1073/pnas.1203769109", "Abstract and record only", "Productivity step with flowering plants"),
    "Beerling2000": ("Beerling & Berner 2000, PNAS", "10.1073/pnas.220280097", "Abstract and record only", "Carboniferous high-O2 effect on land carbon"),
    "Liu2025": ("Liu, Xu & Wang 2025, Earth-Sci. Rev.", "10.1016/j.earscirev.2025.105295", "Abstract and record only", "Stand-level biomass of fossil forests"),
    "Oishi2013": ("O'ishi & Abe-Ouchi 2013, Clim. Past", "10.5194/cp-9-1571-2013", "Full text", "Glacial vs pre-industrial vegetation carbon"),
    "Ciais2012": ("Ciais et al. 2012, Nat. Geosci.", "10.1038/ngeo1324", "Abstract and record only", "Glacial land carbon"),
    "Bergman2023": ("Bergman et al. 2023, Nat. Commun.", "10.1038/s41467-023-43426-5", "Full text", "Megafauna biomass decline over 50,000 years"),
    "Barnosky2008": ("Barnosky 2008, PNAS", "10.1073/pnas.0801918105", "Abstract and record only", "Megafauna-human biomass trade-off"),
    "Greenspoon2023": ("Greenspoon et al. 2023, PNAS", "10.1073/pnas.2204892120", "Full text", "Wild mammal, livestock and human biomass"),
    "Bianchi2021": ("Bianchi et al. 2021, Sci. Adv.", "10.1126/sciadv.abd7554", "Full text", "Fish biomass with and without fishing"),
    "Hatton2021": ("Hatton et al. 2021, Sci. Adv.", "10.1126/sciadv.abh3732", "Full text", "Ocean size spectrum; losses to fishing and whaling"),
    "Elhacham2020": ("Elhacham et al. 2020, Nature", "10.1038/s41586-020-3010-5", "Abstract and record only", "Plant mass halved since the agricultural revolution"),
    "BarOnMilo2019": ("Bar-On & Milo 2019, Cell", "10.1016/j.cell.2019.11.018", "Abstract and record only", "Marine biomass by kingdom"),
}

GROUPS = ["plants", "surf_mic", "deep", "fungi", "protists", "anim_mar", "anim_land"]
GLABEL = {"plants": "Land plants", "surf_mic": "Surface bacteria & archaea",
          "deep": "Deep-subsurface bacteria & archaea", "fungi": "Fungi",
          "protists": "Protists & algae", "anim_mar": "Marine animals", "anim_land": "Land animals"}

# id, label, when, years before present, confidence tier
ERAS = [
    ("archean", "Archean", "~3.5 billion years ago", 3.5e9, "Speculative"),
    ("proterozoic", "Late Proterozoic", "~800 million years ago", 8.0e8, "Speculative"),
    ("cambrian", "Cambrian", "~500 million years ago", 5.0e8, "Order of magnitude"),
    ("devonian", "Late Devonian", "~380 million years ago", 3.8e8, "Order of magnitude"),
    ("carboniferous", "Late Carboniferous", "~310 million years ago", 3.1e8, "Order of magnitude"),
    ("cretaceous", "Late Cretaceous", "~70 million years ago", 7.0e7, "Order of magnitude"),
    ("lgm", "Last Glacial Maximum", "~21,000 years ago", 2.1e4, "Reconstruction"),
    ("preag", "Before farming", "~10,000 years ago", 1.0e4, "Reconstruction"),
    ("y1850", "Pre-industrial", "~1850", 175, "Reconstruction"),
    ("present", "Present", "~2020", 0, "Census"),
]

# Totals from the previous version of the explorer (archive/v4-biomass-time-taxonomy.jsx), for comparison
PREVIOUS = {"archean": 80, "proterozoic": 95, "cambrian": 115, "devonian": 350, "carboniferous": 550,
            "cretaceous": 750, "preag": 1080, "present": 553}

# basis: P = published estimate, D = derived arithmetically from published numbers, J = bounded judgement
POST = (12, 30, 70, "J", ["BarOn2018", "Magnabosco2018", "Kallmeyer2012"])  # deep biosphere once land plants exist
V = {
    "archean": {"surf_mic": (0.3, 1, 4, "J", ["McMahon2018", "Lotem2025", "Crockford2023"]),
                "deep": (1, 5, 25, "J", ["McMahon2018"])},
    "proterozoic": {"surf_mic": (2, 4, 8.5, "D", ["McMahon2018"]), "deep": (7, 14, 30, "D", ["McMahon2018"]),
                    "protists": (0.1, 0.5, 1.5, "J", ["Crockford2023"]), "fungi": (0.01, 0.05, 0.3, "J", [])},
    "cambrian": {"surf_mic": (2, 4, 8.5, "D", ["McMahon2018"]), "deep": (7, 14, 30, "D", ["McMahon2018"]),
                 "protists": (0.3, 0.8, 2, "J", ["Crockford2023"]), "fungi": (0.02, 0.1, 0.5, "J", []),
                 "anim_mar": (0.05, 0.2, 0.6, "J", ["Singh2025", "BarOn2018"])},
    "devonian": {"plants": (50, 150, 400, "J", ["Liu2025", "Gurung2022"]),
                 "surf_mic": (3, 6, 12, "J", ["McMahon2018", "BarOn2018"]), "deep": POST,
                 "fungi": (1, 3, 10, "J", ["BarOn2018"]), "protists": (0.5, 1, 3, "J", ["BarOn2018"]),
                 "anim_mar": (0.2, 0.6, 1.5, "J", ["Singh2025"]), "anim_land": (0.002, 0.01, 0.05, "J", [])},
    "carboniferous": {"plants": (300, 550, 1000, "J", ["Beerling2000", "Gurung2022", "Liu2025"]),
                      "surf_mic": (5, 8, 15, "J", ["BarOn2018"]), "deep": POST,
                      "fungi": (3, 8, 20, "J", ["BarOn2018"]), "protists": (0.5, 1, 3, "J", ["BarOn2018"]),
                      "anim_mar": (0.3, 0.8, 2, "J", ["Singh2025"]), "anim_land": (0.01, 0.05, 0.2, "J", [])},
    "cretaceous": {"plants": (500, 850, 1400, "J", ["Gurung2022", "Boyce2012"]),
                   "surf_mic": (6, 10, 20, "J", ["BarOn2018"]), "deep": POST,
                   "fungi": (5, 12, 30, "J", ["BarOn2018"]), "protists": (1, 3, 6, "J", ["BarOnMilo2019"]),
                   "anim_mar": (0.6, 1.5, 3, "J", ["Singh2025", "BarOn2018"]),
                   "anim_land": (0.15, 0.4, 1, "J", ["BarOn2018"])},
    "lgm": {"plants": (500, 650, 830, "D", ["Erb2018", "Oishi2013", "Ciais2012"]),
            "surf_mic": (4, 8, 16, "J", ["BarOn2018"]), "deep": POST,
            "fungi": (4, 9, 25, "J", ["BarOn2018"]), "protists": (1.5, 3.5, 10, "J", ["BarOn2018"]),
            "anim_mar": (1, 1.8, 3.5, "J", ["Hatton2021", "Bianchi2021"]),
            "anim_land": (0.2, 0.45, 1.2, "J", ["BarOn2018", "Bergman2023", "Barnosky2008"])},
    "preag": {"plants": (770, 920, 1110, "P", ["Erb2018", "Elhacham2020"]),
              "surf_mic": (5, 10, 20, "J", ["BarOn2018"]), "deep": POST,
              "fungi": (5, 13, 35, "J", ["BarOn2018"]), "protists": (1.5, 4, 10, "J", ["BarOn2018"]),
              "anim_mar": (1, 1.8, 3.5, "D", ["Hatton2021", "Bianchi2021", "BarOn2018"]),
              "anim_land": (0.2, 0.45, 1.2, "J", ["BarOn2018", "Bergman2023"])},
    "y1850": {"plants": (495, 650, 805, "D", ["Erb2018"]),
              "surf_mic": (5, 9.5, 20, "J", ["BarOn2018"]), "deep": POST,
              "fungi": (4, 12, 34, "J", ["BarOn2018"]), "protists": (1.5, 4, 10, "J", ["BarOn2018"]),
              "anim_mar": (1, 1.75, 3.5, "J", ["Hatton2021"]),
              "anim_land": (0.2, 0.45, 1.2, "J", ["BarOn2018"])},
    "present": {"plants": (380, 450, 536, "P", ["Erb2018", "BarOn2018"]),
                "surf_mic": (4, 9, 20, "P", ["BarOn2018"]),
                "deep": (12, 30, 70, "J", ["BarOn2018", "Magnabosco2018", "Kallmeyer2012"]),
                "fungi": (4, 12, 36, "P", ["BarOn2018"]), "protists": (1, 4, 16, "P", ["BarOn2018"]),
                "anim_mar": (0.5, 1.5, 4.5, "P", ["BarOn2018", "BarOnMilo2019"]),
                "anim_land": (0.25, 0.5, 1.0, "P", ["BarOn2018", "Greenspoon2023"])},
}
BASIS = {"P": "Published estimate", "D": "Derived from published numbers", "J": "Bounded judgement", "-": "Not present"}

# Figures quoted directly from papers (shown in the explorer's human-era table)
FACTS = [
    ("megafauna", "Large land mammals (>44 kg), biomass 50,000 years ago", 0.03, "Gt C", "Main calibration; an alternative gives ~3 Gt C", "Bergman2023"),
    ("megafauna_now", "Same species set today", 0.001, "Gt C", "About a 95% decline, timed with human expansion", "Bergman2023"),
    ("fish_mammals_lost", "Fish >10 g and marine mammals removed since 1850", 2, "Gt wet weight", "About 60% of their pre-industrial biomass", "Hatton2021"),
    ("exploited_fish", "Exploited fish left at the 1990s catch peak", 47, "% of pre-exploitation", "+/- 20%, large marine ecosystems", "Bianchi2021"),
    ("wild_land_mammals", "Wild land mammals today", 22, "Mt wet weight", "95% interval 13-38 Mt (abstract gives ~20)", "Greenspoon2023"),
    ("livestock", "Livestock today", 630, "Mt wet weight", "Cattle about 420 Mt", "Greenspoon2023"),
    ("humans", "Humans today", 390, "Mt wet weight", "", "Greenspoon2023"),
    ("conversion_share", "Share of the plant loss from converting land (rest is forest management and grazing)", 55, "%", "Range 53-58%", "Erb2018"),
]

SEED, N = 20261205, 200_000


def rnd(x):
    """2 significant figures below 10, whole numbers above (for the explorer files)."""
    return float(round(x, 1)) if abs(x) < 10 else float(round(x))


def main():
    rng = np.random.default_rng(SEED)

    def draw(lo, c, hi):
        if c == 0:
            return np.zeros(N)
        z = rng.standard_normal(N)
        sl, sh = np.log(c / lo) / 1.96, np.log(hi / c) / 1.96
        return c * np.exp(np.where(z < 0, z * sl, z * sh))

    rows, samples = [], {}
    for eid, lab, when, ybp, tier in ERAS:
        d = {}
        for g in GROUPS:  # draw order matters for reproducibility: era by era, group by group
            lo, c, hi, b, s = V[eid].get(g, (0, 0, 0, "-", []))
            rows.append(dict(era_id=eid, era=lab, when=when, years_bp=ybp, tier=tier, group=g,
                             group_label=GLABEL[g], low=lo, central=c, high=hi, basis=b, sources=";".join(s)))
            d[g] = draw(lo, c, hi)
        samples[eid] = d
    tab = pd.DataFrame(rows)
    assert ((tab.low <= tab.central) & (tab.central <= tab.high)).all()

    q = lambda x: np.percentile(x, [2.5, 50, 97.5])
    tots = []
    for i, (eid, lab, when, ybp, tier) in enumerate(ERAS):
        d = samples[eid]
        T = sum(d.values())
        surf = T - d["deep"]
        t, ps, ds, ratio = q(T), q(d["plants"] / T), q(d["deep"] / T), q(d["deep"] / surf)
        tots.append(dict(era_id=eid, era=lab, when=when, tier=tier, era_order=i,
                         sum_central=tab[tab.era_id == eid].central.sum(),
                         total_p2_5=t[0], total_median=t[1], total_p97_5=t[2],
                         plant_share_median=ps[1], deep_share_median=ds[1],
                         deep_share_p2_5=ds[0], deep_share_p97_5=ds[2],
                         deep_to_surface_median=ratio[1], deep_to_surface_p2_5=ratio[0],
                         deep_to_surface_p97_5=ratio[2], previous_total=PREVIOUS.get(eid)))
    tots = pd.DataFrame(tots)

    P = lambda e: samples[e]["plants"]
    steps = [("lgm", "preag", "End of the ice age (21 ka to 10 ka)", "Mostly climate and CO2"),
             ("preag", "y1850", "Farming era to 1850", "Land use"),
             ("y1850", "present", "1850 to 2020", "Land use"),
             ("preag", "present", "Since farming began", "Land use")]
    changes = []
    for a, b, lab, driver in steps:
        c = q(P(b) - P(a))
        changes.append(dict(step=f"{a}_{b}", label=lab, driver=driver, unit="Gt C",
                            low=rnd(c[0]), mid=rnd(c[1]), high=rnd(c[2])))
    c = q(100 * (P("preag") - P("y1850")) / (P("preag") - P("present")))
    changes.append(dict(step="share_before_1850", label="Share of the farming-era plant loss that came before 1850",
                        driver="Land use", unit="%", low=float(round(c[0])), mid=float(round(c[1])), high=float(round(c[2]))))

    # ---- CSV outputs ----
    (ROOT / "data").mkdir(exist_ok=True)
    tab.to_csv(ROOT / "data/biomass_estimates_by_era_and_group.csv", index=False)
    tots.drop(columns=["era_order", "previous_total"]).to_csv(ROOT / "data/biomass_totals_by_era.csv", index=False)
    pd.DataFrame(changes).to_csv(ROOT / "data/plant_changes_human_era.csv", index=False)

    # ---- explorer files ({rows, meta}) ----
    cells = [dict(key=f"{r.era_id}:{r.group}", era_id=r.era_id, era_order=[e[0] for e in ERAS].index(r.era_id),
                  era=r.era, when=r.when, tier=r.tier, group=r.group, group_label=r.group_label,
                  low=r.low, central=r.central, high=r.high, basis=BASIS[r.basis],
                  sources="; ".join(SRC[k][0] for k in r.sources.split(";") if k)) for r in tab.itertuples()]
    totals = [dict(era_id=r.era_id, era_order=int(r.era_order), era=r.era, when=r.when, tier=r.tier,
                   total_low=rnd(r.total_p2_5), total_mid=rnd(r.total_median), total_high=rnd(r.total_p97_5),
                   plant_share_pct=float(round(100 * r.plant_share_median)),
                   deep_share_pct=float(round(100 * r.deep_share_median)),
                   deep_to_surface=rnd(r.deep_to_surface_median),
                   previous_total=None if pd.isna(r.previous_total) else r.previous_total) for r in tots.itertuples()]
    facts = [dict(id=i, label=l, value=v, unit=u, note=n, source=SRC[s][0]) for i, l, v, u, n, s in FACTS]
    sources = [dict(key=k, citation=v[0], doi=v[1], url="https://doi.org/" + v[1], read=v[2], used_for=v[3])
               for k, v in SRC.items()]
    meta = [dict(label="build_biomass_data.py", value=Path(__file__).read_text(), type="code", lang="python"),
            dict(label="Method", value="Each cell is a low/central/high range (Gt C). Totals: 200,000 Monte Carlo "
                 "draws, split log-normal per cell with low/high as 2.5th/97.5th percentiles, cells independent.")]
    out = ROOT / "explorer/data"
    out.mkdir(parents=True, exist_ok=True)
    for name, rws in [("biomass_cells", cells), ("biomass_totals", totals), ("plant_changes", changes),
                      ("human_era_facts", facts), ("biomass_sources", sources)]:
        (out / f"{name}.json").write_text(json.dumps(dict(rows=rws, meta=meta), indent=0, allow_nan=False))

    print(tots[["era", "total_median", "total_p2_5", "total_p97_5"]].round(1).to_string(index=False))
    print(pd.DataFrame(changes)[["label", "mid", "low", "high"]].to_string(index=False))


if __name__ == "__main__":
    main()
